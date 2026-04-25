import { uploadPrompt, updateFullPrompt, buildKeywordCheckboxList } from '../features/upload.js'
import { getCategories } from '../db/repository.js'
import { parsePromptJson } from '../utils/parse.js'
import { addTag, removeTag, autocompleteTags } from '../features/tag.js'
import { showToast } from './toast.js'
import { $ } from '../utils/dom.js'

let currentFile = null
let currentTags = []
let checkboxList = []
let onSuccess = null
let editingPromptId = null
let oldThumbnail = null

/**
 * 업로드 모달을 초기화한다.
 * 열기는 openUploadModal()을 직접 호출하거나,
 * main.js에서 requireAuth와 조합하여 사용한다.
 */
export function initUploadModal(onUploadSuccess) {
  onSuccess = onUploadSuccess
  bindEvents()
}

/** 외부에서 모달을 직접 열 때 사용한다. (새로 업로드) */
export function openUploadModal() {
  editingPromptId = null
  oldThumbnail = null
  $('#modal-upload .modal-title').textContent = '프롬프트 업로드'
  const btn = $('#modal-upload-submit')
  if (btn) btn.textContent = '업로드'
  openModal()
}

/** 수정 모드로 모달 열기 */
export async function openEditModal(prompt) {
  editingPromptId = prompt.id
  oldThumbnail = prompt.thumbnailPath || null
  $('#modal-upload .modal-title').textContent = '프롬프트 수정'
  const btn = $('#modal-upload-submit')
  if (btn) btn.textContent = '수정'
  
  await openModal()

  // 데이터 채우기 (기존 이미지는 경로 문자열로 저장됨)
  currentFile = prompt.imagePath
  updateDropzonePreview(currentFile)

  if ($('#title-input')) $('#title-input').value = prompt.title || ''
  
  if ($('#category-select')) {
    $('#category-select').value = prompt.categoryId || ''
    
    // 2차 카테고리 로딩
    if (prompt.categoryId) {
      const subcatSelect = $('#subcategory-select')
      if (subcatSelect) {
        subcatSelect.disabled = true
        subcatSelect.innerHTML = '<option value="">로딩 중...</option>'
        import('../db/repository.js').then(({ getSubcategories }) => {
          getSubcategories(prompt.categoryId).then(subcats => {
            subcatSelect.innerHTML = '<option value="">2차 카테고리 선택 (선택)</option>' +
              subcats.map(s => `<option value="${s.id}">${s.name}</option>`).join('')
            subcatSelect.disabled = false
            if (prompt.subcategoryId) subcatSelect.value = prompt.subcategoryId
          })
        })
      }
    }
  }
  
  const textInput = $('#text-input')
  const jsonInput = $('#json-input')
  if (jsonInput) jsonInput.value = prompt.jsonRaw || ''
  if (textInput) textInput.value = '' // JSON에 포함된 경우 텍스트 입력창은 비움
  
  // 수동 키워드
  if ($('#manual-keywords')) {
    const manualKw = (prompt.keywords || []).filter(k => k.indexOf(' ') !== -1 || k.indexOf('_') !== -1) // 간단한 휴리스틱
    $('#manual-keywords').value = manualKw.join(', ')
  }

  // 태그
  currentTags = [...(prompt.tags || [])]
  renderTagChips()

  // 프리뷰 및 키워드 리스트 생성
  handlePromptInputs(jsonInput?.value, textInput?.value)

  updateSubmitButton()
}

