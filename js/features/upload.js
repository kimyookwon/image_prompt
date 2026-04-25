import { validateImageFile, generateThumbnail } from '../utils/image.js'
import { parsePromptJson } from '../utils/parse.js'
import { tokenizePrompt, deduplicateKeywords } from '../utils/tokenize.js'
import { normalizeTag } from '../utils/validation.js'
import { savePrompt, updatePrompt } from '../db/repository.js'

/**
 * 업로드 데이터를 검증하고 IndexedDB에 저장한다.
 *
 * @param {{
 *   imageFile: File,
 *   jsonRawText: string,
 *   categoryId: number,
 *   title?: string,
 *   tags?: string[],
 *   selectedKeywords?: string[],
 *   manualKeywords?: string,
 * }} input
 * @returns {Promise<{ ok: true, id: number } | { ok: false, error: string }>}
 */
export async function uploadPrompt(input) {
  const { imageFile, jsonRawText, categoryId, subcategoryId, title, tags = [], selectedKeywords = [], manualKeywords = '' } = input

  // 이미지 검증
  const imgCheck = validateImageFile(imageFile)
  if (!imgCheck.ok) return imgCheck

  // 카테고리 필수
  if (!categoryId) return { ok: false, error: '카테고리를 선택해주세요.' }

  // JSON 파싱
  const parseResult = parsePromptJson(jsonRawText)
  if (!parseResult.ok) return parseResult

  // 썸네일 생성
  let imageThumbnail
  try {
    imageThumbnail = await generateThumbnail(imageFile)
  } catch (e) {
    return { ok: false, error: '썸네일 생성 실패: ' + e.message }
  }

  // 키워드 통합 (체크박스 선택 + 수동 입력)
  const manualList = manualKeywords
    .split(/[,\n]+/)
    .map((k) => k.trim())
    .filter(Boolean)
  const keywords = deduplicateKeywords([...selectedKeywords, ...manualList])

  // 태그 정규화
  const normalizedTags = tags.map(normalizeTag).filter(Boolean)

  const record = {
    title:          (title || imageFile.name.replace(/\.[^.]+$/, '')).trim(),
    jsonRaw:        parseResult.jsonRaw,
    parsed:         parseResult.parsed,
    categoryId:     Number(categoryId),
    subcategoryId:  Number(subcategoryId) || 0,
    tags:           normalizedTags,
    keywords,
    imageBlob:      imageFile,
    imageThumbnail,
    mimeType:       imageFile.type,
  }

  try {
    const id = await savePrompt(record)
    return { ok: true, id }
  } catch (e) {
    return { ok: false, error: '저장 실패: ' + e.message }
  }
}

/**
 * 프롬프트 데이터를 완전히 수정한다 (업로드 모달을 통한 수정).
 */
export async function updateFullPrompt(id, input) {
  const { imageFile, jsonRawText, categoryId, subcategoryId, title, tags = [], selectedKeywords = [], manualKeywords = '' } = input

  if (imageFile instanceof File) {
    const imgCheck = validateImageFile(imageFile)
    if (!imgCheck.ok) return imgCheck
  }

  if (!categoryId) return { ok: false, error: '카테고리를 선택해주세요.' }

  const parseResult = parsePromptJson(jsonRawText)
  if (!parseResult.ok) return parseResult

  let imageThumbnail = input.oldThumbnail
  let imageBlob = imageFile

  // imageFile이 File 객체라면 새로 선택한 이미지라고 간주하여 썸네일 새로 생성
  if (imageFile instanceof File && imageFile.name) {
    try {
      imageThumbnail = await generateThumbnail(imageFile)
    } catch (e) {
      return { ok: false, error: '썸네일 생성 실패: ' + e.message }
    }
  } else if (typeof imageFile === 'string') {
    imageBlob = null
  }

  const manualList = manualKeywords.split(/[,\n]+/).map((k) => k.trim()).filter(Boolean)
  const keywords = deduplicateKeywords([...selectedKeywords, ...manualList])
  const normalizedTags = tags.map(normalizeTag).filter(Boolean)

  const record = {
    title:          (title || (imageFile.name || '').replace(/\.[^.]+$/, '') || '제목 없음').trim(),
    jsonRaw:        parseResult.jsonRaw,
    parsed:         parseResult.parsed,
    categoryId:     Number(categoryId),
    subcategoryId:  Number(subcategoryId) || 0,
    tags:           normalizedTags,
    keywords,
    imageBlob,
    imageThumbnail,
    mimeType:       imageFile.type || '',
    existingImagePath: typeof imageFile === 'string' ? imageFile : '',
    existingThumbnailPath: typeof imageThumbnail === 'string' ? imageThumbnail : '',
  }

  try {
    await updatePrompt(id, record)
    return { ok: true, id }
  } catch (e) {
    return { ok: false, error: '수정 실패: ' + e.message }
  }
}

/**
 * 업로드 모달에서 키워드 체크박스 목록 데이터를 생성한다.
 * @param {string} promptText
 * @returns {Array<{ token: string, checked: boolean }>}
 */
export function buildKeywordCheckboxList(promptText) {
  const tokens = tokenizePrompt(promptText)
  return tokens.map((token) => ({ token, checked: false }))
}
