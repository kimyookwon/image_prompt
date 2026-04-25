/**
 * querySelector 단축 함수
 * @param {string} selector
 * @param {Element|Document} [root=document]
 * @returns {Element|null}
 */
export function $(selector, root = document) {
  return root.querySelector(selector)
}

/**
 * querySelectorAll 단축 함수
 * @param {string} selector
 * @param {Element|Document} [root=document]
 * @returns {Element[]}
 */
export function $$(selector, root = document) {
  return Array.from(root.querySelectorAll(selector))
}

/**
 * HTML 문자열로 Element를 생성한다.
 * @param {string} html
 * @returns {Element}
 */
export function createElement(html) {
  const div = document.createElement('div')
  div.innerHTML = html.trim()
  return div.firstElementChild
}

/**
 * 날짜 타임스탬프를 한국어 포맷으로 반환한다.
 * @param {number} timestamp
 * @returns {string}
 */
export function formatDate(timestamp) {
  if (!timestamp) return ''
  return new Date(timestamp).toLocaleDateString('ko-KR', {
    year: 'numeric', month: '2-digit', day: '2-digit',
  })
}

/**
 * XSS 방지를 위한 텍스트 이스케이프
 * @param {string} str
 * @returns {string}
 */
export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * 커스텀 확인(Confirm) 모달 띄우기
 * @param {string} title
 * @param {string} desc
 * @param {function} onConfirm
 */
export function showConfirm(title, desc, onConfirm) {
  const modal = $('#modal-confirm')
  if (!modal) {
    if (window.confirm(title + '\n' + desc)) onConfirm()
    return
  }

  $('#confirm-title').textContent = title
  $('#confirm-desc').textContent = desc

  const okBtn = $('#btn-confirm-ok')
  const cancelBtn = $('#btn-confirm-cancel')

  const close = () => {
    modal.classList.remove('open')
    okBtn.onclick = null
    cancelBtn.onclick = null
  }

  okBtn.onclick = () => {
    close()
    onConfirm()
  }

  cancelBtn.onclick = close

  modal.classList.add('open')
}
