# 06-screens.md: 화면 명세 및 와이어프레임

## 개요

Prompt Vault의 4개 핵심 화면을 상세히 명세합니다. 각 화면마다 와이어프레임, 컴포넌트 트리, 상태(state), 이벤트 핸들러를 기술합니다.

---

## Screen 1: 메인 대시보드

### 1.1 와이어프레임

```
┌──────────────────────────────────────────────────────┐
│ Header                                               │
│ [Logo] Prompt Vault   [검색]   [⚙️설정] [🌙테마]    │
├─────────────┬─────────────────────────────────────────┤
│             │ 우측 메인 영역                         │
│ Sidebar     │                                        │
│ (240px)     │ 필터 결과: "실사 + style (12개)"      │
│             │                                        │
│ [📁 카테고  │ [이름순↓] [최신순]                    │
│  리]        │                                        │
│             │ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐      │
│ ☑ 실사(24) │ │img  │ │img  │ │img  │ │img  │      │
│ ☐ 3D(18)  │ │_001 │ │_002 │ │_003 │ │_004 │      │
│ ☐ 인테(12)│ └─────┘ └─────┘ └─────┘ └─────┘      │
│ ☐ UI(8)   │                                        │
│             │ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐      │
│ [#태그]     │ │img  │ │img  │ │img  │         │      │
│             │ │_005 │ │_006 │ │_007 │         │      │
│ style(18)   │ └─────┘ └─────┘ └─────┘         │      │
│ portrait    │                                        │
│ (15)        │ [이전] [다음]                         │
│ 8k(12)      │                                        │
│ detailed    │                                        │
│ (10)        │                                        │
│ ...         │                                        │
└─────────────┴─────────────────────────────────────────┘
```

### 1.2 컴포넌트 트리

```
DashboardPage
├── Header
│   ├── Logo
│   ├── SearchBar
│   │   ├── Input
│   │   └── SearchButton
│   └── Topbar
│       ├── ResultCount
│       ├── SortDropdown
│       ├── SettingsButton
│       └── ThemeToggle
├── Container
│   ├── Sidebar
│   │   ├── CategorySection
│   │   │   ├── CategoryHeader
│   │   │   └── CategoryList
│   │   │       ├── CategoryItem (x4)
│   │   │       └── Count
│   │   └── TagSection
│   │       ├── TagHeader
│   │       └── TagCloud
│   │           └── TagChip (x20)
│   └── MainContent
│       ├── FilterBar
│       │   ├── ActiveFilters
│       │   └── ClearFilters
│       └── ImageGrid
│           └── ImageCard (x N)
│               ├── Thumbnail
│               ├── Title
│               ├── HoverActions
│               │   ├── PreviewButton
│               │   ├── EditButton
│               │   └── DeleteButton
│               └── Metadata
│                   ├── Category
│                   └── Tags
└── Toast (조건부)
```

### 1.3 상태 (State)

```javascript
// 필터 상태
const state = {
  // 필터
  filters: {
    categoryId: null,        // null = 전체, 1~4 = 특정 카테고리
    tags: [],                // 선택된 태그 배열
    searchQuery: ''          // 검색어
  },
  
  // 정렬
  sort: {
    field: 'createdAt',      // createdAt, title, similarity
    order: 'desc'            // asc, desc
  },
  
  // 페이지네이션
  pagination: {
    currentPage: 1,
    pageSize: 12,            // 그리드에 표시할 항목 수
    totalCount: 0,
    totalPages: 0
  },
  
  // 데이터
  images: [],                // 필터링된 이미지 배열
  categories: [],            // 모든 카테고리
  tags: [],                  // 상위 20개 태그 (빈도 기준)
  
  // UI 상태
  ui: {
    sidebarOpen: true,       // 모바일에서 사이드바 열림 여부
    loading: false,
    error: null
  }
}
```

### 1.4 이벤트 핸들러

