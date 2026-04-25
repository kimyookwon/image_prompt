# 07-coding-convention.md: 코딩 컨벤션 및 개발 지침

## 개요

Prompt Vault는 순수 HTML5 + CSS3 + Vanilla JavaScript ES6+로 구현되며, 코딩 컨벤션을 명확히 정의하여 일관성 있는 코드베이스를 유지합니다.

---

## 1. 파일 및 폴더 구조

### 1.1 디렉토리 레이아웃

```
image_prompt/
├── index.html                          # 진입점
├── css/
│   ├── reset.css                       # 브라우저 기본 스타일 초기화
│   ├── theme.css                       # CSS 변수 (라이트/다크 테마)
│   ├── layout.css                      # 그리드, 플렉스 레이아웃
│   ├── components.css                  # 카드, 버튼, 칩 등 재사용 컴포넌트
│   └── responsive.css                  # 미디어 쿼리
├── js/
│   ├── main.js                         # 애플리케이션 엔트리포인트
│   ├── db/
│   │   ├── schema.js                   # IndexedDB 스키마 & 초기화
│   │   └── repository.js               # IndexedDB 접근 계층
│   ├── features/
│   │   ├── upload.js                   # F1: 업로드 기능
│   │   ├── category.js                 # F2: 카테고리 관리
│   │   ├── tag.js                      # F2: 태그 관리
│   │   ├── keywords.js                 # F3: 키워드 추출 및 복사
│   │   ├── search.js                   # F4: 검색 및 필터링
│   │   ├── import-export.js            # F5: Import/Export
│   │   └── similarity.js               # F6: 유사 이미지 추천
│   ├── ui/
│   │   ├── header.js                   # 헤더 컴포넌트
│   │   ├── sidebar.js                  # 사이드바 (카테고리/태그)
│   │   ├── gallery.js                  # 이미지 그리드
│   │   ├── upload-modal.js             # 업로드 모달
│   │   ├── detail-modal.js             # 상세 모달
│   │   ├── settings-page.js            # 설정 페이지
│   │   ├── toast.js                    # 토스트 알림
│   │   └── theme.js                    # 테마 토글
│   └── utils/
│       ├── parse.js                    # JSON 파싱
│       ├── tokenize.js                 # 키워드 토큰화
│       ├── clipboard.js                # 클립보드 복사
│       ├── image.js                    # 이미지 처리 (리사이즈 등)
│       ├── dom.js                      # DOM 헬퍼 함수
│       └── validation.js               # 폼 검증
├── docs/
│   └── planning/
│       ├── 01-prd.md
│       ├── 02-user-stories.md
│       ├── 03-features.md
│       ├── 04-tech-stack.md
│       ├── 05-design-direction.md
│       ├── 06-screens.md
│       └── 07-coding-convention.md
└── tests/                              # (추후 추가)
    └── features/
        ├── upload.test.js
        ├── tokenize.test.js
        └── similarity.test.js
```

### 1.2 파일명 규칙

**규칙**: `kebab-case.js` (또는 `.css`)

```javascript
// ✓ 올바른 예
js/features/upload.js
js/utils/image-processor.js
js/ui/detail-modal.js

// ✗ 잘못된 예
js/features/Upload.js        // PascalCase 사용 금지
js/utils/imageProcessor.js   // camelCase 사용 금지
js/ui/DetailModal.js         // PascalCase 사용 금지
```

---

## 2. JavaScript 코딩 스타일

### 2.1 모듈 시스템 (ES6 Modules)

#### 파일 구조: 함수 기반 (클래스 없음)

