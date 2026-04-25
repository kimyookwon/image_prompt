import { getCategories } from '../db/repository.js'
import { addCategory, renameCategory, removeCategoryWithStrategy } from '../features/category.js'
import { exportArchive, importArchive } from '../features/import-export.js'
import { toggleTheme } from './theme.js'
import { showToast } from './toast.js'
import { escapeHtml } from '../utils/dom.js'

let onCategoryChange = null

/** 설정 페이지를 초기화한다. */
export function initSettingsPage(onchange) {
  onCategoryChange = onchange
  bindSettingsEvents()
}

import { getSubcategories, saveSubcategory, deleteSubcategory } from '../db/repository.js'

export async function renderSettingsCategories() {
  const list = document.getElementById('settings-category-list')
  if (!list) return

  const categories = await getCategories()
  let html = ''

  for (const c of categories) {
    const subcats = await getSubcategories(c.id)
    
    html += `
    <li style="display:flex; flex-direction:column; gap:8px; margin-bottom:16px; background:var(--bg-secondary); padding:12px; border-radius:8px;" data-cat-id="${c.id}">
      <div style="display:flex;align-items:center;gap:8px;">
        <input type="text" class="input cat-input" value="${escapeHtml(c.name)}" data-original="${escapeHtml(c.name)}" style="flex:1; font-weight:bold;" maxlength="50">
        <button class="btn btn-secondary btn-sm" data-action="rename-cat" data-cat-id="${c.id}">저장</button>
        <button class="btn btn-danger btn-sm" data-action="delete-cat" data-cat-id="${c.id}">삭제</button>
      </div>
      
      <div style="margin-left: 20px; display:flex; flex-direction:column; gap:4px; padding-left: 12px; border-left: 2px solid var(--border-color);">
        <p style="font-size:var(--font-xs); color:var(--text-tertiary);">2차 카테고리</p>
        ${subcats.map(s => `
          <div style="display:flex;align-items:center;gap:8px;">
            <input type="text" class="input input-sm subcat-input" value="${escapeHtml(s.name)}" data-original="${escapeHtml(s.name)}" style="flex:1;">
            <button class="btn btn-secondary btn-sm" data-action="rename-sub" data-sub-id="${s.id}">저장</button>
            <button class="btn btn-danger btn-sm" data-action="delete-sub" data-sub-id="${s.id}">삭제</button>
          </div>
        `).join('')}
        
        <div style="display:flex;align-items:center;gap:8px; margin-top:4px;">
          <input type="text" class="input input-sm new-subcat-input" placeholder="새 2차 카테고리명" style="flex:1;">
          <button class="btn btn-secondary btn-sm" data-action="add-sub" data-cat-id="${c.id}">+ 추가</button>
        </div>
      </div>
    </li>`
  }

  list.innerHTML = html

  // 1차 카테고리 액션
  list.querySelectorAll('[data-action="rename-cat"]').forEach((btn) => {
    btn.addEventListener('click', () => handleRename(Number(btn.dataset.catId), btn))
  })
  list.querySelectorAll('[data-action="delete-cat"]').forEach((btn) => {
    btn.addEventListener('click', () => handleDelete(Number(btn.dataset.catId)))
  })

  // 2차 카테고리 액션
  list.querySelectorAll('[data-action="add-sub"]').forEach((btn) => {
    btn.addEventListener('click', () => handleAddSub(btn))
  })
  list.querySelectorAll('[data-action="rename-sub"]').forEach((btn) => {
    btn.addEventListener('click', () => handleRenameSub(btn))
  })
  list.querySelectorAll('[data-action="delete-sub"]').forEach((btn) => {
    btn.addEventListener('click', () => handleDeleteSub(btn))
  })
}

async function handleAddSub(btn) {
  const catId = Number(btn.dataset.catId)
  const input = btn.previousElementSibling
  const name = input?.value?.trim()
  if (!name) return

  try {
    await saveSubcategory({ categoryId: catId, name })
    showToast(`2차 카테고리가 추가되었습니다.`, 'success')
    await renderSettingsCategories()
    onCategoryChange?.()
  } catch (e) {
    showToast('추가 실패', 'error')
  }
}

async function handleRenameSub(btn) {
  const subId = Number(btn.dataset.subId)
  const input = btn.previousElementSibling
  const name = input?.value?.trim()
  if (!name) return

  try {
    await saveSubcategory({ id: subId, name })
    showToast('수정되었습니다.', 'success')
    input.dataset.original = name
    onCategoryChange?.()
  } catch (e) {
    showToast('수정 실패', 'error')
  }
}