| 이벤트 | 트리거 | 동작 |
|--------|--------|------|
| **카테고리 클릭** | 사이드바 카테고리 항목 | `filterByCategory(id)` → 재필터링 |
| **태그 클릭** | 태그 클라우드 항목 | `toggleTag(tagName)` → 다중선택 |
| **검색** | 검색 입력 + 엔터 | `applySearchFilter(query)` → 재필터링 |
| **정렬 변경** | 정렬 드롭다운 | `setSortBy(field, order)` → 재정렬 |
| **카드 클릭** | 이미지 카드 | `openDetailModal(imageId)` |
| **편집 버튼** | 카드 호버 → 편집 | `openEditModal(imageId)` |
| **삭제 버튼** | 카드 호버 → 삭제 | `confirmDeleteImage(imageId)` |
| **설정 버튼** | 상단바 | `openSettingsPage()` |
| **테마 토글** | 상단바 | `toggleTheme()` |
| **필터 초기화** | "필터 초기화" 버튼 | `clearFilters()` |

### 1.5 로딩 & 에러 상태

**로딩 중**:
```html
<div class="loading">
  <div class="spinner"></div>
  <p>이미지 로딩 중...</p>
</div>
```

**에러 상태**:
```html
<div class="error">
  <p>⚠️ 이미지를 불러올 수 없습니다</p>
  <button onclick="retryLoad()">다시 시도</button>
</div>
```

**결과 없음**:
```html
<div class="empty-state">
  <p>📭 검색 결과가 없습니다</p>
  <p>다른 카테고리나 태그를 시도해보세요</p>
</div>
```

---

## Screen 2: 업로드 모달

### 2.1 와이어프레임

```
┌─────────────────────────────────────────┐
│ 새 이미지 업로드                    [✕] │
├─────────────────────────────────────────┤
│                                         │
│ 1단계: 이미지 선택                      │
│ ┌───────────────────────────────────┐  │
│ │                                   │  │
│ │   📁 여기에 이미지를 끌어다 놓거나│  │
│ │         [파일 선택] 클릭         │  │
│ │                                   │  │
│ │   지원: JPG, PNG, WebP (최대 50MB)│  │
│ │                                   │  │
│ └───────────────────────────────────┘  │
│                                         │
│ ──────────────────────────────────────  │
│ 2단계: 프롬프트 정보                     │
│                                         │
│ JSON 프롬프트 입력:                     │
│ ┌───────────────────────────────────┐  │
│ │{                                  │  │
│ │  "prompt": "oil painting...",      │  │
│ │  "negative_prompt": "...",         │  │
│ │  "seed": 123456                    │  │
│ │}                                  │  │
│ └───────────────────────────────────┘  │
│                                         │
│ ──────────────────────────────────────  │
│ 3단계: 메타데이터 & 키워드                │
│                                         │
│ 제목: [img_001           ]              │
│ 카테고리*: [실사(Photorealistic) ▼]    │
│                                         │
│ 태그: [style] [portrait] [+ 태그 추가] │
│       [제안: portrait(15), 8k(12)]      │
│                                         │
│ ──────────────────────────────────────  │
│ 핵심 키워드 선택:                        │
│                                         │
│ ☑ oil painting style                    │
│ ☐ renaissance                           │
│ ☑ soft lighting                         │
│ ☑ 8k                                    │
│ ☐ highly detailed                       │
│                                         │
│ 또는 직접 입력:                         │
│ [masterpiece, award winning, hd]       │
│                                         │
├─────────────────────────────────────────┤
│ [취소]                      [업로드] ✓  │
└─────────────────────────────────────────┘
```

### 2.2 컴포넌트 트리

```
UploadModal
├── ModalHeader
│   ├── Title
│   └── CloseButton
├── ModalBody
│   ├── Step 1: ImageDropZone
│   │   ├── DropArea
│   │   ├── FileInput
│   │   ├── ImagePreview (조건부)
│   │   └── ErrorMessage (조건부)
│   │
│   ├── Step 2: JSONInput
│   │   ├── TextArea
│   │   ├── ParsePreview
│   │   │   ├── PromptField
│   │   │   ├── NegativePromptField
│   │   │   ├── SeedField
│   │   │   ├── ModelField
│   │   │   ├── SamplerField
│   │   │   ├── StepsField
│   │   │   ├── CfgScaleField
│   │   │   ├── SizeField
│   │   │   └── LoraField
│   │   └── ErrorMessage (조건부)
│   │
│   └── Step 3: MetadataInput
│       ├── TitleInput
│       ├── CategorySelect
│       ├── TagInput
│       │   ├── TagSuggestion
│       │   └── TagChips
│       │
│       └── KeywordSection
│           ├── KeywordCheckbox (x N)
│           ├── KeywordSeparator
│           └── KeywordManualInput
│
├── ModalFooter
│   ├── CancelButton
│   └── UploadButton
│
└── Toast (진행률, 성공/실패)
```

