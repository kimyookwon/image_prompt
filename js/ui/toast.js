const ICONS = {
  success: '✓',
  error:   '✕',
  warning: '⚠',
  info:    'ℹ',
}

let container = null

function getContainer() {
  if (!container) {
    container = document.createElement('div')
    container.className = 'toast-container'
    document.body.appendChild(container)
  }
  return container
}

/**
 * 토스트 알림을 표시한다.
 * @param {string} message
 * @param {'success'|'error'|'warning'|'info'} [type='info']
 * @param {number} [duration=3000]
 */
export function showToast(message, type = 'info', duration = 3000) {
  const el = document.createElement('div')
  el.className = `toast toast-${type}`
  el.innerHTML = `<span class="toast-icon">${ICONS[type] || ICONS.info}</span>
                  <span class="toast-msg">${message}</span>`
  getContainer().appendChild(el)

  const remove = () => {
    el.classList.add('removing')
    el.addEventListener('animationend', () => el.remove(), { once: true })
  }

  const timer = setTimeout(remove, duration)
  el.addEventListener('click', () => { clearTimeout(timer); remove() })
}
