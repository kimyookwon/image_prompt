# 04-tech-stack.md: 기술 스택 결정 문서

## 개요

Prompt Vault는 **순수 HTML5 + CSS3 + Vanilla JavaScript ES6+**로 구현되며, 외부 의존성이 없습니다. 이 문서는 기술 스택 선택의 근거와 대안 검토를 기록합니다.

---

## 핵심 기술 스택

### Frontend

| 계층 | 기술 | 버전 | 선택 이유 |
|------|------|------|---------|
| **마크업** | HTML5 | Standard | 의존성 최소, 시맨틱 구조 |
| **스타일** | CSS3 | Standard | 의존성 최소, CSS 변수 지원 |
| **스크립트** | JavaScript ES6+ | ES2015+ | 브라우저 네이티브 지원, 모듈 시스템 |
| **데이터 저장** | IndexedDB | HTML5 | 로컬 저장, 대용량 지원, Blob 네이티브 |
| **빌드 도구** | 없음 (정적) | N/A | 배포 단순성 |
| **패키지 관리** | 없음 (npm 불필요) | N/A | 의존성 제로 |

### 개발 환경

| 항목 | 기술 | 선택 이유 |
|------|------|---------|
| **에디터** | VS Code | 자유롭고 강력함 |
| **로컬 서버** | Live Server 또는 `python -m http.server` | 간단한 정적 파일 서빙 |
| **버전 관리** | Git | 기본 필수 |
| **배포** | GitHub Pages / 정적 호스팅 | 비용 없음, 관리 최소 |

---

## 핵심 기술 선택 근거

### 1. HTML5 + CSS3 + Vanilla JS (의존성 제로)

#### 선택 이유

```
✓ 배포 단순성
  - npm 설치, 빌드 프로세스 불필요
  - 파일 개수 최소 (index.html + css/ + js/)
  - 정적 호스팅 가능 (GitHub Pages, 로컬 파일://)

✓ 성능
  - 로딩 속도 빠름 (수십 KB)
  - 런타임 오버헤드 없음 (프레임워크 처리 불필요)
  - 번들 크기 최소

✓ 유지보수성
  - 외부 라이브러리 버전 업그레이드 관리 불필요
  - 보안 패치 불필요 (프로젝트 코드만 관리)
  - 팀 온보딩 용이 (순수 JavaScript)

✓ 장기 안정성
  - HTML5/CSS3/ES6+ 표준은 변경 최소
  - 3년 뒤 실행 환경 동일 (브라우저만 사용)
  - 기술 부채 최소
```

#### 단점 및 대응

| 단점 | 대응 방안 |
|------|---------|
| 상태 관리 복잡 (규모 증가 시) | 함수형 프로그래밍 패턴 (클래스 대신 함수) |
| 컴포넌트 재사용 어려움 | HTML 템플릿 + 함수형 렌더링 (Custom Elements 가능) |
| 대규모 앱 스케일링 | MVP 규모에 적합, 필요 시 마이그레이션 계획 |

### 2. IndexedDB (로컬 데이터 저장)

#### 선택 이유

```
✓ 기능성
  - 대용량 저장 (브라우저당 50GB~ 가능)
  - Blob 원본 저장 가능 (이미지 파일)
  - Index 지원 (검색/필터링 최적화)
  - 트랜잭션 지원 (데이터 일관성)

✓ 적용성
  - 서버 불필요 (개인 로컬 저장만 필요)
  - 오프라인 작동 (네트워크 의존 없음)
  - 클라이언트 프라이버시 (개인 데이터 외부 전송 없음)

✓ 개발 편의성
  - HTML5 표준 (모든 현대 브라우저 지원)
  - 간단한 API (getAll, get, put, delete)
  - 동기식 쿼리 불필요 (async/await로 깔끔하게)
```

#### 대안 검토

| 대안 | 비교 |
|------|------|
| **localStorage** | 용량 작음 (5~10MB), 동기식, 문자열만 저장 불가 → Blob 저장 불가 |
| **sessionStorage** | 세션 끝나면 삭제 → 아카이브 목적에 부합 않음 |
| **WebSQL** | 지원 중단 (deprecated), 표준화 실패 |
| **LevelDB** | 웹 브라우저 미지원, 데스크톱 앱용 |
| **SQLite (WASM)** | 의존성 증가, 학습곡선 높음 |

**결론**: IndexedDB가 유일한 선택지

### 3. Blob vs Base64 (이미지 저장 방침)

#### 정책

| 저장소 | 형식 | 언제 | 이유 |
|--------|------|------|------|
| **IndexedDB (원본)** | Blob | 업로드 시 | 용량 효율 (5배 차이) |
| **IndexedDB (썸네일)** | Blob | 생성 시 | 용량 효율, 빠른 로딩 |
| **Export 파일** | Base64 | 백업 시 | 파일 호환성, 텍스트 포맷 |
| **메모리 (렌더링)** | Blob URL | 필요 시 | 성능 최적화 |

#### 예시: 이미지 저장 및 로딩