### 2.3 상태 (State)

```javascript
const uploadState = {
  // Step 1: 이미지
  image: {
    file: null,              // File 객체
    blob: null,              // 준비된 Blob
    thumbnail: null,         // 300x300 썸네일 Blob
    preview: null,           // 미리보기 URL
    mimeType: '',
    error: null
  },
  
  // Step 2: 프롬프트
  prompt: {
    raw: '',                 // JSON 원본 텍스트
    parsed: {
      prompt: '',
      negative_prompt: '',
      seed: null,
      model: '',
      sampler: '',
      steps: null,
      cfg_scale: null,
      size: '',
      lora: []
    },
    error: null
  },
  
  // Step 3: 메타데이터
  metadata: {
    title: '',
    categoryId: null,        // 필수
    tags: [],
    keywords: []             // 선택한 키워드
  },
  
  // UI 상태
  ui: {
    currentStep: 1,          // 1, 2, 3
    loading: false,
    error: null,
    progress: 0              // 0~100
  }
}
```

### 2.4 이벤트 핸들러

| 이벤트 | 트리거 | 동작 |
|--------|--------|------|
| **이미지 드롭** | dropzone에 파일 드롭 | `handleImageDrop(files)` → 검증 + 미리보기 |
| **파일 선택** | 파일 입력 | `handleFileSelect(file)` → 검증 + 미리보기 |
| **JSON 입력** | 텍스트에어리어 | `handleJSONInput(text)` → 실시간 파싱 + 프리뷰 |
| **카테고리 선택** | 드롭다운 | `setCategory(id)` |
| **태그 입력** | 입력 필드 | `suggestTags(input)` + `addTag(tag)` |
| **키워드 체크** | 체크박스 | `toggleKeyword(keyword)` |
| **업로드 클릭** | "업로드" 버튼 | `submitUpload()` → IndexedDB 저장 |
| **취소 클릭** | "취소" 버튼 | `closeModal()` → 상태 초기화 |

### 2.5 유효성 검증

```javascript
// 필수 필드 검증
const validate = () => {
  const errors = []
  
  if (!uploadState.image.blob) {
    errors.push('이미지를 선택하세요')
  }
  
  if (!uploadState.metadata.categoryId) {
    errors.push('카테고리를 선택하세요')
  }
  
  if (!uploadState.prompt.parsed.prompt) {
    errors.push('프롬프트가 필요합니다')
  }
  
  return errors.length === 0 ? true : errors
}
```

---

## Screen 3: 상세 모달

### 3.1 와이어프레임

