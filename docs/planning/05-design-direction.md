# 05-design-direction.md: 디자인 시스템 및 가이드

## 개요

Prompt Vault의 디자인 시스템은 **CSS 변수 기반 테마 토글**로 라이트/다크 모드를 지원합니다. 이 문서는 색상, 타이포그래피, 컴포넌트, 반응형 레이아웃을 명세합니다.

---

## 1. 색상 시스템

### 1.1 CSS 변수 정의

#### 라이트 모드 (light)

```css
:root[data-theme="light"] {
  /* Background */
  --bg-primary: #F8FAFC;          /* 페이지 배경 */
  --bg-secondary: #F1F5F9;        /* 섹션 배경 */
  --bg-tertiary: #E2E8F0;         /* 비활성 영역 */
  
  /* Cards & Surfaces */
  --bg-card: #FFFFFF;             /* 카드, 모달 배경 */
  --bg-card-hover: #F8FAFC;       /* 카드 호버 상태 */
  --bg-card-active: #F1F5F9;      /* 카드 활성 상태 */
  
  /* Text */
  --text-primary: #0F172A;        /* 본문 텍스트 */
  --text-secondary: #475569;      /* 보조 텍스트 (레이블 등) */
  --text-tertiary: #94A3B8;       /* 힌트 텍스트 */
  --text-inverted: #FFFFFF;       /* 어두운 배경 위 텍스트 */
  
  /* Accent */
  --accent-primary: #3B82F6;      /* 주요 액션 (파란색) */
  --accent-secondary: #8B5CF6;    /* 보조 액션 (보라색) */
  --accent-success: #10B981;      /* 성공 상태 (초록색) */
  --accent-warning: #F59E0B;      /* 경고 상태 (주황색) */
  --accent-error: #EF4444;        /* 에러 상태 (빨간색) */
  --accent-info: #06B6D4;         /* 정보 상태 (청록색) */
  
  /* Borders */
  --border-primary: #E2E8F0;      /* 기본 테두리 */
  --border-secondary: #CBD5E1;    /* 강조 테두리 */
  --border-accent: #3B82F6;       /* 액센트 테두리 */
  
  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.05);
  --shadow-md: 0 4px 6px rgba(15, 23, 42, 0.1);
  --shadow-lg: 0 10px 15px rgba(15, 23, 42, 0.15);
  
  /* Overlay */
  --overlay-light: rgba(15, 23, 42, 0.1);
  --overlay-medium: rgba(15, 23, 42, 0.3);
  --overlay-dark: rgba(15, 23, 42, 0.5);
  
  /* Special */
  --glass-bg: rgba(255, 255, 255, 0.8);
  --glass-border: rgba(15, 23, 42, 0.1);
}
```

#### 다크 모드 (dark)

```css
:root[data-theme="dark"] {
  /* Background */
  --bg-primary: #0A0A0A;          /* 페이지 배경 */
  --bg-secondary: #1A1A1A;        /* 섹션 배경 */
  --bg-tertiary: #2A2A2A;         /* 비활성 영역 */
  
  /* Cards & Surfaces */
  --bg-card: #111111;             /* 카드, 모달 배경 */
  --bg-card-hover: #1A1A1A;       /* 카드 호버 상태 */
  --bg-card-active: #2A2A2A;      /* 카드 활성 상태 */
  
  /* Text */
  --text-primary: #F5F5F5;        /* 본문 텍스트 */
  --text-secondary: #B4B4B4;      /* 보조 텍스트 (레이블 등) */
  --text-tertiary: #707070;       /* 힌트 텍스트 */
  --text-inverted: #0A0A0A;       /* 밝은 배경 위 텍스트 */
  
  /* Accent */
  --accent-primary: #C8FF00;      /* 주요 액션 (라임 그린) */
  --accent-secondary: #A78BFA;    /* 보조 액션 (보라색) */
  --accent-success: #34D399;      /* 성공 상태 (초록색) */
  --accent-warning: #FBBF24;      /* 경고 상태 (주황색) */
  --accent-error: #F87171;        /* 에러 상태 (빨간색) */
  --accent-info: #22D3EE;         /* 정보 상태 (청록색) */
  
  /* Borders */
  --border-primary: #2A2A2A;      /* 기본 테두리 */
  --border-secondary: #3A3A3A;    /* 강조 테두리 */
  --border-accent: #C8FF00;       /* 액센트 테두리 */
  
  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.5);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.7);
  
  /* Overlay */
  --overlay-light: rgba(0, 0, 0, 0.2);
  --overlay-medium: rgba(0, 0, 0, 0.5);
  --overlay-dark: rgba(0, 0, 0, 0.8);
  
  /* Special */
  --glass-bg: rgba(17, 17, 17, 0.8);
  --glass-border: rgba(200, 255, 0, 0.1);
}
```

