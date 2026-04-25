import { initDB } from './db/schema.js'
import { initTheme, toggleTheme } from './ui/theme.js'
import { showToast } from './ui/toast.js'
import { renderSidebar, getActiveFilters } from './ui/sidebar.js'
import { renderGallery } from './ui/gallery.js'
import { searchPrompts } from './features/search.js'
import { initHeader } from './ui/header.js'
import { initUploadModal, openUploadModal } from './ui/upload-modal.js'
import { initDetailModal, openDetailModal } from './ui/detail-modal.js'
import { initSettingsPage, renderSettingsCategories } from './ui/settings-page.js'
import { initAuthModal, requireAuth } from './ui/auth-modal.js'

let currentQuery = ''
let currentSortBy = 'createdAt-desc'

async function main() {
  // 브라우저 호환성 체크
  if (!window.indexedDB) {
    document.body.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:center;height:100vh;
                  flex-direction:column;gap:16px;font-family:sans-serif;color:#666;">
        <p style="font-size:1.5rem;">❌ 이 브라우저는 지원되지 않습니다.</p>
        <p>IndexedDB를 지원하는 Chrome, Firefox, Safari, Edge를 사용해 주세요.</p>
      </div>`
    return
  }

  initTheme()

  try {
    await initDB()
  } catch (err) {
    showToast('데이터베이스 초기화 실패: ' + err.message, 'error', 0)
    return
  }

  // 인증 모달
  initAuthModal()

  // 헤더 검색
  initHeader((query) => {
    currentQuery = query
    refreshGallery()
  })

  // 사이드바 (카테고리/태그 필터)
  await renderSidebar(refreshGallery)

  // 갤러리 초기 렌더링
  await refreshGallery()

  // 업로드 모달
  initUploadModal(async () => {
    await renderSidebar(refreshGallery)
    await refreshGallery()
  })

  // 상세 모달
  initDetailModal(async () => {
    await renderSidebar(refreshGallery)
    await refreshGallery()
  })

  // 설정 페이지
  initSettingsPage(async () => {
    await renderSidebar(refreshGallery)
    await refreshGallery()
  })

  bindGlobalEvents()
  navigateTo('dashboard')
}

function bindGlobalEvents() {
  // 테마 토글 (헤더)
  document.getElementById('btn-theme-toggle')?.addEventListener('click', toggleTheme)

  // 설정 페이지 이동
  document.getElementById('btn-settings')?.addEventListener('click', async () => {
    await renderSettingsCategories()
    navigateTo('settings')
  })

  // 설정 → 대시보드 돌아가기
  document.getElementById('btn-back-dashboard')?.addEventListener('click', () => navigateTo('dashboard'))

  // 정렬 변경
  document.getElementById('sort-select')?.addEventListener('change', (e) => {
    currentSortBy = e.target.value
    refreshGallery()
  })

  // 업로드 버튼 — 인증 후 모달 열기
  document.getElementById('btn-upload')?.addEventListener('click', () => {
    requireAuth(() => openUploadModal())
  })
}

async function refreshGallery() {
  const filters = getActiveFilters()
  const prompts = await searchPrompts({
    ...filters,
    query: currentQuery,
    sortBy: currentSortBy,
  })
  renderGallery(
    prompts,
    { ...filters, query: currentQuery },
    (id) => openDetailModal(id),
  )
}

function navigateTo(viewName) {
  document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'))
  const target = document.getElementById(`view-${viewName}`)
  if (target) target.classList.add('active')
}

main()