async function handleDeleteSub(btn) {
  const subId = Number(btn.dataset.subId)
  if (!confirm('2차 카테고리를 삭제하시겠습니까?')) return

  try {
    await deleteSubcategory(subId)
    showToast('삭제되었습니다.', 'success')
    await renderSettingsCategories()
    onCategoryChange?.()
  } catch (e) {
    showToast('삭제 실패', 'error')
  }
}

function bindSettingsEvents() {
  // 카테고리 추가
  document.getElementById('btn-add-category')?.addEventListener('click', handleAdd)
  document.getElementById('new-category-input')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleAdd()
  })

  // 설정 테마 버튼
  document.getElementById('btn-settings-theme')?.addEventListener('click', toggleTheme)

  // Export
  document.getElementById('btn-export')?.addEventListener('click', handleExport)

  // Import
  const importInput = document.getElementById('import-file-input')
  document.getElementById('btn-import')?.addEventListener('click', () => importInput?.click())
  importInput?.addEventListener('change', (e) => {
    if (e.target.files[0]) handleImport(e.target.files[0])
    e.target.value = ''
  })
}

async function handleExport() {
  const includeImages = document.getElementById('export-include-images')?.checked ?? false
  const progressEl = document.getElementById('export-progress')
  const progressFill = document.getElementById('export-progress-fill')
  const btn = document.getElementById('btn-export')

  if (btn) btn.disabled = true
  if (progressEl) progressEl.style.display = 'block'

  try {
    await exportArchive({
      includeImages,
      onProgress: (pct) => { if (progressFill) progressFill.style.width = pct + '%' },
    })
    showToast('아카이브 내보내기 완료!', 'success')
  } catch (e) {
    showToast('내보내기 실패: ' + e.message, 'error')
  } finally {
    if (btn) btn.disabled = false
    if (progressEl) progressEl.style.display = 'none'
    if (progressFill) progressFill.style.width = '0%'
  }
}

async function handleImport(file) {
  const strategy = document.querySelector('input[name="import-strategy"]:checked')?.value || 'skip'
  const progressEl = document.getElementById('import-progress')
  const progressFill = document.getElementById('import-progress-fill')
  const btn = document.getElementById('btn-import')

  if (btn) btn.disabled = true
  if (progressEl) progressEl.style.display = 'block'

  const result = await importArchive(file, {
    strategy,
    onProgress: (pct) => { if (progressFill) progressFill.style.width = pct + '%' },
  })

  if (btn) btn.disabled = false
  if (progressEl) progressEl.style.display = 'none'
  if (progressFill) progressFill.style.width = '0%'

  if (result.ok) {
    const msg = `${result.added}개 추가, ${result.skipped}개 스킵됨`
    showToast(`가져오기 완료 — ${msg}`, 'success')
    onCategoryChange?.()
  } else {
    showToast(result.error, 'error')
  }
}

async function handleAdd() {
  const input = document.getElementById('new-category-input')
  const name = input?.value?.trim()
  if (!name) return

  const result = await addCategory(name)
  if (result.ok) {
    showToast(`'${name}' 카테고리가 추가되었습니다.`, 'success')
    if (input) input.value = ''
    await renderSettingsCategories()
    onCategoryChange?.()
  } else {
    showToast(result.error, 'error')
  }
}

async function handleRename(id, btn) {
  const li = btn.closest('li')
  const input = li?.querySelector('input[type="text"]')
  const newName = input?.value?.trim()
  if (!newName) return

  const result = await renameCategory(id, newName)
  if (result.ok) {
    showToast('카테고리가 수정되었습니다.', 'success')
    if (input) input.dataset.original = newName
    onCategoryChange?.()
  } else {
    showToast(result.error, 'error')
    if (input) input.value = input.dataset.original  // 롤백
  }
}

async function handleDelete(id) {
  const choice = confirm(
    '이미지 처리 방법을 선택하세요.\n\n[확인] 카테고리만 삭제 (이미지는 미분류로 유지)\n[취소] 취소'
  )
  if (choice === null || choice === undefined) return

  // 두 번째 confirm으로 이미지 포함 삭제 여부
  const withImages = !choice ? false : !confirm(
    '이미지도 함께 삭제하려면 [취소]를 누르세요.\n[확인] = 카테고리만 삭제 (이미지 유지)\n[취소] = 이미지 포함 삭제'
  )

  const strategy = withImages ? 'with-images' : 'images-only'
  const result = await removeCategoryWithStrategy(id, strategy)

  if (result.ok) {
    const msg = result.deletedImages > 0
      ? `삭제 완료 (이미지 ${result.deletedImages}개 포함)`
      : '카테고리가 삭제되었습니다.'
    showToast(msg, 'success')
    await renderSettingsCategories()
    onCategoryChange?.()
  } else {
    showToast(result.error, 'error')
  }
}
