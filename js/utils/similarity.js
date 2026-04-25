/**
 * 두 집합 사이의 Jaccard 유사도를 계산한다.
 * @param {string[]} setA
 * @param {string[]} setB
 * @returns {number}  0.0 ~ 1.0
 */
export function calculateJaccard(setA, setB) {
  if (!setA.length && !setB.length) return 0

  const a = new Set(setA.map((k) => k.toLowerCase()))
  const b = new Set(setB.map((k) => k.toLowerCase()))

  let intersectionSize = 0
  a.forEach((k) => { if (b.has(k)) intersectionSize++ })

  const unionSize = a.size + b.size - intersectionSize
  return unionSize === 0 ? 0 : intersectionSize / unionSize
}

/**
 * 공통 키워드 배열을 반환한다 (tooltip용).
 * @param {string[]} setA
 * @param {string[]} setB
 * @returns {string[]}
 */
export function getCommonKeywords(setA, setB) {
  const b = new Set(setB.map((k) => k.toLowerCase()))
  return setA.filter((k) => b.has(k.toLowerCase()))
}
