import {
  getCategories,
  saveCategory,
  updateCategory,
  deleteCategory,
  getAllPrompts,
  updatePrompt,
  deletePrompt,
} from '../db/repository.js'
import { validateCategoryName } from '../utils/validation.js'

/**
 * 카테고리 목록을 이미지 수와 함께 반환한다.
 * @returns {Promise<Array<{ id: number, name: string, order: number, count: number }>>}
 */
export async function getCategoriesWithCount() {
  const [categories, prompts] = await Promise.all([
    getCategories(),
    getAllPrompts(),
  ])

  return categories.map((cat) => ({
    ...cat,
    count: prompts.filter((p) => p.categoryId === cat.id).length,
  }))
}

/**
 * 새 카테고리를 추가한다.
 * @param {string} name
 * @returns {Promise<{ ok: true, id: number } | { ok: false, error: string }>}
 */
export async function addCategory(name) {
  const check = validateCategoryName(name)
  if (!check.ok) return check

  const trimmed = name.trim()
  const existing = await getCategories()
  const duplicate = existing.find((c) => c.name.toLowerCase() === trimmed.toLowerCase())
  if (duplicate) return { ok: false, error: '동일한 이름의 카테고리가 이미 있습니다.' }

  const id = await saveCategory({ name: trimmed })
  return { ok: true, id }
}

/**
 * 카테고리 이름을 수정한다.
 * @param {number} id
 * @param {string} newName
 * @returns {Promise<{ ok: true } | { ok: false, error: string }>}
 */
export async function renameCategory(id, newName) {
  const check = validateCategoryName(newName)
  if (!check.ok) return check

  try {
    await updateCategory(id, { name: newName.trim() })
    return { ok: true }
  } catch (e) {
    return { ok: false, error: e.message }
  }
}

/**
 * 카테고리를 삭제한다.
 * @param {number} id
 * @param {'images-only'|'with-images'} strategy
 *   - 'images-only': 카테고리만 삭제, 이미지는 categoryId=null로 변경
 *   - 'with-images': 카테고리와 연결된 이미지 모두 삭제
 * @returns {Promise<{ ok: true, deletedImages: number } | { ok: false, error: string }>}
 */
export async function removeCategoryWithStrategy(id, strategy) {
  const prompts = await getAllPrompts({ categoryId: id })
  let deletedImages = 0

  try {
    if (strategy === 'with-images') {
      for (const p of prompts) {
        await deletePrompt(p.id)
        deletedImages++
      }
    } else {
      // 이미지를 미분류 상태로 변경
      for (const p of prompts) {
        await updatePrompt(p.id, { categoryId: null })
      }
    }

    await deleteCategory(id)
    return { ok: true, deletedImages }
  } catch (e) {
    return { ok: false, error: e.message }
  }
}

/**
 * 카테고리 순서를 일괄 업데이트한다.
 * @param {Array<{ id: number, order: number }>} orderList
 * @returns {Promise<void>}
 */
export async function reorderCategories(orderList) {
  for (const { id, order } of orderList) {
    await updateCategory(id, { order })
  }
}
