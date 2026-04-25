// 세션 내 인증 상태 (새 탭/창을 열면 초기화됨)
const SESSION_KEY = 'pv-auth'

// 인증 정보 (개인 로컬 앱용 단순 보호)
const VALID_ID  = 'admin'
const VALID_PW  = '114+korea'

let pendingCallback = null  // 인증 성공 후 실행할 함수

/** 인증 모달 및 이벤트를 초기화한다. */
export function initAuthModal() {
  document.getElementById('auth-form')?.addEventListener('submit', (e) => {
    e.preventDefault()
    handleLogin()
  })

  document.getElementById('modal-auth-close')?.addEventListener('click', closeAuthModal)

  document.getElementById('btn-auth-toggle')?.addEventListener('click', () => {
    if (isLoggedIn()) {
      logout()
    } else {
      openAuthModal()
    }
  })

  updateAuthUI()
}

export function isLoggedIn() {
  return sessionStorage.getItem(SESSION_KEY) === '1'
}

export function updateAuthUI() {
  const btn = document.getElementById('btn-auth-toggle')
  if (!btn) return
  if (isLoggedIn()) {
    btn.textContent = '로그아웃'
  } else {
    btn.textContent = '로그인'
  }
}

/**
 * 인증이 필요한 동작을 실행하기 전에 호출한다.
 * 이미 인증된 세션이면 즉시 callback을 실행하고,
 * 그렇지 않으면 로그인 모달을 표시한다.
 * @param {function} callback  인증 성공 시 실행할 함수
 */
export function requireAuth(callback) {
  if (sessionStorage.getItem(SESSION_KEY) === '1') {
    callback()
    return
  }
  pendingCallback = callback
  openAuthModal()
}

/** 현재 세션의 인증을 해제한다. */
export function logout() {
  sessionStorage.removeItem(SESSION_KEY)
  updateAuthUI()
  window.location.reload()
}

function openAuthModal() {
  const modal = document.getElementById('modal-auth')
  const idInput = document.getElementById('auth-id')
  const pwInput = document.getElementById('auth-pw')
  const errEl   = document.getElementById('auth-error')

  if (idInput) idInput.value = ''
  if (pwInput) pwInput.value = ''
  if (errEl)   errEl.textContent = ''

  modal?.classList.add('open')
  // 아이디 필드에 포커스
  setTimeout(() => idInput?.focus(), 50)
}

function closeAuthModal() {
  document.getElementById('modal-auth')?.classList.remove('open')
  pendingCallback = null
}

function handleLogin() {
  const id = document.getElementById('auth-id')?.value?.trim() || ''
  const pw = document.getElementById('auth-pw')?.value || ''
  const errEl = document.getElementById('auth-error')

  if (id !== VALID_ID || pw !== VALID_PW) {
    if (errEl) errEl.textContent = '아이디 또는 비밀번호가 올바르지 않습니다.'
    document.getElementById('auth-pw')?.select()
    return
  }

  sessionStorage.setItem(SESSION_KEY, '1')
  document.getElementById('modal-auth')?.classList.remove('open')
  updateAuthUI()

  if (pendingCallback) {
    const cb = pendingCallback
    pendingCallback = null
    cb()
  } else {
    window.location.reload()
  }
}