```javascript
// js/features/upload.js

// 1. 임포트 (파일 상단)
import { savePrompt } from '../db/repository.js'
import { parseJSON } from '../utils/parse.js'
import { resizeImage } from '../utils/image.js'
import { showToast } from '../ui/toast.js'

// 2. 상수 정의 (프라이빗)
const MAX_FILE_SIZE = 50 * 1024 * 1024  // 50MB
const SUPPORTED_FORMATS = ['image/jpeg', 'image/png', 'image/webp']

// 3. 프라이빗 함수 (파일 내부용)
function validateImageFile(file) {
  if (file.size > MAX_FILE_SIZE) {
    throw new Error(`파일 크기 초과 (최대 ${MAX_FILE_SIZE / 1024 / 1024}MB)`)
  }
  if (!SUPPORTED_FORMATS.includes(file.type)) {
    throw new Error('지원되지 않는 파일 형식입니다')
  }
}

function createThumbnail(imageBlob) {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas')
    canvas.width = 300
    canvas.height = 300
    const ctx = canvas.getContext('2d')
    
    const img = new Image()
    img.onload = () => {
      ctx.drawImage(img, 0, 0, 300, 300)
      canvas.toBlob(resolve, imageBlob.type, 0.8)
    }
    img.onerror = () => reject(new Error('썸네일 생성 실패'))
    img.src = URL.createObjectURL(imageBlob)
  })
}

// 4. 공개 함수 (export)
export async function handleImageUpload(file) {
  try {
    // 입력 검증
    validateImageFile(file)
    
    // 썸네일 생성
    const thumbnail = await createThumbnail(file)
    
    // 반환
    return {
      blob: file,
      thumbnail,
      mimeType: file.type
    }
  } catch (error) {
    showToast(`업로드 오류: ${error.message}`, 'error')
    throw error
  }
}

export async function saveUploadedImage(imageData, metadata) {
  try {
    const result = await savePrompt({
      imageBlob: imageData.blob,
      imageThumbnail: imageData.thumbnail,
      mimeType: imageData.mimeType,
      ...metadata
    })
    
    showToast('이미지가 저장되었습니다', 'success')
    return result
  } catch (error) {
    showToast(`저장 오류: ${error.message}`, 'error')
    throw error
  }
}
```

#### 임포트/익스포트 규칙

```javascript
// ✓ 올바른 예
import { getPromptById } from '../db/repository.js'
import { showToast } from '../ui/toast.js'

export async function fetchPrompt(id) {
  return await getPromptById(id)
}

export function renderPromptCard(prompt) {
  // ...
}

// ✗ 잘못된 예
import * as db from '../db/repository.js'  // 와일드카드 임포트 금지
import './styles.js'                        // 사이드 이펙트 임포트 (top-level)

export default { /* ... */ }               // default export 금지
```

### 2.2 함수 네이밍 규칙

**규칙**: `camelCase`, 동사로 시작

```javascript
// ✓ 올바른 예 (동사 + 명사)
getPromptById(id)              // GET
fetchPrompts(filter)           // 데이터 페칭
savePrompt(data)               // 저장
deletePrompt(id)               // 삭제
updatePrompt(id, data)         // 업데이트
renderCard(prompt)             // 렌더링
parseJSON(text)                // 파싱
tokenizeKeywords(text)         // 처리
validateEmail(email)           // 검증
calculateSimilarity(a, b)      // 계산
initializeDatabase()           // 초기화
applyFilters(query)            // 필터 적용

// ✗ 잘못된 예
promptById(id)                 // 동사 없음
GetPromptById(id)              // PascalCase
get_prompt_by_id(id)           // snake_case
cardRender(prompt)             // 순서 잘못됨
```

### 2.3 변수 네이밍

**규칙**: `camelCase`, 명확한 의미

```javascript
// ✓ 올바른 예
const userId = 1
const isLoading = false
const currentPage = 1
const errorMessage = 'File size exceeded'
let selectedTags = []

// ✗ 잘못된 예
const user_id = 1              // snake_case
const IsLoading = false        // PascalCase
const current_page = 1         // snake_case
const err = 'Error'            // 축약형 (명확하지 않음)
let tags = []                  // 단순 명사 (타입 모호함)
```

### 2.4 상수 정의

**규칙**: `UPPER_SNAKE_CASE`, 파일 상단

```javascript
// ✓ 올바른 예
const MAX_FILE_SIZE = 50 * 1024 * 1024
const SUPPORTED_FORMATS = ['image/jpeg', 'image/png']
const DEFAULT_CATEGORY_ID = 1
const ITEMS_PER_PAGE = 12

// ✓ 조건부 상수 (조건에 따라 변함)
let currentTheme = localStorage.getItem('theme') || 'light'

// ✗ 잘못된 예
const maxFileSize = 50 * 1024 * 1024  // 상수는 UPPER_SNAKE_CASE
let MAX_ITEMS = 10                     // let은 상수가 아님
```

