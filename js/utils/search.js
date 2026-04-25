/**
 * 검색어와 프롬프트 목록을 비교하여 점수 순으로 정렬된 결과를 반환한다.
 * @param {object[]} prompts
 * @param {string} query
 * @returns {object[]}  score 필드가 추가된 배열 (내림차순)
 */
export function searchAndScore(prompts, query) {
  if (!query || query.trim().length === 0) return prompts

  const lower = query.toLowerCase().trim()

  const scored = prompts
    .map((p) => ({ ...p, _score: calcScore(p, lower) }))
    .filter((p) => p._score > 0)

  scored.sort((a, b) => b._score - a._score)
  return scored
}

/**
 * 단일 프롬프트와 검색어 사이의 관련도 점수를 계산한다.
 * 점수 기준:
 *   title 정확 일치   +100
 *   keyword 정확 일치 +50
 *   keyword 부분 일치 +25
 *   tag 정확 일치     +10
 *   jsonRaw 포함      +1
 * @param {object} prompt
 * @param {string} lower  소문자 검색어
 * @returns {number}  0이면 매칭 없음
 */
function calcScore(prompt, lower) {
  let score = 0

  const title = (prompt.title || '').toLowerCase()
  if (title === lower)            score += 100
  else if (title.includes(lower)) score += 30

  const keywords = prompt.keywords || []
  keywords.forEach((k) => {
    const kl = k.toLowerCase()
    if (kl === lower)            score += 50
    else if (kl.includes(lower)) score += 25
  })

  const tags = prompt.tags || []
  tags.forEach((t) => {
    const tl = t.toLowerCase()
    if (tl === lower)            score += 10
    else if (tl.includes(lower)) score += 5
  })

  if ((prompt.jsonRaw || '').toLowerCase().includes(lower)) score += 1

  return score
}
