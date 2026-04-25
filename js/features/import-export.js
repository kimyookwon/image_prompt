import { getAllPrompts, getCategories, bulkSavePrompts, saveCategory } from '../db/repository.js'
import { blobToBase64, base64ToBlob } from '../utils/image.js'

const EXPORT_VERSION = '1.0'
const SCHEMA_VERSION = 1

/**
 * 전체 아카이브를 JSON 파일로 내보낸다.
 * @param {{ includeImages: boolean, onProgress?: (pct: number) => void }} options
 * @returns {Promise<void>}
 */
export async function exportArchive({ includeImages = false, onProgress } = {}) {
  const [prompts, categories] = await Promise.all([getAllPrompts(), getCategories()])

  const total = prompts.length
  const exportedPrompts = []

  for (let i = 0; i < prompts.length; i++) {
    const p = { ...prompts[i] }

    // Blob 필드 제거 또는 변환
    delete p.imageBlob  // 원본은 항상 제외 (용량 과대)

    if (includeImages && p.imageThumbnail instanceof Blob) {
      p.imageThumbnail = await blobToBase64(p.imageThumbnail)
    } else {
      delete p.imageThumbnail
    }

    exportedPrompts.push(p)
    onProgress?.(Math.round(((i + 1) / total) * 100))
  }

  const payload = {
    version:        EXPORT_VERSION,
    schema_version: SCHEMA_VERSION,
    exportedAt:     new Date().toISOString(),
    totalItems:     exportedPrompts.length,
    categories,
    prompts:        exportedPrompts,
  }

  downloadJson(payload)
}

/**
 * JSON 파일을 읽어 DB에 병합한다.
 * @param {File} file
 * @param {{ strategy: 'overwrite'|'skip', onProgress?: (pct: number) => void }} options
 * @returns {Promise<{ ok: true, added: number, skipped: number }
 *                  | { ok: false, error: string }>}
 */
export async function importArchive(file, { strategy = 'skip', onProgress } = {}) {
  let payload
  try {
    const text = await file.text()
    payload = JSON.parse(text)
  } catch {
    return { ok: false, error: '유효하지 않은 JSON 파일입니다.' }
  }

  if (payload.version !== EXPORT_VERSION) {
    return { ok: false, error: `지원되지 않는 버전입니다. (받은 버전: ${payload.version})` }
  }
  if (payload.schema_version !== SCHEMA_VERSION) {
    return { ok: false, error: '스키마 버전이 일치하지 않습니다.' }
  }
  if (!Array.isArray(payload.prompts)) {
    return { ok: false, error: '파일 구조가 올바르지 않습니다.' }
  }

  // 카테고리 병합 (이름 기준으로 기존 카테고리와 매핑)
  const categoryIdMap = await mergeCategoriesFromImport(payload.categories || [])

  // 이미지 Blob 변환 + categoryId 재매핑
  const records = []
  for (const p of payload.prompts) {
    try {
      const record = { ...p }

      // categoryId 재매핑 (import 파일의 categoryId → 현재 DB의 id)
      if (record.categoryId != null && categoryIdMap.has(record.categoryId)) {
        record.categoryId = categoryIdMap.get(record.categoryId)
      }

      // Base64 썸네일 → Blob 변환
      if (typeof record.imageThumbnail === 'string' && record.imageThumbnail.startsWith('data:')) {
        try {
          record.imageThumbnail = base64ToBlob(record.imageThumbnail)
        } catch {
          delete record.imageThumbnail
        }
      }

      records.push(record)
    } catch {
      // 손상된 항목은 스킵
    }
  }

  const total = records.length
  let added = 0, skipped = 0

  // 청크 처리 (100개씩)
  const chunkSize = 100
  for (let i = 0; i < records.length; i += chunkSize) {
    const chunk = records.slice(i, i + chunkSize)
    const result = await bulkSavePrompts(chunk, strategy)
    added   += result.added
    skipped += result.skipped
    onProgress?.(Math.round(((i + chunkSize) / total) * 100))
  }

  return { ok: true, added, skipped }
}

/**
 * Import 파일의 카테고리 배열을 현재 DB와 병합한다.
 * 같은 이름이 있으면 기존 id를 사용하고, 없으면 새로 생성한다.
 * @param {Array<{ id: number, name: string, order: number }>} importedCategories
 * @returns {Promise<Map<number, number>>}  import id → 현재 DB id
 */
async function mergeCategoriesFromImport(importedCategories) {
  const existing = await getCategories()
  const idMap = new Map()

  for (const cat of importedCategories) {
    const found = existing.find((e) => e.name.toLowerCase() === cat.name.toLowerCase())
    if (found) {
      idMap.set(cat.id, found.id)
    } else {
      const newId = await saveCategory({ name: cat.name })
      idMap.set(cat.id, newId)
    }
  }

  return idMap
}

/**
 * JSON 데이터를 파일로 다운로드한다.
 * @param {object} data
 */
function downloadJson(data) {
  const date = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
  const filename = `prompt-vault-export-${date}.json`
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
