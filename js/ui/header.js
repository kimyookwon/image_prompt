let onSearch = null
let searchDebounceTimer = null

/** 헤더 검색바를 초기화한다. */
export function initHeader(onSearchChange) {
  onSearch = onSearchChange

  const input = document.getElementById('search-input')
  const clear = document.getElementById('search-clear')

  input?.addEventListener('input', () => {
    clearTimeout(searchDebounceTimer)
    searchDebounceTimer = setTimeout(() => {
      onSearch?.(input.value.trim())
    }, 500)
  })

  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      clearTimeout(searchDebounceTimer)
      onSearch?.(input.value.trim())
    }
  })

  clear?.addEventListener('click', () => {
    if (input) input.value = ''
    onSearch?.('')
  })
}