### 2.5 들여쓰기 및 포맷팅

**규칙**: 2칸 스페이스 (탭 금지)

```javascript
// ✓ 올바른 예 (2칸 들여쓰기)
function renderGallery(prompts) {
  const gallery = document.querySelector('.gallery')
  
  prompts.forEach((prompt) => {
    const card = document.createElement('div')
    card.className = 'card'
    card.innerHTML = `
      <img src="${prompt.thumbnail}" />
      <h3>${prompt.title}</h3>
      <p>${prompt.description}</p>
    `
    gallery.appendChild(card)
  })
}

// ✗ 잘못된 예 (탭 또는 4칸)
function renderGallery(prompts) {
	const gallery = document.querySelector('.gallery')
	// ...
}
```

### 2.6 주석 작성

**규칙**: 한국어, WHY와 복잡한 비즈니스 로직만 작성

```javascript
// ✓ 올바른 예 (WHY만)
// 이미지 크기를 미리 300x300으로 제한하여 그리드 렌더링 성능 향상
const THUMBNAIL_WIDTH = 300

// ✓ 복잡한 로직 설명
// Jaccard 유사도: |A ∩ B| / |A ∪ B|
// 키워드 집합이 얼마나 겹치는지로 이미지 유사도 계산
function calculateJaccardSimilarity(keywordsA, keywordsB) {
  const intersection = keywordsA.filter(k => keywordsB.includes(k)).length
  const union = new Set([...keywordsA, ...keywordsB]).size
  return intersection / union
}

// ✗ 잘못된 예 (obvious 주석)
// userId를 1로 설정
const userId = 1

// 배열 순회
for (let i = 0; i < items.length; i++) {
  // ...
}
```

### 2.7 JSDoc 문서화

**규칙**: 공개 함수(export)에는 JSDoc 작성

```javascript
/**
 * 프롬프트 ID로 데이터베이스에서 조회합니다.
 * @param {number} id - 프롬프트 ID
 * @returns {Promise<Object>} 프롬프트 객체
 * @throws {Error} ID가 없거나 조회 실패 시
 */
export async function getPromptById(id) {
  if (!id) throw new Error('ID가 필요합니다')
  // ...
}

/**
 * 주어진 배열에서 체크박스로 선택된 항목만 필터링합니다.
 * @param {Array<Object>} items - 항목 배열
 * @param {string} checkboxSelector - 체크박스 선택자
 * @returns {Array<Object>} 선택된 항목만 반환
 */
export function getCheckedItems(items, checkboxSelector) {
  return Array.from(document.querySelectorAll(checkboxSelector))
    .filter(el => el.checked)
    .map(el => items.find(item => item.id === parseInt(el.value)))
}

/**
 * JSON 문자열을 파싱합니다.
 * @param {string} jsonString - JSON 문자열
 * @returns {{success: boolean, data?: Object, error?: string}}
 */
export function parseJSON(jsonString) {
  try {
    return {
      success: true,
      data: JSON.parse(jsonString)
    }
  } catch (error) {
    return {
      success: false,
      error: error.message
    }
  }
}
```

---

## 3. CSS 코딩 스타일

### 3.1 선택자 규칙

**규칙**: BEM(Block Element Modifier) 또는 semantic 클래스

```css
/* ✓ 올바른 예: BEM */
.card {
  background: var(--bg-card);
}

.card__image {
  width: 100%;
  aspect-ratio: 1;
}

.card__title {
  font-weight: 600;
  margin-top: 12px;
}

.card--active {
  border: 2px solid var(--accent-primary);
}

/* ✓ 올바른 예: Semantic */
.image-card {
  background: var(--bg-card);
}

.image-card-image {
  width: 100%;
}

/* ✗ 잘못된 예 */
.card1 { }      // 번호 사용
.Card { }       // PascalCase
.card_image { } // snake_case
.card .img { }  // 깊은 선택자 (BEM 위반)
```