### 1.2 테마 토글 메커니즘

**HTML 속성**:
```html
<!-- 라이트 모드 -->
<html data-theme="light">

<!-- 다크 모드 -->
<html data-theme="dark">
```

**JavaScript 토글**:
```javascript
function toggleTheme() {
  const html = document.documentElement
  const currentTheme = html.getAttribute('data-theme')
  const newTheme = currentTheme === 'light' ? 'dark' : 'light'
  
  html.setAttribute('data-theme', newTheme)
  localStorage.setItem('theme', newTheme)
}

// 초기화: 저장된 설정 또는 시스템 선호도
function initTheme() {
  const saved = localStorage.getItem('theme')
  const preferred = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  const theme = saved || preferred
  document.documentElement.setAttribute('data-theme', theme)
}
```

### 1.3 색상 사용 규칙

| 상황 | 색상 변수 | 용도 |
|------|---------|------|
| **배경** | --bg-primary | 페이지 전체 배경 |
| **카드** | --bg-card | 카드, 모달, 패널 |
| **호버** | --bg-card-hover | 마우스 오버 상태 |
| **텍스트 본문** | --text-primary | 제목, 본문 |
| **텍스트 보조** | --text-secondary | 레이블, 설명 |
| **주요 버튼** | --accent-primary | CTA(Call To Action) |
| **테두리** | --border-primary | 기본 구분선 |
| **성공 메시지** | --accent-success | 완료, 성공 토스트 |
| **에러 메시지** | --accent-error | 에러 토스트, 경고 |

---

## 2. 타이포그래피

### 2.1 폰트 정의

```css
@import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.8/dist/web/static/pretendard.css');
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&display=swap');

:root {
  /* UI 폰트 (한글/영어) */
  --font-ui: 'Pretendard Variable', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  
  /* 코드/데이터 폰트 */
  --font-mono: 'JetBrains Mono', monospace;
  
  /* 폰트 크기 */
  --font-xs: 0.75rem;    /* 12px */
  --font-sm: 0.875rem;   /* 14px */
  --font-base: 1rem;     /* 16px */
  --font-lg: 1.125rem;   /* 18px */
  --font-xl: 1.25rem;    /* 20px */
  --font-2xl: 1.5rem;    /* 24px */
  --font-3xl: 1.875rem;  /* 30px */
  
  /* 폰트 가중치 */
  --font-light: 300;
  --font-normal: 400;
  --font-medium: 500;
  --font-semibold: 600;
  --font-bold: 700;
  
  /* 라인 높이 */
  --leading-tight: 1.25;
  --leading-normal: 1.5;
  --leading-relaxed: 1.75;
  
  /* 문자 간격 */
  --letter-normal: 0;
  --letter-wide: 0.05em;
}
```

### 2.2 타이포그래피 스케일

| 용도 | 폰트 | 크기 | 가중치 | 높이 | 예시 |
|------|------|------|--------|------|------|
| **페이지 제목** | UI | 2xl (30px) | bold (700) | tight | "Prompt Vault" |
| **섹션 제목** | UI | xl (20px) | semibold (600) | normal | "핵심 키워드", "비슷한 프롬프트" |
| **카드 제목** | UI | lg (18px) | semibold (600) | normal | "img_001" |
| **본문** | UI | base (16px) | normal (400) | normal | 설명 텍스트, 메타데이터 |
| **레이블** | UI | sm (14px) | medium (500) | normal | "카테고리", "태그" |
| **보조 텍스트** | UI | xs (12px) | normal (400) | normal | 유사도 점수, 타임스탬프 |
| **코드/JSON** | Mono | sm (14px) | normal (400) | relaxed | `{"prompt": "..."}` |
| **UI 버튼** | UI | sm (14px) | semibold (600) | normal | "업로드", "복사" |

### 2.3 타이포그래피 사용 예시

```html
<!-- 페이지 제목 -->
<h1 class="text-3xl font-bold">Prompt Vault</h1>

<!-- 섹션 제목 -->
<h2 class="text-xl font-semibold">핵심 키워드</h2>

<!-- 본문 -->
<p class="text-base text-secondary">이미지 설명 또는 안내 문구</p>

<!-- JSON 표시 -->
<pre class="font-mono text-sm"><code>{...}</code></pre>

<!-- 레이블 + 값 -->
<label class="text-sm font-medium">카테고리</label>
<span class="text-base">실사(Photorealistic)</span>
```

---

## 3. 그리드 시스템

### 3.1 페이지 레이아웃

