const THUMB_SIZE = 300
const MAX_FILE_SIZE = 50 * 1024 * 1024 // 50MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

/**
 * 파일 유효성을 검사한다.
 * @param {File} file
 * @returns {{ ok: true } | { ok: false, error: string }}
 */
export function validateImageFile(file) {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return { ok: false, error: `지원하지 않는 형식입니다. (JPG, PNG, WebP, GIF만 가능)` }
  }
  if (file.size > MAX_FILE_SIZE) {
    return { ok: false, error: `파일 크기가 50MB를 초과합니다. (현재: ${(file.size / 1024 / 1024).toFixed(1)}MB)` }
  }
  return { ok: true }
}

/**
 * 이미지 파일로부터 300x300 썸네일 Blob을 생성한다.
 * @param {File|Blob} file
 * @returns {Promise<Blob>}
 */
export function generateThumbnail(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()

    img.onload = () => {
      URL.revokeObjectURL(url)

      const canvas = document.createElement('canvas')
      canvas.width  = THUMB_SIZE
      canvas.height = THUMB_SIZE

      const ctx = canvas.getContext('2d')

      // 비율 유지하며 중앙 크롭
      const scale = Math.max(THUMB_SIZE / img.naturalWidth, THUMB_SIZE / img.naturalHeight)
      const scaledW = img.naturalWidth  * scale
      const scaledH = img.naturalHeight * scale
      const offsetX = (THUMB_SIZE - scaledW) / 2
      const offsetY = (THUMB_SIZE - scaledH) / 2

      ctx.drawImage(img, offsetX, offsetY, scaledW, scaledH)

      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob)
          else reject(new Error('썸네일 생성 실패'))
        },
        'image/webp',
        0.85,
      )
    }

    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('이미지 로딩 실패'))
    }

    img.src = url
  })
}

/**
 * Blob을 Base64 데이터 URL로 변환한다 (Export용).
 * @param {Blob} blob
 * @returns {Promise<string>}
 */
export function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload  = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Base64 변환 실패'))
    reader.readAsDataURL(blob)
  })
}

/**
 * Base64 데이터 URL을 Blob으로 변환한다 (Import용).
 * @param {string} dataUrl
 * @returns {Blob}
 */
export function base64ToBlob(dataUrl) {
  const [header, base64] = dataUrl.split(',')
  const mimeMatch = header.match(/:(.*?);/)
  const mime = mimeMatch ? mimeMatch[1] : 'image/png'
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return new Blob([bytes], { type: mime })
}

/**
 * Blob URL을 생성한다. 사용 후 revokeObjectURL로 해제해야 한다.
 * @param {Blob} blob
 * @returns {string}
 */
export function createBlobUrl(blob) {
  return URL.createObjectURL(blob)
}
