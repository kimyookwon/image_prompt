import { getPromptById, deletePrompt, updatePrompt } from '../db/repository.js'
import { copyKeywords, copySingleKeyword, copyJson } from '../features/keywords.js'
import { isLoggedIn } from './auth-modal.js'
import { formatDate, escapeHtml, showConfirm } from '../utils/dom.js'
import { showToast } from './toast.js'
import { getSimilarPrompts, getFallbackPrompts } from '../features/similarity.js'
import { openEditModal } from './upload-modal.js'

let currentPrompt = null
let onDeleteSuccess = null

/** 상세 모달 이벤트 바인딩 */
export function initDetailModal(onDelete) {
  onDeleteSuccess = onDelete

  document.getElementById('modal-detail-close')?.addEventListener('click', closeModal)
  // 배경 클릭 시 창이 닫히지 않도록 이벤트 리스너 제거
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal() })
}

/** 특정 프롬프트 ID의 상세 모달을 연다. */
export async function openDetailModal(promptId) {
  const prompt = await getPromptById(promptId)
  if (!prompt) { showToast('항목을 찾을 수 없습니다.', 'error'); return }

  currentPrompt = prompt
  renderDetail(prompt)
  document.getElementById('modal-detail')?.classList.add('open')

  // 유사 프롬프트를 비동기로 로딩 (UI 블로킹 방지)
  renderSimilarAsync(prompt)
}

function closeModal() {
  document.getElementById('modal-detail')?.classList.remove('open')
  currentPrompt = null
}