### 3.2 CSS 변수 사용

```css
/* ✓ 올바른 예 */
.button {
  background: var(--accent-primary);
  color: var(--text-inverted);
  border-radius: 6px;
  font-size: var(--font-sm);
}

/* ✗ 잘못된 예 */
.button {
  background: #3B82F6;        /* 하드코딩 */
  color: white;               /* 하드코딩 */
}
```

### 3.3 속성 순서

```css
.card {
  /* 1. 박스 모델 */
  display: flex;
  width: 100%;
  padding: 16px;
  border: 1px solid var(--border-primary);
  
  /* 2. 레이아웃 */
  flex-direction: column;
  align-items: center;
  
  /* 3. 시각적 스타일 */
  background: var(--bg-card);
  color: var(--text-primary);
  border-radius: 8px;
  box-shadow: var(--shadow-md);
  
  /* 4. 텍스트 */
  font-size: var(--font-base);
  line-height: var(--leading-normal);
  
  /* 5. 상호작용 */
  cursor: pointer;
  transition: all 0.2s ease;
}

.card:hover {
  box-shadow: var(--shadow-lg);
}
```

### 3.4 반응형 디자인

```css
/* 모바일 우선 (기본) */
.card {
  grid-column: 1;
}

/* 태블릿 */
@media (min-width: 768px) {
  .card {
    grid-column: span 2;
  }
}

/* 데스크톱 */
@media (min-width: 1024px) {
  .card {
    grid-column: span 3;
  }
}
```

---

## 4. IndexedDB 사용 규칙

### 4.1 Repository 패턴 (필수)

**규칙**: 직접 IndexedDB 호출 금지, `repository.js` 통해서만 접근

```javascript
// ✓ 올바른 예: repository.js
import { openDatabase } from './schema.js'

export async function getPromptById(id) {
  const db = await openDatabase()
  const transaction = db.transaction(['prompts'], 'readonly')
  const store = transaction.objectStore('prompts')
  return new Promise((resolve, reject) => {
    const request = store.get(id)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function savePrompt(data) {
  const db = await openDatabase()
  const transaction = db.transaction(['prompts'], 'readwrite')
  const store = transaction.objectStore('prompts')
  return new Promise((resolve, reject) => {
    const request = store.put({
      ...data,
      createdAt: data.createdAt || Date.now(),
      updatedAt: Date.now()
    })
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

// ✓ 올바른 예: feature에서 사용
import { getPromptById, savePrompt } from '../db/repository.js'

export async function updatePromptKeywords(id, keywords) {
  const prompt = await getPromptById(id)  // repository 거침
  prompt.keywords = keywords
  return await savePrompt(prompt)          // repository 거침
}

// ✗ 잘못된 예: 직접 IndexedDB 호출
export function getPromptDirect(id) {
  const request = indexedDB.open('prompt-vault')
  request.onsuccess = () => {
    const db = request.result
    const store = db.transaction(['prompts']).objectStore('prompts')
    // ...
  }
}
```

### 4.2 비동기 처리 (async/await)

```javascript
// ✓ 올바른 예
export async function batchSavePrompts(prompts) {
  try {
    const results = []
    for (const prompt of prompts) {
      const result = await savePrompt(prompt)
      results.push(result)
    }
    return results
  } catch (error) {
    console.error('배치 저장 오류:', error)
    throw error
  }
}

// ✗ 잘못된 예 (에러 처리 없음)
export function batchSavePrompts(prompts) {
  return Promise.all(prompts.map(p => savePrompt(p)))
}
```

---

## 5. 에러 처리

### 5.1 try-catch 필수

**규칙**: 모든 async 함수에 try-catch 작성