```javascript
// 업로드 시: Blob 저장
const blob = file // <input type="file">에서 받은 Blob
await db.prompts.add({
  imageBlob: blob,  // 원본 (6MB)
  imageThumbnail: thumbnailBlob,  // 리사이즈 (300x300, 50KB)
  mimeType: blob.type
})

// 렌더링 시: Blob URL 사용 (메모리 효율)
const blobUrl = URL.createObjectURL(imageThumbnail)
img.src = blobUrl
// 사용 후: URL.revokeObjectURL(blobUrl)

// Export 시: Base64 변환 (백업용)
const canvas = document.createElement('canvas')
canvas.width = imageThumbnail.width
canvas.height = imageThumbnail.height
const ctx = canvas.getContext('2d')
const img = new Image()
img.onload = () => {
  ctx.drawImage(img, 0, 0)
  const base64 = canvas.toDataURL('image/png')
  // JSON에 "imageThumbnail": "data:image/png;base64,..."
}
img.src = URL.createObjectURL(imageThumbnail)
```

### 4. JSON 다양성 처리

#### 파싱 전략

**알려진 필드 (추출)**:
```javascript
const knownFields = [
  'prompt', 'negative_prompt', 'seed', 'model',
  'sampler', 'steps', 'cfg_scale', 'size', 'lora'
]
```

**보존 전략**:
```javascript
// Always preserve raw JSON
parsed.jsonRaw = JSON.stringify(inputJson)

// Extract known fields
parsed.prompt = inputJson.prompt || ''
parsed.seed = inputJson.seed || null
// ...

// Unknown fields are silently discarded
// But kept in jsonRaw for future expansion
```

#### 예시: 다양한 형식 처리

```javascript
// Format A: Midjourney API
{
  "prompt": "oil painting, 8k",
  "negative_prompt": "blurry",
  "seed": 12345
}

// Format B: Custom with extra fields
{
  "prompt": "oil painting, 8k",
  "metadata": {
    "tool": "midjourney",
    "cost": 0.08
  },
  "seed": 12345,
  "steps": 50
}

// Format C: 미래 형식 (새로운 필드 추가)
{
  "prompt": "oil painting, 8k",
  "seed": 12345,
  "enhancement": {
    "upscale": "4x",
    "face_enhance": true
  }
}

// 모든 경우에:
// 1. 알려진 필드만 parsed 객체에 저장
// 2. jsonRaw에 전체 원본 보존
// 3. 미래에 새로운 필드 추가 시 jsonRaw에서 복구 가능
```

---

## 배제된 프레임워크 및 라이브러리

### Frontend 프레임워크 배제 근거

#### React, Vue, Angular

| 이유 | 설명 |
|------|------|
| **과도한 복잡성** | 단일 사용자, 간단한 CRUD 앱에 불필요 |
| **번들 크기** | React 최소 40KB gzip, Vue 34KB gzip |
| **학습곡선** | 팀 온보딩 비용 증가 |
| **배포 복잡성** | 빌드 프로세스 필요 (npm, webpack/vite) |
| **성능 트레이드오프** | Virtual DOM 오버헤드 |
| **자유도 감소** | 프레임워크 방식 강제 |

**우리의 선택 이유**:
- CRUD 기능만 필요 (복잡한 상태 관리 불필요)
- 정적 호스팅 요구 (빌드 프로세스 제거)
- 성능 최우선 (첫 로딩 < 2초)
- 의존성 관리 최소화

#### jQuery

| 이유 | 설명 |
|------|------|
| **오래된 기술** | 2010년대 라이브러리 |
| **모던 브라우저 불필요** | 네이티브 API 충분 (querySelector, fetch 등) |
| **번들 크기** | 86KB gzip (불필요한 오버헤드) |
| **유지보수 중단** | 점점 사용자 감소 |

**대체 방안**:
```javascript
// jQuery:
$(selector).addClass('active')
$(selector).on('click', handler)

// Vanilla JS (동일 기능):
document.querySelector(selector).classList.add('active')
document.querySelector(selector).addEventListener('click', handler)
```

### CSS 프레임워크 배제 근거

#### Bootstrap, Tailwind

| 프레임워크 | 번들 크기 | 우리의 선택 |
|-----------|---------|----------|
| Bootstrap | 50KB+ (CSS) | 배제 |
| Tailwind | 180KB+ (빌드 전) | 배제 |

**우리의 선택 이유**:
- 커스텀 디자인 (단순한 레이아웃)
- CSS 변수로 테마 토글 가능
- 작은 번들 크기 유지
- 완전한 제어 가능

**CSS 구조**:
```
css/
├── reset.css         (브라우저 기본 스타일 초기화)
├── theme.css         (CSS 변수 정의 - 라이트/다크)
├── layout.css        (그리드, 플렉스 등 레이아웃)
├── components.css    (카드, 버튼, 칩 등 재사용 컴포넌트)
└── responsive.css    (미디어 쿼리)
```

### 상태 관리 라이브러리 배제 근거

#### Redux, Zustand, Pinia

**배제 이유**:
- 상태 복잡도 낮음 (CRUD + 필터링만)
- 로컬 저장이 진실의 원천 (IndexedDB)
- 메모리 상태 관리 필요 최소