function bindEvents() {
  // 열기는 main.js의 requireAuth를 통해 처리됨 (btn-upload 바인딩 없음)

  // 닫기 (배경 클릭 시 닫히지 않도록 e.target === e.currentTarget 이벤트 제거)
  $('#modal-upload-close')?.addEventListener('click', closeModal)
  $('#modal-upload-cancel')?.addEventListener('click', closeModal)

  // 드래그앤드롭
  const dropzone = $('#dropzone')
  const fileInput = $('#file-input')

  dropzone?.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('dragover') })
  dropzone?.addEventListener('dragleave', () => dropzone.classList.remove('dragover'))
  dropzone?.addEventListener('drop', (e) => {
    e.preventDefault()
    dropzone.classList.remove('dragover')
    const file = e.dataTransfer.files[0]
    if (file) handleFileSelect(file)
  })
  dropzone?.addEventListener('click', () => fileInput?.click())
  fileInput?.addEventListener('change', (e) => {
    if (e.target.files[0]) handleFileSelect(e.target.files[0])
  })

  // 텍스트 & JSON 입력 실시간 파싱 (DOM 직접 참조로 debounce 안전성 확보)
  const jsonInput = $('#json-input')
  const textInput = $('#text-input')
  const handleInput = debounce(() => handlePromptInputs(jsonInput?.value, textInput?.value), 400)
  
  jsonInput?.addEventListener('input', handleInput)
  textInput?.addEventListener('input', handleInput)

  // 태그 입력
  const tagInput = $('#tag-input')
  tagInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      const val = tagInput.value.trim().replace(/,$/, '')
      if (val) { addTagToUI(val); tagInput.value = '' }
    }
  })
  tagInput?.addEventListener('input', debounce(async () => {
    const prefix = tagInput.value.trim()
    const suggestions = await autocompleteTags(prefix)
    renderTagSuggestions(suggestions, tagInput)
  }, 200))

  // 카테고리 선택 시 이벤트
  const catSelect = $('#category-select')
  const subcatSelect = $('#subcategory-select')
  catSelect?.addEventListener('change', (e) => {
    updateSubmitButton()
    
    const catId = e.target.value
    if (!catId || !subcatSelect) {
      if (subcatSelect) {
        subcatSelect.disabled = true
        subcatSelect.innerHTML = '<option value="">2차 카테고리 선택 (선택)</option>'
      }
      return
    }
    
    subcatSelect.disabled = true
    subcatSelect.innerHTML = '<option value="">로딩 중...</option>'
    import('../db/repository.js').then(({ getSubcategories }) => {
      getSubcategories(catId).then(subcats => {
        subcatSelect.innerHTML = '<option value="">2차 카테고리 선택 (선택)</option>' +
          subcats.map(s => `<option value="${s.id}">${s.name}</option>`).join('')
        subcatSelect.disabled = false
      })
    })
  })

  // 제출
  $('#modal-upload-submit')?.addEventListener('click', handleSubmit)

  // ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal()
  })
}

async function openModal() {
  resetForm()
  await renderCategoryOptions()
  $('#modal-upload')?.classList.add('open')
}

function closeModal() {
  $('#modal-upload')?.classList.remove('open')
  currentFile = null
  currentTags = []
  checkboxList = []
}

function resetForm() {
  currentFile = null
  currentTags = []
  checkboxList = []
  if ($('#file-input')) $('#file-input').value = ''
  if ($('#text-input')) $('#text-input').value = ''
  if ($('#json-input')) $('#json-input').value = ''
  if ($('#json-preview')) $('#json-preview').innerHTML = ''
  if ($('#tag-chips')) $('#tag-chips').innerHTML = ''
  if ($('#keyword-list')) $('#keyword-list').innerHTML = '<p style="color:var(--text-tertiary);font-size:var(--font-xs);">프롬프트를 입력하면 키워드 목록이 생성됩니다.</p>'
  if ($('#manual-keywords')) $('#manual-keywords').value = ''
  if ($('#subcategory-select')) {
    $('#subcategory-select').innerHTML = '<option value="">2차 카테고리 선택 (선택)</option>'
    $('#subcategory-select').disabled = true
  }
  updateDropzonePreview(null)
  updateSubmitButton()
}

function handleFileSelect(file) {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  if (!allowedTypes.includes(file.type)) {
    showToast('지원하지 않는 형식입니다. (JPG, PNG, WebP, GIF)', 'error')
    return
  }
  if (file.size > 50 * 1024 * 1024) {
    showToast(`파일 크기가 50MB를 초과합니다. (${(file.size/1024/1024).toFixed(1)}MB)`, 'error')
    return
  }
  currentFile = file
  updateDropzonePreview(file)
  if (!$('#title-input')?.value) {
    if ($('#title-input')) $('#title-input').value = file.name.replace(/\.[^.]+$/, '')
  }
  updateSubmitButton()
}

