import { formatDate, escapeHtml } from '../utils/dom.js'

/**
 * 갤러리 그리드를 렌더링한다.
 * @param {object[]} prompts  이미 필터링된 프롬프트 배열
 * @param {{ categoryId?: number, tags?: string[], query?: string }} filterMeta  결과 info 표시용
 * @param {function(number): void} onCardClick  카드 클릭 시 promptId 전달
 */
export function renderGallery(prompts, filterMeta, onCardClick) {
  updateResultInfo(prompts.length, filterMeta)

  const grid = document.getElementById('gallery-grid')
  if (!grid) return

  grid.innerHTML = ''

  if (prompts.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <span class="empty-state-icon">🔍</span>
        <p class="empty-state-title">결과가 없습니다</p>
        <p class="empty-state-desc">다른 카테고리나 태그를 선택해보세요.</p>
      </div>`
    return
  }

  prompts.forEach((prompt) => {
    const card = buildCard(prompt)
    grid.appendChild(card)
  })

  // 카드 클릭 이벤트 (이벤트 위임)
  grid.onclick = (e) => {
    const card = e.target.closest('.image-card')
    if (card) onCardClick(Number(card.dataset.id))
  }
}

function buildCard(prompt) {
  const card = document.createElement('div')
  card.className = 'image-card'
  card.dataset.id = prompt.id

  let thumbHtml
  if (prompt.thumbnailPath) {
    thumbHtml = `<img class="image-card-thumb" src="${prompt.thumbnailPath}" alt="${escapeHtml(prompt.title || '')}" loading="lazy">`
  } else {
    thumbHtml = `<div class="image-card-thumb-placeholder">🖼</div>`
  }

  const tagsHtml = (prompt.tags || []).slice(0, 3).map(
    (t) => `<span class="chip chip-tag">${escapeHtml(t)}</span>`
  ).join('')

  card.innerHTML = `
    ${thumbHtml}
    <div class="image-card-body">
      <p class="image-card-title">${escapeHtml(prompt.title || '(제목 없음)')}</p>
      <p class="image-card-meta">${formatDate(prompt.createdAt)}</p>
      ${tagsHtml ? `<div class="image-card-tags">${tagsHtml}</div>` : ''}
    </div>`

  return card
}

function updateResultInfo(count, filters) {
  const el = document.getElementById('result-info')
  if (!el) return

  const parts = []
  if (filters.categoryId != null) parts.push('카테고리 필터')
  if (filters.tags?.length)       parts.push(filters.tags.join(', ') + ' 태그')
  if (filters.query)              parts.push(`"${filters.query}"`)

  el.textContent = parts.length
    ? `${parts.join(' + ')} — ${count}개`
    : `전체 ${count}개`
}
