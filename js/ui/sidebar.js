import { getCategoriesWithCount } from '../features/category.js'
import { getTagsByFrequency } from '../db/repository.js'
import { $, $$ } from '../utils/dom.js'

import { getSubcategories } from '../db/repository.js'

let activeCategoryId = null  // null = 전체
let activeSubcategoryId = null
let activeTags = []

/** 사이드바 전체를 렌더링하고 이벤트를 바인딩한다. */
export async function renderSidebar(onFilterChange) {
  await Promise.all([
    renderCategoryList(onFilterChange),
    renderTagCloud(onFilterChange),
  ])
}

async function renderCategoryList(onFilterChange) {
  const list = $('#category-list')
  if (!list) return

  const categories = await getCategoriesWithCount()
  const totalCount = categories.reduce((sum, c) => sum + c.count, 0)

  // "전체" 항목 count 업데이트
  const countAll = $('#count-all')
  if (countAll) countAll.textContent = totalCount

  // 기존 카테고리 항목 제거
  $$('.category-item[data-category-id]:not([data-category-id=""])', list).forEach((el) => el.remove())

  categories.forEach((cat) => {
    const li = document.createElement('li')
    li.className = 'category-item'
    li.dataset.categoryId = cat.id
    li.innerHTML = `<span>${cat.name}</span><span class="category-item-count">${cat.count}</span>`
    list.appendChild(li)
  })

  // 활성 상태 복원
  updateCategoryActive()

  // 클릭 이벤트 (이벤트 위임)
  list.onclick = async (e) => {
    const item = e.target.closest('.category-item')
    if (!item) return

    const rawId = item.dataset.categoryId
    const newId = rawId === '' ? null : Number(rawId)

    if (activeCategoryId === newId) {
       // 같은 항목 클릭 시 해제하지 않고 무시하거나 유지
    } else {
      activeCategoryId = newId
    }

    activeSubcategoryId = null // 카테고리 변경 시 서브카테고리 초기화
    activeTags = []  // 카테고리 변경 시 태그 필터 초기화
    updateCategoryActive()
    updateTagActive()
    await renderSubcategories(onFilterChange)
    onFilterChange(getActiveFilters())
  }
}

async function renderSubcategories(onFilterChange) {
  const container = $('#subcategory-container')
  if (!container) return

  if (!activeCategoryId) {
    container.style.display = 'none'
    container.innerHTML = ''
    return
  }

  const subcats = await getSubcategories(activeCategoryId)
  if (!subcats || subcats.length === 0) {
    container.style.display = 'none'
    container.innerHTML = ''
    return
  }

  container.style.display = 'flex'
  container.innerHTML = `
    <button class="btn btn-sm ${activeSubcategoryId === null ? 'btn-primary' : 'btn-ghost'}" data-sub-id="">전체</button>
    ${subcats.map(sub => `
      <button class="btn btn-sm ${activeSubcategoryId === sub.id ? 'btn-primary' : 'btn-ghost'}" data-sub-id="${sub.id}">${sub.name}</button>
    `).join('')}
  `

  $$('button', container).forEach(btn => {
    btn.onclick = () => {
      const subId = btn.dataset.subId ? Number(btn.dataset.subId) : null
      activeSubcategoryId = subId
      renderSubcategories(onFilterChange) // 버튼 스타일 업데이트
      onFilterChange(getActiveFilters())
    }
  })
}

async function renderTagCloud(onFilterChange) {
  const cloud = $('#tag-cloud')
  if (!cloud) return

  const tags = await getTagsByFrequency(20)
  if (tags.length === 0) {
    cloud.innerHTML = '<span style="font-size:0.8rem;color:var(--text-tertiary);">태그 없음</span>'
    return
  }

  const maxCount = tags[0].count
  const minSize = 11
  const maxSize = 18

  cloud.innerHTML = tags.map(({ tag, count }) => {
    const size = Math.round(((count / maxCount) * (maxSize - minSize)) + minSize)
    return `<span class="tag-cloud-item" data-tag="${tag}" style="font-size:${size}px;">${tag}(${count})</span>`
  }).join('')

  updateTagActive()

  cloud.onclick = (e) => {
    const item = e.target.closest('.tag-cloud-item')
    if (!item) return

    const tag = item.dataset.tag
    if (activeTags.includes(tag)) {
      activeTags = activeTags.filter((t) => t !== tag)
    } else {
      activeTags = [...activeTags, tag]
    }

    updateTagActive()
    onFilterChange(getActiveFilters())
  }
}

function updateCategoryActive() {
  $$('.category-item').forEach((el) => {
    const rawId = el.dataset.categoryId
    const id = rawId === '' ? null : Number(rawId)
    el.classList.toggle('active', id === activeCategoryId)
  })
}

function updateTagActive() {
  $$('.tag-cloud-item').forEach((el) => {
    el.classList.toggle('active', activeTags.includes(el.dataset.tag))
  })
}

/** 현재 활성 필터 객체를 반환한다. */
export function getActiveFilters() {
  return {
    categoryId: activeCategoryId,
    subcategoryId: activeSubcategoryId,
    tags: [...activeTags],
  }
}

/** 외부에서 필터를 초기화할 때 사용한다. */
export function resetFilters() {
  activeCategoryId = null
  activeSubcategoryId = null
  activeTags = []
  updateCategoryActive()
  updateTagActive()
  const container = $('#subcategory-container')
  if (container) {
    container.style.display = 'none'
    container.innerHTML = ''
  }
}