function updateDropzonePreview(file) {
  const dropzone = $('#dropzone')
  if (!dropzone) return
  if (file) {
    const url = typeof file === 'string' ? file : URL.createObjectURL(file)
    dropzone.innerHTML = `<img src="${url}" style="max-height:120px;border-radius:8px;object-fit:contain;" alt="미리보기">`
  } else {
    dropzone.innerHTML = `
      <span class="dropzone-icon">📂</span>
      <p class="dropzone-text">이미지를 드래그하거나 클릭하여 선택</p>
      <p class="dropzone-hint">JPG, PNG, WebP, GIF — 최대 50MB</p>`
  }
}

function handlePromptInputs(jsonVal, textVal) {
  const jsonRaw = (jsonVal || '').trim()
  const textRaw = (textVal || '').trim()

  const preview = $('#json-preview')
  const kwList = $('#keyword-list')
  let combinedPrompt = ''

  // JSON 처리
  if (!jsonRaw) {
    if (preview) preview.innerHTML = ''
  } else {
    const result = parsePromptJson(jsonRaw)
    if (!result.ok) {
      if (preview) preview.innerHTML = `<p style="color:var(--accent-error);font-size:var(--font-xs);">${result.error}</p>`
    } else if (result.autoConverted) {
      if (preview) preview.innerHTML = `<p style="color:var(--accent-error);font-size:var(--font-xs);">반드시 JSON 규칙에 맞게 입력해야 합니다.</p>`
    } else {
      const fields = Object.entries(result.parsed)
        .filter(([, v]) => v !== null && v !== undefined && v !== '')
        .map(([k, v]) => `<div><span style="color:var(--text-tertiary);">${k}:</span> ${JSON.stringify(v)}</div>`)
        .join('')
      if (preview) preview.innerHTML = `<div style="font-family:var(--font-mono);font-size:var(--font-xs);line-height:1.6;">${fields}</div>`
      
      if (result.parsed.prompt) combinedPrompt += result.parsed.prompt
    }
  }

  // 일반 프롬프트 합치기
  if (textRaw) {
    combinedPrompt += (combinedPrompt ? '\n' + textRaw : textRaw)
  }

  // 키워드 체크박스 생성
  if (combinedPrompt) {
    checkboxList = buildKeywordCheckboxList(combinedPrompt)
    renderCheckboxList(checkboxList)
  } else {
    checkboxList = []
    if (kwList) kwList.innerHTML = '<p style="color:var(--text-tertiary);font-size:var(--font-xs);">프롬프트를 입력하면 키워드 목록이 생성됩니다.</p>'
  }
}

function renderCheckboxList(list) {
  const container = $('#keyword-list')
  if (!container) return
  if (list.length === 0) {
    container.innerHTML = '<p style="color:var(--text-tertiary);font-size:var(--font-xs);">prompt 필드가 비어 있습니다.</p>'
    return
  }
  container.innerHTML = list.map((item, idx) => `
    <label class="checkbox-item">
      <input type="checkbox" data-idx="${idx}" ${item.checked ? 'checked' : ''}>
      <span>${item.token}</span>
    </label>`).join('')

  container.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    cb.addEventListener('change', () => {
      const idx = Number(cb.dataset.idx)
      checkboxList[idx].checked = cb.checked
    })
  })
}

function addTagToUI(tagText) {
  currentTags = addTag(currentTags, tagText)
  renderTagChips()
}

function renderTagChips() {
  const container = $('#tag-chips')
  if (!container) return
  container.innerHTML = currentTags.map((t) => `
    <span class="chip chip-tag" style="gap:4px;">
      ${t}
      <button class="btn-icon" data-tag="${t}" style="padding:0;font-size:10px;" title="제거">✕</button>
    </span>`).join('')

  container.querySelectorAll('[data-tag]').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentTags = removeTag(currentTags, btn.dataset.tag)
      renderTagChips()
    })
  })
}

