import { getAllPrompts } from '../db/repository.js'
import { searchAndScore } from '../utils/search.js'

/**
 * 필터 + 검색어 + 정렬을 조합하여 프롬프트 목록을 반환한다.
 * @param {{
 *   categoryId?: number|null,
 *   tags?: string[],
 *   query?: string,
 *   sortBy?: string,
 * }} filters
 * @returns {Promise<object[]>}
 */
export async function searchPrompts(filters = {}) {
  const { query, sortBy = 'createdAt-desc', ...dbFilters } = filters

  // DB 레벨 필터 (categoryId, tags)
  let results = await getAllPrompts({ ...dbFilters, sortBy })

  // 검색어가 있으면 점수 기반 추가 필터링
  if (query && query.trim().length > 0) {
    results = searchAndScore(results, query)
    // 검색어 정렬일 때는 score 순, 아닐 때는 sortBy 유지
    if (sortBy === 'score') {
      // searchAndScore가 이미 score 순으로 정렬
    }
  }

  return results
}