```javascript
// ✓ 올바른 예
export async function uploadAndSave(file, metadata) {
  try {
    // 1. 검증
    validateImageFile(file)
    
    // 2. 처리
    const thumbnail = await createThumbnail(file)
    
    // 3. 저장
    const id = await savePrompt({
      imageBlob: file,
      imageThumbnail: thumbnail,
      ...metadata
    })
    
    // 4. 성공 피드백
    showToast('이미지가 저장되었습니다', 'success')
    return id
    
  } catch (error) {
    // 5. 에러 처리 (사용자에게 표시)
    const message = error.message || '업로드에 실패했습니다'
    showToast(message, 'error')
    
    // 6. 로깅 (개발자용)
    console.error('Upload error:', error)
    
    // 7. 재전파 (필요시)
    throw error
  }
}

// ✗ 잘못된 예 (에러 처리 없음)
export async function uploadAndSave(file, metadata) {
  const thumbnail = await createThumbnail(file)
  return await savePrompt({...})
}
```

### 5.2 사용자 메시지

```javascript
// ✓ 올바른 예 (명확한 메시지)
try {
  // ...
} catch (error) {
  if (error.message.includes('파일 크기')) {
    showToast('파일이 너무 큽니다 (최대 50MB)', 'error')
  } else if (error.message.includes('JSON')) {
    showToast('JSON 형식이 올바르지 않습니다', 'error')
  } else {
    showToast('요청을 처리할 수 없습니다', 'error')
  }
}

// ✗ 잘못된 예 (기술적 메시지)
} catch (error) {
  showToast(error.message, 'error')  // "TypeError: Cannot read property 'get' of null"
}
```

---

## 6. 이벤트 처리

### 6.1 이벤트 델리게이션 우선

**규칙**: `addEventListener` + 이벤트 델리게이션, `querySelectorAll` + `forEach` 지양

```javascript
// ✓ 올바른 예: 이벤트 델리게이션
export function initGallery() {
  const gallery = document.querySelector('.gallery')
  
  gallery.addEventListener('click', (event) => {
    const card = event.target.closest('.card')
    if (card) {
      const imageId = parseInt(card.dataset.id)
      openDetailModal(imageId)
    }
  })
}

// ✗ 좋지 않은 예: querySelectorAll + forEach
export function initGallery() {
  document.querySelectorAll('.card').forEach((card) => {
    card.addEventListener('click', () => {
      const imageId = parseInt(card.dataset.id)
      openDetailModal(imageId)
    })
  })
  // 문제: 동적으로 추가된 카드에는 리스너가 없음
}
```

### 6.2 이벤트 리스너 정리

```javascript
// ✓ 올바른 예 (cleanup)
export function initDetailModal(imageId) {
  const modal = document.querySelector('.detail-modal')
  
  const handleKeydown = (event) => {
    if (event.key === 'Escape') closeModal()
    if (event.key === 'ArrowRight') nextImage()
  }
  
  modal.addEventListener('keydown', handleKeydown)
  
  // 모달 닫을 때 리스너 제거
  return function cleanup() {
    modal.removeEventListener('keydown', handleKeydown)
  }
}

// 사용
const cleanup = initDetailModal(1)
closeModal() // 또는 다른 작업
cleanup()    // 리스너 제거
```

---

## 7. 프롬프트 키워드 토큰화 규칙

### 7.1 기본 토큰화

```javascript
/**
 * 프롬프트 텍스트를 키워드로 토큰화합니다.
 * 구분자: 쉼표(,), 세미콜론(;), 개행(\n)
 * @param {string} prompt - 프롬프트 텍스트
 * @returns {Array<string>} 키워드 배열
 */
export function tokenizePrompt(prompt) {
  return prompt
    .split(/[,;\\n]+/)  // 쉼표, 세미콜론, 개행으로 분리
    .map(token => token.trim())  // 앞뒤 공백 제거
    .filter(token => token.length > 0)  // 빈 토큰 제거
}

// 예시
tokenizePrompt('oil painting style, renaissance, soft lighting')
// => ['oil painting style', 'renaissance', 'soft lighting']

tokenizePrompt('8k; detailed; masterpiece\nhigh quality')
// => ['8k', 'detailed', 'masterpiece', 'high quality']
```

### 7.2 가중치 표기 처리

