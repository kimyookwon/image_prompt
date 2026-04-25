const DB_NAME = 'prompt-vault-db'
const DB_VERSION = 1

let dbInstance = null

/**
 * IndexedDB를 열고 스키마를 초기화한다.
 * @returns {Promise<IDBDatabase>}
 */
export function initDB() {
  if (dbInstance) return Promise.resolve(dbInstance)

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onupgradeneeded = (event) => {
      const db = event.target.result

      // prompts 스토어
      if (!db.objectStoreNames.contains('prompts')) {
        const promptStore = db.createObjectStore('prompts', {
          keyPath: 'id',
          autoIncrement: true,
        })
        promptStore.createIndex('categoryId', 'categoryId', { unique: false })
        promptStore.createIndex('tags', 'tags', { unique: false, multiEntry: true })
        promptStore.createIndex('createdAt', 'createdAt', { unique: false })
      }

      // categories 스토어
      if (!db.objectStoreNames.contains('categories')) {
        const categoryStore = db.createObjectStore('categories', {
          keyPath: 'id',
          autoIncrement: true,
        })
        categoryStore.createIndex('order', 'order', { unique: false })
      }
    }

    request.onsuccess = async (event) => {
      dbInstance = event.target.result
      await seedCategories(dbInstance)
      resolve(dbInstance)
    }

    request.onerror = () => reject(request.error)
  })
}

/**
 * DB 인스턴스를 반환한다. initDB() 호출 이후에만 사용 가능.
 * @returns {IDBDatabase}
 */
export function getDB() {
  if (!dbInstance) throw new Error('DB가 초기화되지 않았습니다. initDB()를 먼저 호출하세요.')
  return dbInstance
}

/**
 * 기본 카테고리 4종을 삽입한다 (이미 있으면 스킵).
 * @param {IDBDatabase} db
 */
function seedCategories(db) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('categories', 'readwrite')
    const store = tx.objectStore('categories')
    const countReq = store.count()

    countReq.onsuccess = () => {
      if (countReq.result > 0) {
        resolve()
        return
      }

      const defaults = [
        { id: 1, name: '실사(Photorealistic)', order: 1 },
        { id: 2, name: '3D/렌더(3D Render)',   order: 2 },
        { id: 3, name: '인테리어(Interior)',    order: 3 },
        { id: 4, name: '웹 UI(Web UI)',         order: 4 },
      ]

      defaults.forEach((cat) => store.put(cat))
      tx.oncomplete = resolve
      tx.onerror = () => reject(tx.error)
    }

    countReq.onerror = () => reject(countReq.error)
  })
}
