// PHP + MySQL 기반 Repository
// 기존 IndexedDB 로직을 서버 API 호출(fetch)로 전면 교체

const API_BASE = 'api/'

function getAuthHeader() {
  return {
    'X-Admin-Pwd': sessionStorage.getItem('pv-auth') === '1' ? '114+korea' : ''
  }
}

async function apiFetch(endpoint, options = {}) {
  const url = API_BASE + endpoint
  const headers = { ...getAuthHeader(), ...(options.headers || {}) }
  
  const res = await fetch(url, { ...options, headers })
  const json = await res.json()
  if (!json.ok) throw new Error(json.error || 'API 요청 실패')
  return json.data !== undefined ? json.data : json
}

// ─────────────────────────────────────────────
// Prompts
// ─────────────────────────────────────────────

export async function savePrompt(data) {
  const formData = new FormData()
  if (data.imageBlob instanceof Blob) formData.append('image', data.imageBlob)
  if (data.imageThumbnail instanceof Blob) formData.append('thumbnail', data.imageThumbnail)
  
  // 나머지 데이터는 json 문자열로
  const payload = { ...data }
  delete payload.imageBlob
  delete payload.imageThumbnail
  formData.append('data', JSON.stringify(payload))
  
  const res = await apiFetch('prompts.php', {
    method: 'POST',
    body: formData
  })
  return res.id
}

export async function getPromptById(id) {
  return apiFetch(`prompts.php?id=${id}`)
}

export async function getAllPrompts(filters = {}) {
  return getPrompts(filters)
}

export async function getPrompts(filters = {}) {
  const params = new URLSearchParams()
  if (filters.categoryId) params.append('categoryId', filters.categoryId)
  if (filters.subcategoryId) params.append('subcategoryId', filters.subcategoryId)
  if (filters.query) params.append('query', filters.query)
  if (filters.tags && filters.tags.length > 0) params.append('tags', filters.tags.join(','))
  if (filters.sortBy) params.append('sortBy', filters.sortBy)

  return apiFetch(`prompts.php?${params.toString()}`)
}

export async function updatePrompt(id, data) {
  const formData = new FormData()
  if (data.imageBlob instanceof Blob) formData.append('image', data.imageBlob)
  if (data.imageThumbnail instanceof Blob) formData.append('thumbnail', data.imageThumbnail)
  
  const payload = { ...data }
  delete payload.imageBlob
  delete payload.imageThumbnail
  formData.append('data', JSON.stringify(payload))
  
  await apiFetch(`prompts.php?action=update&id=${id}`, {
    method: 'POST',
    body: formData
  })
}

export async function deletePrompt(id) {
  await apiFetch(`prompts.php?action=delete&id=${id}`, {
    method: 'POST'
  })
}

// 이전 로컬 환경을 위한 더미 함수 (import-export.js 에러 방지용)
export async function bulkSavePrompts(records, strategy = 'skip') {
  console.warn('bulkSavePrompts는 PHP API 버전에서 아직 완벽히 지원되지 않습니다.')
  let added = 0
  for (const record of records) {
    try {
      await savePrompt(record)
      added++
    } catch (e) {
      console.error(e)
    }
  }
  return { added, skipped: records.length - added }
}

// ─────────────────────────────────────────────
// Categories
// ─────────────────────────────────────────────

export async function getCategories() {
  return apiFetch('categories.php')
}

export async function saveCategory(data) {
  const res = await apiFetch('categories.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  return res.id
}

export async function updateCategory(id, data) {
  await apiFetch(`categories.php?action=update&id=${id}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
}

export async function deleteCategory(id) {
  await apiFetch(`categories.php?action=delete&id=${id}`, {
    method: 'POST'
  })
}

// ─────────────────────────────────────────────
// Tags
// ─────────────────────────────────────────────

export async function getTagsByFrequency(limit = 20) {
  return apiFetch(`tags.php?limit=${limit}`)
}

export async function suggestTags(prefix, limit = 10) {
  if (!prefix || prefix.length < 1) return []
  return apiFetch(`tags.php?prefix=${encodeURIComponent(prefix)}&limit=${limit}`)
}

// ─────────────────────────────────────────────
// Subcategories
// ─────────────────────────────────────────────

export async function getSubcategories(categoryId = null) {
  const url = categoryId ? `subcategories.php?categoryId=${categoryId}` : 'subcategories.php'
  return apiFetch(url)
}

export async function saveSubcategory(data) {
  const res = await apiFetch('subcategories.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  return res.id
}

export async function updateSubcategory(id, data) {
  await apiFetch(`subcategories.php?action=update&id=${id}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
}

export async function deleteSubcategory(id) {
  await apiFetch(`subcategories.php?action=delete&id=${id}`, {
    method: 'POST'
  })
}
