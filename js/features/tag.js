import { suggestTags } from '../db/repository.js'
import { parseTagInput, normalizeTag } from '../utils/validation.js'

/**
 * 입력 문자열에서 태그 배열을 파싱하고 정규화한다.
 * @param {string} input
 * @returns {string[]}
 */
export function parseTags(input) {
  return parseTagInput(input)
}

/**
 * 접두사로 기존 태그를 자동완성 제안한다.
 * @param {string} prefix
 * @returns {Promise<string[]>}
 */
export async function autocompleteTags(prefix) {
  if (!prefix || prefix.trim().length < 1) return []
  return suggestTags(prefix.trim())
}

/**
 * 태그 배열에 새 태그를 추가하고 중복을 제거한다.
 * @param {string[]} existing
 * @param {string} newTag
 * @returns {string[]}
 */
export function addTag(existing, newTag) {
  const normalized = normalizeTag(newTag)
  if (!normalized) return existing
  if (existing.includes(normalized)) return existing
  return [...existing, normalized]
}

/**
 * 태그 배열에서 특정 태그를 제거한다.
 * @param {string[]} tags
 * @param {string} tagToRemove
 * @returns {string[]}
 */
export function removeTag(tags, tagToRemove) {
  return tags.filter((t) => t !== tagToRemove)
}
