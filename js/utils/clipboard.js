/**
 * 텍스트를 클립보드에 복사한다.
 * Clipboard API를 먼저 시도하고, 실패 시 execCommand fallback을 사용한다.
 * @param {string} text
 * @returns {Promise<void>}
 */
export async function copyToClipboard(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text)
      return
    } catch (_e) {
      // fallback으로 진행
    }
  }

  // execCommand fallback
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;'
  document.body.appendChild(textarea)
  textarea.focus()
  textarea.select()

  const success = document.execCommand('copy')
  document.body.removeChild(textarea)

  if (!success) throw new Error('클립보드 복사에 실패했습니다.')
}