function renderTagSuggestions(suggestions, inputEl) {
  let dropdown = inputEl.parentElement?.querySelector('.autocomplete-dropdown')
  if (suggestions.length === 0) {
    dropdown?.remove()
    return
  }
  if (!dropdown) {
    dropdown = document.createElement('div')
    dropdown.className = 'autocomplete-dropdown'
    inputEl.parentElement?.appendChild(dropdown)
  }
  dropdown.innerHTML = suggestions.map(
    (s) => `<div class="autocomplete-item" data-value="${s}">${s}</div>`
  ).join('')
  dropdown.querySelectorAll('.autocomplete-item').forEach((item) => {
    item.addEventListener('click', () => {
      addTagToUI(item.dataset.value)
      inputEl.value = ''
      dropdown.remove()
    })
  })
  // 외부 클릭 시 닫기
  const close = (e) => { if (!dropdown.contains(e.target)) { dropdown.remove(); document.removeEventListener('click', close) } }
  setTimeout(() => document.addEventListener('click', close), 0)
}

async function renderCategoryOptions() {
  const select = $('#category-select')
  if (!select) return
  const categories = await getCategories()
  select.innerHTML = `<option value="">카테고리 선택 (필수)</option>` +
    categories.map((c) => `<option value="${c.id}">${c.name}</option>`).join('')
}

function updateSubmitButton() {
  const btn = $('#modal-upload-submit')
  if (!btn) return
  const categoryId = $('#category-select')?.value
  btn.disabled = !currentFile || !categoryId
}

async function handleSubmit() {
  const jsonInput   = $('#json-input')?.value?.trim() || ''
  const textInput   = $('#text-input')?.value?.trim() || ''
  const categoryId  = Number($('#category-select')?.value)
  const title       = $('#title-input')?.value?.trim()
  const manualKw    = $('#manual-keywords')?.value?.trim() || ''

  if (!currentFile) { showToast('이미지 파일을 선택해주세요.', 'error'); return }
  if (!categoryId)  { showToast('카테고리를 선택해주세요.', 'error'); return }
  if (!jsonInput && !textInput) { 
    showToast('일반 프롬프트 또는 JSON 프롬프트 중 하나는 입력해야 합니다.', 'error'); 
    return 
  }

  let finalJsonRaw = jsonInput
  if (jsonInput) {
    const parsedCheck = parsePromptJson(jsonInput)
    if (parsedCheck.autoConverted) {
      showToast('JSON 프롬프트 영역은 반드시 JSON 규칙을 따라야 합니다.', 'error');
      return;
    }
    if (textInput) {
      try {
        const obj = JSON.parse(jsonInput)
        obj.prompt = obj.prompt ? obj.prompt + '\n' + textInput : textInput
        finalJsonRaw = JSON.stringify(obj)
      } catch(e) {
        // Ignored
      }
    }
  } else {
    finalJsonRaw = JSON.stringify({ prompt: textInput })
  }

  const submitBtn = $('#modal-upload-submit')
  if (submitBtn) submitBtn.disabled = true

  const inputData = {
    imageFile: currentFile,
    jsonRawText: finalJsonRaw,
    categoryId,
    subcategoryId: Number($('#subcategory-select')?.value) || 0,
    title,
    tags: currentTags,
    selectedKeywords: checkboxList.filter((i) => i.checked).map((i) => i.token),
    manualKeywords: manualKw,
    oldThumbnail,
  }

  const result = editingPromptId 
    ? await updateFullPrompt(editingPromptId, inputData)
    : await uploadPrompt(inputData)

  if (submitBtn) submitBtn.disabled = false

  if (result.ok) {
    showToast(editingPromptId ? '수정 완료!' : '업로드 완료!', 'success')
    closeModal()
    onSuccess?.()
  } else {
    showToast(result.error, 'error')
  }
}

function debounce(fn, ms) {
  let timer
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), ms) }
}