```
┌─────────────────────────────────────────┐
│ img_001 (실사)                      [✕] │
├─────────────────────────────────────────┤
│                                         │
│ [◀ 이전] [다음 ▶]                      │
│                                         │
│ ┌──────────────────────────────────┐   │
│ │                                  │   │
│ │         [큰 이미지]              │   │
│ │        (600x600px)               │   │
│ │                                  │   │
│ │                                  │   │
│ │                                  │   │
│ └──────────────────────────────────┘   │
│                                         │
│ ──────────────────────────────────────  │
│ 프롬프트 정보                            │
│                                         │
│ 주 프롬프트:                            │
│ "oil painting style, renaissance..."    │
│                                         │
│ 부정 프롬프트:                          │
│ "blurry, low quality"                   │
│                                         │
│ 메타데이터:                             │
│ Seed: 123456 | Model: midjourney      │
│ Sampler: K_EULER | Steps: 50           │
│ CFG: 7.5 | Size: 1024x1024             │
│                                         │
│ ──────────────────────────────────────  │
│ 핵심 키워드                              │
│                                         │
│ [oil painting style] [8k] [detailed]    │
│                                         │
│ [핵심 키워드만 복사]  [전체 JSON 복사]  │
│                                         │
│ ──────────────────────────────────────  │
│ 태그                                    │
│ [style] [portrait] [8k]                 │
│                                         │
│ ──────────────────────────────────────  │
│ 비슷한 프롬프트 (같은 카테고리)         │
│                                         │
│ ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐    │
│ │img │ │img │ │img │ │img │ │img │    │
│ │_010│ │_022│ │_015│ │_008│ │_003│    │
│ │50% │ │50% │ │33% │ │25% │ │20% │    │
│ └────┘ └────┘ └────┘ └────┘ └────┘    │
│                                         │
├─────────────────────────────────────────┤
│ [편집]  [삭제]  [닫기]                  │
└─────────────────────────────────────────┘
```

### 3.2 컴포넌트 트리

```
DetailModal
├── ModalHeader
│   ├── Title
│   ├── PrevButton
│   ├── NextButton
│   └── CloseButton
│
├── ImageViewer
│   ├── Image
│   └── LoadingSpinner (조건부)
│
├── PromptSection
│   ├── PromptField
│   │   ├── Label
│   │   └── Text
│   ├── NegativePromptField
│   └── MetadataGrid
│       ├── MetadataItem (x6)
│       │   ├── Label
│       │   └── Value
│       └── LoraField (조건부)
│
├── KeywordSection
│   ├── Title
│   ├── KeywordChips
│   │   ├── Chip (x N)
│   │   │   └── Clickable
│   │   └── CopyButton
│   └── ActionButtons
│       ├── CopyKeywordsButton
│       └── CopyJSONButton
│
├── TagSection
│   ├── Title
│   └── TagChips
│       └── Chip (x N)
│
├── SimilarSection
│   ├── Title
│   ├── SimilarGrid
│   │   └── SimilarCard (x 3~5)
│   │       ├── Thumbnail
│   │       ├── Title
│   │       └── SimilarityScore
│   └── NoResultMessage (조건부)
│
├── ModalFooter
│   ├── EditButton
│   ├── DeleteButton
│   └── CloseButton
│
└── Toast (복사 성공/실패)
```

### 3.3 상태 (State)

```javascript
const detailState = {
  // 현재 이미지
  currentImage: {
    id: null,
    title: '',
    imageBlob: null,
    imageThumbnail: null,
    jsonRaw: '',
    parsed: {
      prompt: '',
      negative_prompt: '',
      seed: null,
      model: '',
      sampler: '',
      steps: null,
      cfg_scale: null,
      size: '',
      lora: []
    },
    categoryId: null,
    tags: [],
    keywords: [],
    createdAt: null,
    updatedAt: null
  },
  
  // 네비게이션
  navigation: {
    currentIndex: 0,         // 필터된 결과 내 인덱스
    totalCount: 0,           // 필터된 결과 총 개수
    filteredImages: []       // 필터된 이미지 배열
  },
  
  // 유사 이미지
  similar: {
    images: [],              // 유사 이미지 배열 (x 3~5)
    loading: false,
    error: null
  },
  
  // UI 상태
  ui: {
    editMode: false,
    loading: false,
    error: null
  }
}
```

### 3.4 이벤트 핸들러

| 이벤트 | 트리거 | 동작 |
|--------|--------|------|
| **이전 클릭** | "◀ 이전" 버튼 | `showPreviousImage()` → 네비게이션 |
| **다음 클릭** | "다음 ▶" 버튼 | `showNextImage()` → 네비게이션 |
| **키워드 복사** | "핵심 키워드만 복사" | `copyKeywords()` → clipboard |
| **JSON 복사** | "전체 JSON 복사" | `copyJSON()` → clipboard |
| **키워드 칩 클릭** | 키워드 항목 | `copySingleKeyword(keyword)` → clipboard |
| **유사 이미지 클릭** | 유사 카드 | `showDetailModal(imageId)` |
| **편집 클릭** | "편집" 버튼 | `enterEditMode()` |
| **삭제 클릭** | "삭제" 버튼 | `confirmDelete()` → 삭제 후 닫기 |
| **닫기 클릭** | "닫기" 버튼 또는 ESC | `closeModal()` |