```javascript
/**
 * 프롬프트에서 가중치 표기를 포함한 키워드를 토큰화합니다.
 * 가중치 형식: keyword (weight:1.2)
 * @param {string} prompt - 프롬프트 텍스트
 * @returns {Array<{keyword: string, weight?: number}>} 키워드 객체 배열
 */
export function tokenizePromptWithWeight(prompt) {
  const tokens = prompt.split(/[,;\\n]+/)
  
  return tokens
    .map(token => {
      const trimmed = token.trim()
      if (!trimmed) return null
      
      // 가중치 패턴: (weight:1.2)
      const match = trimmed.match(/^(.+?)\\s*\\(weight:([0-9.]+)\\)$/)
      
      if (match) {
        return {
          keyword: match[1].trim(),
          weight: parseFloat(match[2])
        }
      } else {
        return {
          keyword: trimmed
        }
      }
    })
    .filter(item => item !== null)
}

// 예시
tokenizePromptWithWeight('oil painting (weight:1.2), 8k, detailed (weight:0.8)')
// => [
//   { keyword: 'oil painting', weight: 1.2 },
//   { keyword: '8k' },
//   { keyword: 'detailed', weight: 0.8 }
// ]
```

### 7.3 저장 및 사용

```javascript
// 저장: 가중치 정보 포함해서 원본 유지
// (나중에 프롬프트 재구성할 때 정확도 높임)
export async function saveKeywords(promptId, keywordTokens) {
  const keywords = keywordTokens.map(t => t.keyword)  // 키워드만 배열
  
  return await updatePrompt(promptId, {
    keywords,
    keywordTokens  // 전체 정보도 저장 (참고용)
  })
}

// 복사: 기본적으로 키워드만 사용
export function getKeywordsForCopy(keywordTokens) {
  return keywordTokens
    .map(t => t.weight ? `${t.keyword} (weight:${t.weight})` : t.keyword)
    .join(', ')
}
```

---

## 8. 코드 리뷰 체크리스트

### 기본 항목

- [ ] 파일명이 kebab-case인가?
- [ ] 함수명이 동사로 시작하고 camelCase인가?
- [ ] 상수가 UPPER_SNAKE_CASE인가?
- [ ] JSDoc이 export 함수에 작성되어 있는가?
- [ ] 들여쓰기가 2칸 스페이스인가?

### 에러 처리

- [ ] 모든 async 함수에 try-catch가 있는가?
- [ ] 에러 메시지가 사용자 친화적인가?
- [ ] IndexedDB 트랜잭션에서 에러 처리가 있는가?

### 성능

- [ ] 이벤트 리스너가 정리되는가?
- [ ] 불필요한 DOM 쿼리가 없는가?
- [ ] 큰 배열 순회는 최소화되는가?

### 접근성

- [ ] aria-label이 있는가? (아이콘 버튼)
- [ ] 포커스 상태가 명확한가?
- [ ] 색상 대비가 4.5:1 이상인가?

---

## 9. 빌드 및 배포 체크리스트

### 배포 전 확인 사항

- [ ] CSS 압축 (선택사항, 성능 미세 최적화)
- [ ] JS 축약화 (선택사항)
- [ ] 콘솔 로그 제거 (console.log 검색)
- [ ] 개발 환경 변수 제거
- [ ] 캐싱 헤더 설정 (GitHub Pages는 자동)

### 배포 명령어

```bash
# GitHub Pages에 배포
git add .
git commit -m "배포: [변경사항 요약]"
git push origin main
# https://username.github.io/prompt-vault
```

---

## 10. 문서 관리

| 항목 | 값 |
|------|-----|
| **작성자** | Documentation Specialist |
| **작성일** | 2026-04-24 |
| **버전** | 1.0 |
| **적용 대상** | Phase 1~4 개발 |
| **상태** | 승인됨 |

---

## 참고 자료

- [MDN: JavaScript Style Guide](https://developer.mozilla.org/en-US/docs/MDN/Writing_guidelines/Writing_style_guide/Code_style_guide/JavaScript)
- [Google JavaScript Style Guide](https://google.github.io/styleguide/javascriptguide.html)
- [BEM Naming Convention](https://getbem.com/naming/)
- [Vanilla JS Tips](https://johnresig.com/blog/secrets-of-javascript-libraries/)

