/**
 * 프롬프트 텍스트를 쉼표/세미콜론/개행으로 분리하여 토큰 배열을 반환한다.
 * 빈 토큰과 앞뒤 공백은 제거한다.
 * @param {string} text
 * @returns {string[]}
 */
export function tokenizePrompt(text) {
  if (!text || typeof text !== 'string') return []

  return text
    .split(/[,;\n]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0)
}

/**
 * 키워드 배열에서 중복을 제거하고 빈 항목을 제거한다.
 * @param {string[]} keywords
 * @returns {string[]}
 */
export function deduplicateKeywords(keywords) {
  const seen = new Set()
  return keywords
    .map((k) => k.trim())
    .filter((k) => k.length > 0 && !seen.has(k) && seen.add(k))
}