### 3.5 키보드 네비게이션

```javascript
// ESC: 모달 닫기
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal()
})

// 화살표 좌/우: 이전/다음 이미지
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') showPreviousImage()
  if (e.key === 'ArrowRight') showNextImage()
})
```

---

## Screen 4: 설정 페이지

### 4.1 와이어프레임

```
┌──────────────────────────────────────────────┐
│ 설정                                    [←] │
├──────────────────────────────────────────────┤
│                                              │
│ 📋 일반 설정                                  │
│ ────────────────────────────────────────────  │
│                                              │
│ 테마: [☀️ 라이트]  [🌙 다크]               │
│       ◯ 시스템 설정 따르기                  │
│                                              │
│ 언어: [한국어 ▼]                            │
│                                              │
│ ────────────────────────────────────────────  │
│ 📁 카테고리 관리                             │
│                                              │
│ [+ 카테고리 추가]                           │
│                                              │
│ 실사(Photorealistic)  [편집]  [삭제]       │
│ 3D/렌더(3D Render)  [편집]  [삭제]        │
│ 인테리어(Interior)  [편집]  [삭제]        │
│ 웹 UI(Web UI)  [편집]  [삭제]             │
│                                              │
│ 💾 드래그로 순서 변경 가능                  │
│                                              │
│ ────────────────────────────────────────────  │
│ 🔄 데이터 관리                               │
│                                              │
│ 현재 저장된 이미지: 42개 (약 2.3GB)          │
│                                              │
│ [ Export 아카이브 ]                         │
│   ○ 메타데이터만                            │
│   ● 이미지 포함 (썸네일)                   │
│                                              │
│ [ Import 아카이브 ]                         │
│   ○ 덮어쓰기                                │
│   ● 스킵                                     │
│   [파일 선택]                               │
│                                              │
│ ────────────────────────────────────────────  │
│ ℹ️ 정보                                      │
│                                              │
│ Prompt Vault v1.0                           │
│ IndexedDB v1.0                              │
│ Last Updated: 2026-04-24 10:30 AM          │
│                                              │
│ [초기화 (모든 데이터 삭제)]                 │
│                                              │
└──────────────────────────────────────────────┘
```

### 4.2 컴포넌트 트리

```
SettingsPage
├── SettingsHeader
│   ├── Title
│   └── BackButton
│
├── SettingsContent
│   │
│   ├── GeneralSection
│   │   ├── SectionTitle
│   │   ├── ThemeSelector
│   │   │   ├── LightButton
│   │   │   ├── DarkButton
│   │   │   └── SystemButton
│   │   ├── LanguageSelector
│   │   └── Separator
│   │
│   ├── CategorySection
│   │   ├── SectionTitle
│   │   ├── AddCategoryButton
│   │   ├── CategoryDragList
│   │   │   ├── DraggableItem (x N)
│   │   │   │   ├── Name
│   │   │   │   ├── DragHandle
│   │   │   │   ├── EditButton
│   │   │   │   └── DeleteButton
│   │   │   └── DropZone
│   │   └── Separator
│   │
│   ├── DataManagementSection
│   │   ├── SectionTitle
│   │   │
│   │   ├── StorageInfo
│   │   │   ├── ItemCount
│   │   │   └── TotalSize
│   │   │
│   │   ├── ExportSection
│   │   │   ├── ExportTitle
│   │   │   ├── ExportOptions
│   │   │   │   ├── MetadataOnlyOption
│   │   │   │   └── IncludeImagesOption
│   │   │   └── ExportButton
│   │   │
│   │   ├── ImportSection
│   │   │   ├── ImportTitle
│   │   │   ├── ImportOptions
│   │   │   │   ├── OverwriteOption
│   │   │   │   └── SkipOption
│   │   │   ├── FileInput
│   │   │   └── ImportButton
│   │   │
│   │   ├── ProgressBar (조건부)
│   │   └── Separator
│   │
│   └── InfoSection
│       ├── SectionTitle
│       ├── VersionInfo
│       ├── LastUpdated
│       └── ResetButton
│
└── Toast (진행률, 완료/실패)
```

