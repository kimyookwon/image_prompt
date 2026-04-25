import { getAllPrompts } from '../db/repository.js'
import { calculateJaccard, getCommonKeywords } from '../utils/similarity.js'

const MIN_SIMILARITY = 0.1
const MAX_RESULTS = 5

/**
 * 현재 프롬프트와 유사한 프롬프트 목록을 반환한다.
 * 같은 카테고리 내에서 Jaccard 유사도 기준 상위 5개를 선택한다.
 *
 * @param {object} currentPrompt
 * @returns {Promise<Array<{ prompt: object, score: number, commonKeywords: string[] }>>}
 */
export async function getSimilarPrompts(currentPrompt) {
  const { id, categoryId, keywords = [] } = currentPrompt

  if (!keywords.length) return []

  // 같은 카테고리의 다른 이미지만 대상
  const candidates = await getAllPrompts(
    categoryId != null ? { categoryId } : {}
  )

  const scored = candidates
    .filter((p) => p.id !== id && (p.keywords || []).length > 0)
    .map((p) => {
      const score = calculateJaccard(keywords, p.keywords || [])
      const commonKeywords = getCommonKeywords(keywords, p.keywords || [])
      return { prompt: p, score, commonKeywords }
    })
    .filter((item) => item.score >= MIN_SIMILARITY)

  scored.sort((a, b) => b.score - a.score)
  return scored.slice(0, MAX_RESULTS)
}

/**
 * 키워드가 없을 때 같은 카테고리의 최신 항목을 반환한다 (대체 표시용).
 * @param {object} currentPrompt
 * @returns {Promise<object[]>}
 */
export async function getFallbackPrompts(currentPrompt) {
  const candidates = await getAllPrompts({
    categoryId: currentPrompt.categoryId,
    sortBy: 'createdAt-desc',
  })
  return candidates.filter((p) => p.id !== currentPrompt.id).slice(0, 3)
}