```
┌──────────────────────────────────────────────┐
│              Header (고정)                   │
│  로고  |  검색 입력  |  설정 / 테마 토글    │
├──────────────────────────────────────────────┤
│ Sidebar   │                                  │
│  240px   │        Main Content              │
│          │                                  │
│          │     이미지 그리드                 │
│          │     4 columns                    │
│          │     (반응형)                     │
└──────────────────────────────────────────────┘
```

### 3.2 그리드 명세

#### 사이드바
```css
.sidebar {
  width: 240px;
  background: var(--bg-secondary);
  padding: 16px;
  overflow-y: auto;
  border-right: 1px solid var(--border-primary);
}
```

#### 메인 콘텐츠
```css
.main-content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}
```

#### 이미지 그리드
```css
.image-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
  
  /* 반응형 */
  @media (max-width: 1024px) {
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  }
  
  @media (max-width: 768px) {
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  }
  
  @media (max-width: 480px) {
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  }
}
```

---

## 4. 반응형 디자인

### 4.1 브레이크포인트

| 이름 | 너비 | 용도 |
|------|------|------|
| **sm** | 480px | 모바일 기본 |
| **md** | 768px | 태블릿 |
| **lg** | 1024px | 데스크톱 |
| **xl** | 1440px | 대형 모니터 |

### 4.2 레이아웃 조정

#### 레이아웃 >= 1024px (데스크톱)
```
사이드바(240px) + 메인(가변)
그리드: 4~5 열
```

#### 768px <= 레이아웃 < 1024px (태블릿)
```
사이드바(200px) + 메인(가변)
그리드: 3~4 열
```

#### 480px <= 레이아웃 < 768px (큰 모바일)
```
사이드바 숨김 (하단 탭으로 전환) 또는 드로어
메인: 전체 너비
그리드: 2~3 열
```

#### 레이아웃 < 480px (작은 모바일)
```
사이드바: 전체 높이 드로어
메인: 전체 너비
그리드: 2 열 또는 1 열
```

### 4.3 CSS 미디어 쿼리 템플릿

```css
/* 데스크톱 우선 (CSS는 데스크톱 기본) */
.sidebar {
  width: 240px;
  display: block;
}

/* 태블릿 */
@media (max-width: 1024px) {
  .sidebar {
    width: 200px;
  }
}

/* 모바일 */
@media (max-width: 768px) {
  .sidebar {
    position: fixed;
    left: -240px;
    top: 56px;
    width: 240px;
    height: calc(100% - 56px);
    transition: left 0.3s ease;
  }
  
  .sidebar.open {
    left: 0;
  }
  
  .main-content {
    margin-left: 0;
  }
}
```

---

## 5. 컴포넌트 스타일 가이드

### 5.1 버튼

#### 주요 버튼 (Primary)
```css
.btn-primary {
  background: var(--accent-primary);
  color: var(--text-inverted);
  padding: 10px 16px;
  border: none;
  border-radius: 6px;
  font-size: var(--font-sm);
  font-weight: var(--font-semibold);
  cursor: pointer;
  transition: background 0.2s ease;
}

.btn-primary:hover {
  opacity: 0.9;
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
```

#### 보조 버튼 (Secondary)
```css
.btn-secondary {
  background: var(--bg-secondary);
  color: var(--text-primary);
  border: 1px solid var(--border-primary);
  padding: 10px 16px;
  border-radius: 6px;
  font-size: var(--font-sm);
  font-weight: var(--font-semibold);
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-secondary:hover {
  background: var(--bg-card-hover);
  border-color: var(--border-secondary);
}
```

#### 텍스트 버튼 (Ghost)
```css
.btn-ghost {
  background: transparent;
  color: var(--accent-primary);
  border: none;
  padding: 8px 12px;
  cursor: pointer;
  font-size: var(--font-sm);
  font-weight: var(--font-semibold);
  transition: color 0.2s ease;
}

.btn-ghost:hover {
  color: var(--accent-secondary);
}
```

### 5.2 카드

```css
.card {
  background: var(--bg-card);
  border: 1px solid var(--border-primary);
  border-radius: 8px;
  padding: 16px;
  box-shadow: var(--shadow-sm);
  transition: all 0.2s ease;
}

.card:hover {
  background: var(--bg-card-hover);
  box-shadow: var(--shadow-md);
  border-color: var(--border-secondary);
  cursor: pointer;
}

.card.active {
  background: var(--bg-card-active);
  border-color: var(--border-accent);
  box-shadow: 0 0 0 3px var(--overlay-light);
}
```

### 5.3 칩 (태그/키워드)

