import { tokenizePrompt, deduplicateKeywords } from '../utils/tokenize.js'
import { copyToClipboard } from '../utils/clipboard.js'
import { updatePrompt } from '../db/repository.js'

/**
 * 프롬프트 텍스트로부터 체크박스 목록을 만든다.
 * @param {string} promptText
 * @returns {Array<{ token: string, checked: boolean }>}
 */
export function buildCheckboxList(promptText) {
  return tokenizePrompt(promptText).map((token) => ({ token, checked: false }))
}

/**
 * 체크박스 선택 목록과 수동 입력을 통합하여 keywords 배열을 만든다.
 * @param {Array<{ token: string, checked: boolean }>} checkboxList
 * @param {string} manualInput  쉼표/개행 구분 문자열
 * @returns {string[]}
 */
export function mergeKeywords(checkboxList, manualInput) {
  const selected = checkboxList.filter((item) => item.checked).map((item) => item.token)
  const manual = (manualInput || '')
    .split(/[,\n]+/)
    .map((k) => k.trim())
    .filter(Boolean)
  return deduplicateKeywords([...selected, ...manual])
}

/**
 * 핵심 키워드 배열을 클립보드에 복사한다.
 * @param {string[]} keywords
 * @returns {Promise<void>}
 */
export async function copyKeywords(keywords) {
  if (!keywords || keywords.length === 0) throw new Error('복사할 키워드가 없습니다.')
  await copyToClipboard(keywords.join(', '))
}

/**
 * 단일 키워드를 클립보드에 복사한다.
 * @param {string} keyword
 * @returns {Promise<void>}
 */
export async function copySingleKeyword(keyword) {
  await copyToClipboard(keyword)
}

/**
 * JSON 전체를 정렬된 형태로 클립보드에 복사한다.
 * @param {object} parsed
 * @returns {Promise<void>}
 */
export async function copyJson(parsed) {
  await copyToClipboard(JSON.stringify(parsed, null, 2))
}

/**
 * 저장된 프롬프트의 keywords를 업데이트한다.
 * @param {number} promptId
 * @param {string[]} keywords
 * @returns {Promise<void>}
 */
export async function saveKeywords(promptId, keywords) {
  await updatePrompt(promptId, { keywords: deduplicateKeywords(keywords) })
}
