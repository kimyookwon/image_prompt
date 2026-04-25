/**
 * 저장된 설정 또는 시스템 선호도에 따라 테마를 초기화한다.
 */
export function initTheme() {
  const saved = localStorage.getItem('pv-theme')
  const preferred = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  setTheme(saved || preferred)
}

/**
 * 라이트/다크 테마를 전환한다.
 */
export function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme')
  setTheme(current === 'dark' ? 'light' : 'dark')
}

/**
 * 특정 테마를 적용한다.
 * @param {'light'|'dark'} theme
 */
export function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme)
  localStorage.setItem('pv-theme', theme)
  updateToggleButton(theme)
}

function updateToggleButton(theme) {
  const btn = document.getElementById('btn-theme-toggle')
  if (btn) btn.textContent = theme === 'dark' ? '☀' : '🌙'
}