function renderDetail(prompt) {
  const titleEl = document.getElementById('detail-title')
  const bodyEl  = document.getElementById('detail-body')
  if (!titleEl || !bodyEl) return

  titleEl.textContent = prompt.title || '(제목 없음)'

  // 이미지
  let imgHtml
  if (prompt.imagePath) {
    imgHtml = `<img src="${prompt.imagePath}" alt="${escapeHtml(prompt.title || '')}" style="max-width:100%;max-height:400px;object-fit:contain;border-radius:8px;background:var(--bg-tertiary);">`
  } else {
    imgHtml = `<div style="width:100%;height:200px;background:var(--bg-tertiary);border-radius:8px;display:flex;align-items:center;justify-content:center;color:var(--text-tertiary);font-size:40px;">🖼</div>`
  }

  // 메타데이터 테이블
  const p = prompt.parsed || {}
  const metaRows = [
    ['모델',    p.model],
    ['시드',    p.seed],
    ['샘플러',  p.sampler],
    ['스텝',    p.steps],
    ['CFG',    p.cfg_scale],
    ['크기',    p.size],
  ].filter(([, v]) => v != null && v !== '')
   .map(([k, v]) => `<tr><td style="color:var(--text-tertiary);padding:4px 12px 4px 0;font-size:var(--font-xs);white-space:nowrap;">${k}</td><td style="font-size:var(--font-xs);font-family:var(--font-mono);">${escapeHtml(String(v))}</td></tr>`)
   .join('')

  const metaHtml = metaRows ? `<table style="border-collapse:collapse;margin-bottom:16px;">${metaRows}</table>` : ''

  // 태그
  const tagsHtml = (prompt.tags || []).length > 0
    ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:16px;">
        ${prompt.tags.map((t) => `<span class="chip chip-tag">${escapeHtml(t)}</span>`).join('')}
       </div>`
    : ''

  // 핵심 키워드
  const keywords = prompt.keywords || []
  const chipsHtml = keywords.length > 0
    ? keywords.map((k) => `<span class="chip" data-keyword="${escapeHtml(k)}" title="클릭하여 복사">${escapeHtml(k)}</span>`).join('')
    : '<span style="color:var(--text-tertiary);font-size:var(--font-sm);">지정된 키워드 없음</span>'

  bodyEl.innerHTML = `
    <div style="display:flex;gap:24px;flex-wrap:wrap;">
      <!-- 이미지 -->
      <div style="flex:0 0 auto;">${imgHtml}</div>

      <!-- 메타데이터 -->
      <div style="flex:1;min-width:200px;">
        ${metaHtml}
        <p style="font-size:var(--font-xs);color:var(--text-tertiary);margin-bottom:4px;">등록일: ${formatDate(prompt.createdAt)}</p>
        ${tagsHtml}
      </div>
    </div>

    <hr class="divider">

    <!-- 핵심 키워드 -->
    <section style="margin-bottom:16px;">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
        <h3 style="font-size:var(--font-base);font-weight:var(--font-semibold);">핵심 키워드</h3>
        <div style="display:flex;gap:8px;">
          <button class="btn btn-secondary btn-sm" id="btn-copy-keywords" ${keywords.length === 0 ? 'disabled' : ''}>핵심 키워드만 복사</button>
          <button class="btn btn-secondary btn-sm" id="btn-copy-json">전체 JSON 복사</button>
        </div>
      </div>
      <div class="keyword-chips" style="display:flex;flex-wrap:wrap;gap:6px;" id="keyword-chips">
        ${chipsHtml}
      </div>
    </section>

    ${buildSimilarSection()}

    <hr class="divider">

    <!-- 프롬프트 원문 -->
    <section>
      <h3 style="font-size:var(--font-base);font-weight:var(--font-semibold);margin-bottom:8px;">프롬프트 원문</h3>
      <pre style="background:var(--bg-secondary);padding:12px;border-radius:8px;font-size:var(--font-xs);overflow:auto;max-height:200px;">${escapeHtml(prompt.jsonRaw || '')}</pre>
    </section>

    <hr class="divider">

    <!-- 수정 및 삭제 -->
    <div style="display:${isLoggedIn() ? 'flex' : 'none'};justify-content:flex-end;gap:8px;">
      <button class="btn btn-secondary btn-sm" id="btn-edit-prompt">수정</button>
      <button class="btn btn-danger btn-sm" id="btn-delete-prompt">삭제</button>
    </div>`

  bindDetailEvents(prompt)
}

function buildSimilarSection() {
  return `
    <section style="margin-bottom:16px;">
      <h3 style="font-size:var(--font-base);font-weight:var(--font-semibold);margin-bottom:10px;">비슷한 프롬프트</h3>
      <div class="similar-grid" id="similar-grid">
        <p style="color:var(--text-tertiary);font-size:var(--font-sm);">불러오는 중...</p>
      </div>
    </section>`
}

async function renderSimilarAsync(prompt) {
  const grid = document.getElementById('similar-grid')
  if (!grid) return

  let items = await getSimilarPrompts(prompt)
  let isFallback = false

  if (items.length === 0 && (prompt.keywords || []).length === 0) {
    grid.innerHTML = `
      <p style="color:var(--text-tertiary);font-size:var(--font-sm);">
        핵심 키워드를 지정하면 유사 이미지를 추천받을 수 있습니다.
      </p>`
    return
  }

  if (items.length === 0) {
    const fallback = await getFallbackPrompts(prompt)
    if (fallback.length === 0) {
      grid.innerHTML = `<p style="color:var(--text-tertiary);font-size:var(--font-sm);">비슷한 프롬프트가 없습니다.</p>`
      return
    }
    items = fallback.map((p) => ({ prompt: p, score: 0, commonKeywords: [] }))
    isFallback = true
  }

  grid.innerHTML = items.map(({ prompt: p, score, commonKeywords }) => {
    const thumbHtml = p.thumbnailPath
      ? `<img src="${p.thumbnailPath}" alt="${escapeHtml(p.title || '')}">`
      : '<div style="width:90px;height:90px;background:var(--bg-tertiary);border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:24px;">🖼</div>'

    const scoreText = isFallback || score === 0 ? '같은 카테고리' : `유사도 ${Math.round(score * 100)}%`
    const tooltip = commonKeywords.length ? `공통 키워드: ${commonKeywords.join(', ')}` : ''

    return `
      <div class="similar-item" data-id="${p.id}" title="${tooltip}">
        ${thumbHtml}
        <span class="similar-item-title">${escapeHtml(p.title || '(제목 없음)')}</span>
        <span class="similar-item-score">${scoreText}</span>
      </div>`
  }).join('')

  // 클릭 시 해당 항목으로 이동
  grid.querySelectorAll('.similar-item').forEach((el) => {
    el.addEventListener('click', () => {
      const targetId = Number(el.dataset.id)
      closeModal()
      setTimeout(() => openDetailModal(targetId), 100)
    })
  })
}

function bindDetailEvents(prompt) {
  // 핵심 키워드 전체 복사
  document.getElementById('btn-copy-keywords')?.addEventListener('click', async () => {
    try {
      await copyKeywords(prompt.keywords || [])
      showToast('핵심 키워드가 복사되었습니다.', 'success')
    } catch (e) {
      showToast(e.message, 'error')
    }
  })

  // 전체 JSON 복사
  document.getElementById('btn-copy-json')?.addEventListener('click', async () => {
    try {
      await copyJson(prompt.parsed || {})
      showToast('JSON이 복사되었습니다.', 'success')
    } catch (e) {
      showToast('복사 실패. 수동으로 선택하세요.', 'error')
    }
  })

  // 개별 키워드 칩 클릭 복사
  document.getElementById('keyword-chips')?.addEventListener('click', async (e) => {
    const chip = e.target.closest('[data-keyword]')
    if (!chip) return
    const kw = chip.dataset.keyword
    try {
      await copySingleKeyword(kw)
      showToast(`'${kw}' 복사됨`, 'success', 2000)
    } catch {
      showToast('복사 실패', 'error')
    }
  })

  // 수정 (상세 편집 모달 열기)
  const editBtn = document.getElementById('btn-edit-prompt')
  if (editBtn) {
    editBtn.onclick = (e) => {
      e.preventDefault()
      closeModal() // 현재 상세 모달을 먼저 닫기
      openEditModal(prompt) // 업로드 모달을 '수정 모드'로 열기
    }
  }

  // 삭제
  const deleteBtn = document.getElementById('btn-delete-prompt')
  if (deleteBtn) {
    deleteBtn.onclick = (e) => {
      e.preventDefault()
      showConfirm(
        '삭제하시겠습니까?',
        `"${prompt.title || '이 항목'}"을(를) 삭제합니다.`,
        async () => {
          try {
            await deletePrompt(prompt.id)
            showToast('삭제되었습니다.', 'success')
            closeModal()
            if (typeof onDeleteSuccess === 'function') onDeleteSuccess()
          } catch (err) {
            showToast('삭제 실패: ' + err.message, 'error')
          }
        }
      )
    }
  }
}