### 4.3 상태 (State)

```javascript
const settingsState = {
  // 일반 설정
  general: {
    theme: 'light',          // light, dark, system
    language: 'ko'           // ko, en
  },
  
  // 카테고리 목록
  categories: [
    { id: 1, name: '실사', order: 1 },
    { id: 2, name: '3D/렌더', order: 2 },
    { id: 3, name: '인테리어', order: 3 },
    { id: 4, name: '웹 UI', order: 4 }
  ],
  
  // 저장소 정보
  storage: {
    totalItems: 0,
    totalSize: 0,            // bytes
    lastUpdated: null
  },
  
  // 데이터 관리
  dataManagement: {
    exportFormat: 'metadata', // metadata, withImages
    importStrategy: 'skip'    // skip, overwrite
  },
  
  // UI 상태
  ui: {
    loading: false,
    importing: false,
    exporting: false,
    progress: 0,
    error: null,
    editingCategory: null    // 편집 중인 카테고리 ID
  }
}
```

### 4.4 이벤트 핸들러

| 이벤트 | 트리거 | 동작 |
|--------|--------|------|
| **테마 선택** | 라이트/다크/시스템 버튼 | `setTheme(theme)` |
| **언어 선택** | 언어 드롭다운 | `setLanguage(lang)` |
| **카테고리 추가** | "+ 카테고리 추가" | `openAddCategoryModal()` |
| **카테고리 편집** | "편집" 버튼 | `openEditCategoryModal(id)` |
| **카테고리 삭제** | "삭제" 버튼 | `confirmDeleteCategory(id)` |
| **카테고리 재정렬** | 드래그 | `reorderCategories(newOrder)` |
| **Export 클릭** | "Export 아카이브" | `exportArchive()` → 다운로드 |
| **Import 클릭** | "파일 선택" + "Import" | `importArchive(file)` → 병합 |
| **초기화 클릭** | "초기화 (모든 데이터 삭제)" | `confirmReset()` → 전체 삭제 |
| **뒤로 가기** | "←" 또는 뒤로 가기 | `closePage()` → 대시보드로 |

---

## 화면 전환 플로우

```
메인 대시보드
├── 이미지 카드 클릭
│   └──> 상세 모달
│         ├── 편집 클릭 → 상세 모달 (편집 모드)
│         ├── 삭제 클릭 → 삭제 확인 → 대시보드로 돌아감
│         ├── 유사 이미지 클릭 → 상세 모달 (다른 이미지)
│         └── 닫기 → 메인 대시보드로
│
├── "새 이미지 업로드" 버튼 클릭
│   └──> 업로드 모달
│         ├── 업로드 성공 → 대시보드로 자동 리다이렉트
│         └── 취소 → 메인 대시보드로
│
└── 설정 버튼 클릭
    └──> 설정 페이지
          ├── 데이터 Export → 파일 다운로드 (페이지 유지)
          ├── 데이터 Import → 파일 선택 → 대시보드로 리다이렉트
          └── 뒤로 가기 → 메인 대시보드로
```

---

## 반응형 레이아웃 변화

### 데스크톱 (>= 1024px)
- 사이드바: 240px (고정)
- 이미지 그리드: 4 열

### 태블릿 (768px ~ 1024px)
- 사이드바: 200px (고정)
- 이미지 그리드: 3 열

### 모바일 (< 768px)
- 사이드바: 하단 탭 또는 전체 높이 드로어 (슬라이드인)
- 이미지 그리드: 2 열 또는 1 열

---

## 문서 관리

| 항목 | 값 |
|------|-----|
| **작성자** | Documentation Specialist |
| **작성일** | 2026-04-24 |
| **버전** | 1.0 |
| **화면 수** | 4개 |
| **상태** | 승인됨 |
| **다음 단계** | Phase 2 UI 구현 |
