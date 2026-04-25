/**
 * 태그 문자열을 정규화한다 (소문자, 특수문자 제거, 최대 30자).
 * @param {string} tag
 * @returns {string}
 */
export function normalizeTag(tag) {
  return tag
    .toLowerCase()
    .replace(/[^a-z0-9가-힣\s_-]/g, '')
    .trim()
    .slice(0, 30)
}

/**
 * 쉼표/엔터 구분 문자열을 태그 배열로 변환한다.
 * @param {string} input
 * @returns {string[]}
 */
export function parseTagInput(input) {
  if (!input) return []
  return input
    .split(/[,\n]+/)
    .map(normalizeTag)
    .filter((t) => t.length > 0)
}

/**
 * 카테고리명 유효성 검사
 * @param {string} name
 * @returns {{ ok: true } | { ok: false, error: string }}
 */
export function validateCategoryName(name) {
  const trimmed = (name || '').trim()
  if (trimmed.length === 0) return { ok: false, error: '카테고리명을 입력하세요.' }
  if (trimmed.length > 50)  return { ok: false, error: '카테고리명은 50자 이하여야 합니다.' }
  return { ok: true }
}
