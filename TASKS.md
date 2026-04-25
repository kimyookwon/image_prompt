# TASKS.md — Prompt Vault 구현 작업 목록

> **프로젝트**: Prompt Vault (AI 이미지 프롬프트 개인 아카이브)  
> **기술 스택**: 순수 HTML5 + CSS3 + Vanilla JS ES6+ + IndexedDB  
> **참고 문서**: `docs/planning/01~07-*.md`

---

## Phase 0: 프로젝트 뼈대

### T0-1: 파일 구조 생성 ✅
- [x] `index.html` 생성 (HTML5 기본 구조, ES6 모듈 로딩)
- [x] `css/reset.css` — 브라우저 기본 스타일 초기화
- [x] `css/theme.css` — CSS 변수 정의 (라이트/다크 테마)
- [x] `css/layout.css` — 사이드바 240px + 메인 영역 레이아웃
- [x] `css/components.css` — 버튼, 카드, 칩, 토스트 등 공통 컴포넌트
- [x] `css/responsive.css` — 미디어 쿼리 (1024/768/480px)
- [x] `js/` 디렉토리 구조 생성 (db/, features/, ui/, utils/) + 스텁 파일

### T0-2: IndexedDB 스키마 정의 ✅
- [x] `js/db/schema.js` — DB 초기화 및 오브젝트 스토어 정의
  - `prompts` 스토어: id(autoIncrement), title, jsonRaw, parsed, categoryId, tags(multiEntry index), keywords, imageBlob, imageThumbnail, mimeType, createdAt, updatedAt
  - `categories` 스토어: id(autoIncrement), name, order
  - 카테고리 시드 데이터 삽입 (실사, 3D/렌더, 인테리어, 웹 UI)

### T0-3: DB Repository 레이어 ✅
- [x] `js/db/repository.js` — CRUD 함수 모음
  - `savePrompt(data)` — prompts에 저장 (트랜잭션)
  - `getPromptById(id)` — 단건 조회
  - `getAllPrompts(filters)` — 전체/필터 조회
  - `updatePrompt(id, data)` — 수정
  - `deletePrompt(id)` — 삭제
  - `getCategories()` — 카테고리 전체
  - `saveCategory(data)` / `updateCategory(id, data)` / `deleteCategory(id)`
  - `getTagsByFrequency()` — 태그 빈도 목록 (상위 20개)

---

## Phase 1: 핵심 기능 (F1~F3)

### T1-1: 유틸리티 함수 ✅
- [x] `js/utils/parse.js`, `tokenize.js`, `image.js`, `clipboard.js`, `dom.js`, `validation.js`
- [x] `js/ui/toast.js`, `js/ui/theme.js`

### T1-2: F1 업로드 기능 ✅
- [x] `js/features/upload.js` — 파일 검증, JSON 파싱, 썸네일 생성, DB 저장

### T1-3: F2 카테고리/태그 기능 ✅
- [x] `js/features/category.js` — CRUD + 이미지 수 카운트 + 삭제 전략
- [x] `js/features/tag.js` — 파싱, 자동완성, 추가/제거

### T1-4: F3 키워드 추출/복사 기능 ✅
- [x] `js/features/keywords.js` — 체크박스 목록 생성, 병합, 복사, 저장

---

## Phase 2: UI 화면

### T2-1: 공통 UI 컴포넌트 ✅
- [x] `js/ui/toast.js`, `js/ui/theme.js`
- [x] `js/ui/sidebar.js` — 카테고리 목록 + 태그 클라우드 + 필터 이벤트

### T2-2: 갤러리 ✅
- [x] `js/ui/gallery.js` — 이미지 그리드, 정렬, 결과 수, Blob URL 관리

### T2-3: 업로드 모달 ✅
- [x] `js/ui/upload-modal.js` + `index.html` 폼 HTML
  - 드래그앤드롭, JSON 실시간 파싱 미리보기, 카테고리/태그/키워드 체크박스

### T2-4: 상세 보기 모달 ✅
- [x] `js/ui/detail-modal.js` — 이미지/메타/키워드 칩 복사/삭제

### T2-5: 설정 페이지 ✅
- [x] `js/ui/settings-page.js` — 카테고리 CRUD, 테마 토글

### T2-6: 헤더 ✅
- [x] `js/ui/header.js` — 검색 입력 500ms 디바운싱

### T2-7: 진입점 연결 ✅
- [x] `js/main.js` — DB 초기화, 전체 UI 모듈 연결, 라우팅

---

## Phase 3: 추가 기능 (F4~F6)

### T3-1: F4 검색 기능 ✅
- [x] `js/utils/search.js` — 점수 기반 검색 (title/keyword/tag/jsonRaw)
- [x] `js/features/search.js` — 필터 + 검색 AND 조합
- [x] `js/main.js` + `js/ui/gallery.js` 연결

### T3-2: F5 Export/Import ✅
- [x] `js/features/import-export.js` — 청크 처리, 진행률, 카테고리 병합
- [x] `js/ui/settings-page.js` + `index.html` Export/Import UI 연결

### T3-3: F6 유사 이미지 추천 ✅
- [x] `js/utils/similarity.js` — Jaccard 계산, 공통 키워드 추출
- [x] `js/features/similarity.js` — 상위 5개 + fallback
- [x] `js/ui/detail-modal.js` — 비동기 유사 섹션 렌더링

---

## Phase 4: 품질 및 마무리

### T4-1: 성능 확인 ✅
- [x] `js/utils/demo-data.js` — 콘솔에서 호출하는 더미 데이터 생성기 (최대 100개)
- [x] `gallery.js` — async 제거, Blob URL Map으로 누수 방지

### T4-2: 에러 처리 점검 ✅
- [x] 버그 수정 3건: import 중복, category-select 이벤트 누락, openModal 순서
- [x] `handleJsonInput` — debounce 안전성 (DOM 직접 참조)
- [x] Import 실패 시 error 반환 (rollback은 bulkSavePrompts 단위)

### T4-3: 브라우저 호환성 ✅
- [x] `main.js` — IndexedDB 미지원 브라우저 조기 종료 메시지
- [x] `clipboard.js` — Clipboard API + execCommand fallback

---

## 진행 현황 요약

| Phase | 상태 | 완료 수 |
|-------|------|---------|
| Phase 0: 뼈대 | ✅ 완료 | 3 / 3 |
| Phase 1: 핵심 기능 | ✅ 완료 | 4 / 4 |
| Phase 2: UI 화면 | ✅ 완료 | 7 / 7 |
| Phase 3: 추가 기능 | ✅ 완료 | 3 / 3 |
| Phase 4: 품질 마무리 | ✅ 완료 | 3 / 3 |

---

> **상태**: 전체 구현 완료 ✅