**우리의 접근**:
```javascript
// 메모리 상태는 최소화
let currentFilters = {
  categoryId: null,
  tags: [],
  searchQuery: ''
}

// 변경 시마다 IndexedDB에서 쿼리
async function applyFilters() {
  const results = await db.prompts.query(currentFilters)
  renderGrid(results)
}

// Redux 같은 복잡한 상태 관리 불필요
```

### 빌드 도구 배제 근거

#### Webpack, Vite, Rollup

**배제 이유**:
- 정적 파일만 필요 (HTTP 기반 모듈 로딩)
- 번들링 없음 (파일 그대로 배포)
- ES6 모듈 브라우저 네이티브 지원

**우리의 모듈 시스템**:
```html
<!-- index.html -->
<script type="module">
  import { renderDashboard } from './js/main.js'
  import { initDB } from './js/db/schema.js'
  
  await initDB()
  renderDashboard()
</script>
```

```javascript
// js/main.js
import { renderDashboard } from './features/gallery.js'
import { initSidebar } from './ui/sidebar.js'

export async function main() {
  // ...
}
```

**장점**:
- 파일 그대로 배포
- 브라우저 캐싱 최적 (변경 안 된 파일 재사용)
- 개발 중 새로고침만으로 즉시 반영

---

## 브라우저 호환성

### 지원 기준

| 브라우저 | 버전 | 지원 | 이유 |
|---------|------|------|------|
| **Chrome** | 60+ (2017) | ✓ | IndexedDB, ES6 모듈 |
| **Firefox** | 55+ (2017) | ✓ | IndexedDB, ES6 모듈 |
| **Safari** | 11+ (2017) | ✓ | IndexedDB, ES6 모듈 |
| **Edge** | 79+ (2020) | ✓ | Chromium 기반 |
| **IE 11** | 11 (2013) | ✗ | IndexedDB 부분 지원, ES6 미지원 |

### 필수 API

| API | 사용 | 필수 |
|-----|------|------|
| **IndexedDB** | 데이터 저장 | ✓ |
| **Fetch API** | HTTP (선택) | ○ |
| **Clipboard API** | 텍스트 복사 | ✓ (Fallback 필수) |
| **Canvas** | 썸네일 생성 | ✓ |
| **FileReader** | 파일 읽기 | ✓ |
| **Blob** | 이미지 저장 | ✓ |

---

## 개발 & 배포

### 로컬 개발

```bash
# 방법 1: Python 내장 서버
python -m http.server 8000
# http://localhost:8000

# 방법 2: Node.js http-server
npx http-server -p 8000
# http://localhost:8000

# 방법 3: VS Code Live Server 확장
# 우클릭 → "Open with Live Server"
```

**주의**: `file://` 프로토콜은 CORS 정책으로 모듈 로딩 불가

### 배포 옵션

#### Option A: GitHub Pages (권장)

```bash
git push origin main
# https://username.github.io/prompt-vault
```

**장점**:
- 완전 무료
- HTTPS 자동 지원
- 배포 단순 (git push만)

#### Option B: 정적 호스팅 서비스

- Netlify, Vercel, Surge: 모두 정적 파일 지원
- 비용: 월 $0~5

#### Option C: 로컬 파일

```bash
# 인덱스 HTML을 브라우저에서 열기 (file:// 프로토콜)
# 제약: 모듈 로딩 불가
# 대체: 하나의 HTML에 모든 JS 포함 (개발 중 분할 가능)
```

### 성능 최적화

| 최적화 | 방법 |
|--------|------|
| **CSS 압축** | 수동 또는 온라인 도구 (1회) |
| **JS 압축** | 수동 또는 온라인 도구 (1회) |
| **이미지 최적화** | 썸네일은 WebP 권장 (300x300px, 20~50KB) |
| **캐싱** | HTTP 헤더: Cache-Control: max-age=31536000 (1년) |
| **번들 분석** | 불필요 (파일 개수만 추적) |

---

## 점진적 마이그레이션 계획 (추후)

필요에 따라 다음과 같이 점진적 마이그레이션 가능:

### Phase 1: 현재 (Vanilla JS)
```
index.html + css/ + js/
```

### Phase 2: 컴포넌트화 (Custom Elements)
```javascript
// Web Components로 재사용 컴포넌트 정의
class PromptCard extends HTMLElement {
  // ...
}
customElements.define('prompt-card', PromptCard)

// HTML에서 사용
<prompt-card id="123"></prompt-card>
```

### Phase 3: 프레임워크 마이그레이션 (필요 시)
```javascript
// 기존 코드와 병행
// 신규 기능은 React/Vue로 추가
// 점진적 마이그레이션
```

---

## 문서 관리

| 항목 | 값 |
|------|-----|
| **작성자** | Documentation Specialist |
| **작성일** | 2026-04-24 |
| **버전** | 1.0 |
| **검토 대상** | 기술 리드 |
| **상태** | 승인됨 |

---

## 참고 자료

- [MDN: IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)
- [MDN: ES6 Modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)
- [Can I Use: IndexedDB](https://caniuse.com/indexeddb)
- [Vanilla JS 비교](https://vanilla-js.com/)