```css
.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: var(--accent-primary);
  color: var(--text-inverted);
  padding: 6px 12px;
  border-radius: 16px;
  font-size: var(--font-xs);
  font-weight: var(--font-medium);
  white-space: nowrap;
}

.chip.removable {
  cursor: pointer;
  transition: background 0.2s ease;
}

.chip.removable:hover {
  opacity: 0.9;
}

.chip.removable::after {
  content: '×';
  font-size: 1.2em;
  cursor: pointer;
}

/* 선택 가능한 칩 */
.chip.selectable {
  background: var(--bg-secondary);
  color: var(--text-primary);
  border: 1px solid var(--border-primary);
  cursor: pointer;
}

.chip.selectable.selected {
  background: var(--accent-primary);
  color: var(--text-inverted);
  border-color: var(--accent-primary);
}
```

### 5.4 모달 & 오버레이

```css
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: var(--overlay-medium);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.2s ease;
}

.modal {
  background: var(--bg-card);
  border-radius: 12px;
  padding: 24px;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: var(--shadow-lg);
  animation: slideUp 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from { transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
```

### 5.5 토스트 알림

```css
.toast {
  position: fixed;
  bottom: 20px;
  right: 20px;
  background: var(--bg-card);
  color: var(--text-primary);
  padding: 14px 16px;
  border-radius: 8px;
  box-shadow: var(--shadow-lg);
  border-left: 4px solid var(--accent-primary);
  animation: slideInUp 0.3s ease;
  z-index: 2000;
  max-width: 300px;
}

.toast.success {
  border-left-color: var(--accent-success);
}

.toast.error {
  border-left-color: var(--accent-error);
}

.toast.warning {
  border-left-color: var(--accent-warning);
}

@keyframes slideInUp {
  from { transform: translateY(100%); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
```

### 5.6 입력 필드

```css
.input-field {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--border-primary);
  border-radius: 6px;
  background: var(--bg-card);
  color: var(--text-primary);
  font-size: var(--font-sm);
  transition: all 0.2s ease;
}

.input-field:focus {
  outline: none;
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 3px var(--overlay-light);
}

.input-field::placeholder {
  color: var(--text-tertiary);
}

.input-field:disabled {
  background: var(--bg-secondary);
  color: var(--text-tertiary);
  cursor: not-allowed;
}
```

---

## 6. 애니메이션 & 트랜지션

### 6.1 트랜지션 타이밍

```css
:root {
  /* 짧은 인터랙션 */
  --duration-short: 0.15s;
  
  /* 기본 애니메이션 */
  --duration-normal: 0.3s;
  
  /* 느린 애니메이션 */
  --duration-long: 0.5s;
  
  /* 이징 함수 */
  --ease-in: cubic-bezier(0.4, 0, 1, 1);
  --ease-out: cubic-bezier(0, 0, 0.2, 1);
  --ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
}
```

### 6.2 자주 사용되는 애니메이션

```css
/* 페이드인 */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* 위로 슬라이드 */
@keyframes slideUp {
  from { transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

/* 스케일 확대 */
@keyframes scaleIn {
  from { transform: scale(0.95); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

/* 로딩 스피너 */
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
```

---

## 7. 접근성 (Accessibility)

### 7.1 색상 대비

**최소 대비 비율 (WCAG 2.1)**:
- 일반 텍스트: 4.5:1 이상
- 큰 텍스트 (18pt+): 3:1 이상

**검증 방법**:
```
WebAIM Contrast Checker 사용
https://webaim.org/resources/contrastchecker/
```

### 7.2 포커스 상태

```css
/* 모든 대화형 요소 */
button, a, input, select, textarea {
  outline: 2px solid transparent;
  outline-offset: 2px;
  transition: outline 0.2s ease;
}

button:focus, a:focus, input:focus {
  outline-color: var(--accent-primary);
}
```

### 7.3 ARIA 속성

```html
<!-- 아이콘 버튼 -->
<button aria-label="테마 토글">🌙</button>

<!-- 닫기 버튼 -->
<button aria-label="모달 닫기">✕</button>

<!-- 탭 패널 -->
<div role="tabpanel" aria-labelledby="tab-1">...</div>
```

---

## 8. 다크 모드 전환 체크리스트

변경 사항이 있을 때마다:

- [ ] CSS 변수 업데이트 (`theme.css`)
- [ ] 라이트 모드에서 대비 확인 (WebAIM)
- [ ] 다크 모드에서 대비 확인 (WebAIM)
- [ ] 브라우저 DevTools: 정상 렌더링 확인
- [ ] 모든 컴포넌트에서 시각적 차이 없는지 확인

---

## 문서 관리

| 항목 | 값 |
|------|-----|
| **작성자** | Documentation Specialist |
| **작성일** | 2026-04-24 |
| **버전** | 1.0 |
| **상태** | 승인됨 |
| **다음 검토** | Phase 2 UI 구현 시 |
