# 03-features.md: 기능 명세서

## 개요

Prompt Vault의 6가지 주요 기능을 상세히 명세합니다. 각 기능은 우선순위(Must/Should/Could)와 함께 구체적인 요구사항을 기술합니다.

---

## F1: 관리자 업로드 및 데이터 매핑 (Must)

**우선순위**: P0 (Must)  
**의존성**: 없음 (Phase 1 시작 기능)

### 목적

AI 이미지 생성 도구에서 내려받은 이미지 파일과 JSON 프롬프트를 한 번에 업로드하고, 메타데이터를 자동으로 파싱하여 IndexedDB에 저장합니다.

### 상세 요구사항

#### 1.1 이미지 파일 입력

- **입력 방식**:
  - 드래그앤드롭 (업로드 존 영역)
  - 파일 선택 버튼 (`<input type="file">`)
  - 동시 다중 파일 업로드 지원 (한 번에 최대 10개)

- **지원 형식**: JPG, PNG, WebP, GIF
- **파일 크기 제한**: 최대 50MB / 파일
- **이미지 처리**:
  - 원본 저장: Blob으로 IndexedDB에 저장
  - 썸네일 생성: 300x300px 자동 리사이징 (Canvas 사용), Blob으로 저장
  - MIME type 자동 감지 및 저장

#### 1.2 JSON 프롬프트 입력 및 파싱

- **입력 형식**:
  - 자유형식 JSON 텍스트 (한 번에 한 개)
  - 또는 Copy-Paste로 입력 (여러 소스 포맷 지원)

- **파싱 대상 필드** (8개):
  ```javascript
  {
    "prompt": String,              // 주 프롬프트 (필수)
    "negative_prompt": String,     // 부정 프롬프트
    "seed": Number,                // 난수 시드
    "model": String,               // 모델명 (e.g., "midjourney", "sd-xl")
    "sampler": String,             // 샘플러 (e.g., "K_EULER", "DPM++")
    "steps": Number,               // 생성 스텝 수
    "cfg_scale": Number,           // Classifier-Free Guidance
    "size": String,                // 이미지 크기 (e.g., "1024x1024")
    "lora": [                      // LoRA 어댑터 배열 (선택)
      {
        "name": String,
        "weight": Number
      }
    ]
  }
  ```

- **파싱 규칙**:
  - 알려진 필드만 추출 (위 8개 + lora 배열)
  - 알려지지 않은 필드는 무시 (경고 없음)
  - jsonRaw 필드에 원본 전체 JSON 문자열 저장 (나중에 새로운 필드 추가될 수 있으므로)
  - JSON 형식 오류 시: 파싱 실패 메시지 (줄/컬럼 번호 포함)

- **파싱 실패 처리**:
  ```
  에러 메시지: "JSON 파싱 실패: line 5, column 12 근처에서 예상하지 못한 토큰"
  UI 가이드: "JSON 구조를 확인하세요. 특별 문자('", 개행 등)가 제대로 escape되었는지 확인하세요."
  옵션: 수동 수정 또는 취소
  ```

- **타입 강제**: 파싱 후 다음 타입 변환 수행:
  - `seed`, `steps`, `cfg_scale`: Number
  - `size`: "1024x1024" 형식 정규화 (WxH)
  - `lora[i].weight`: Number 정규화

#### 1.3 메타데이터 매핑

업로드 모달의 추가 입력:

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| **제목** | Text | 선택 | 기본값: 원본 파일명 (확장자 제거) |
| **카테고리** | Select | **필수** | 드롭다운 선택 (고정 4종) |
| **태그** | Multi-Input | 선택 | 쉼표 또는 엔터로 추가, 자동 제안 |
| **핵심 키워드** | Checkbox + Text | 선택 | 체크박스 + 수동 입력 혼합 |

#### 1.4 저장소 트랜잭션

```javascript
// 저장 플로우 (원자성 보장)
transaction = db.transaction(['prompts', 'categories'], 'readwrite')
1. 이미지 Blob + 썸네일 저장
2. 메타데이터 저장 (parsed, jsonRaw, keywords 등)
3. 카테고리 ID 매핑 확인
4. 태그 배열 저장
5. createdAt, updatedAt 타임스탐프 기록

실패 시: 트랜잭션 롤백, 에러 토스트 표시
```

### 구현 파일

- 테스트: `tests/features/upload.test.js`
- UI: `js/ui/upload-modal.js`
- 로직: `js/features/upload.js`
- DB: `js/db/repository.js` (savePrompt)
- Util: `js/utils/parse.js`, `js/utils/image.js`

---

## F2: 카테고리 및 태그 시스템 (Must)

**우선순위**: P0 (Must)  
**의존성**: F1 (이미지 저장 후 분류)

### 목적

프롬프트 아카이브를 체계적으로 분류하고, 좌측 사이드바에서 빠르게 접근할 수 있는 계층적 네비게이션을 제공합니다.

### 상세 요구사항

#### 2.1 고정 카테고리 (4종)

기본값 (Seed Data):

| ID | 이름 | 설명 | 순서 |
|----|------|------|------|
| 1 | 실사(Photorealistic) | 현실적인 사진 스타일 | 1 |
| 2 | 3D/렌더(3D Render) | 3D 모델, 렌더링 스타일 | 2 |
| 3 | 인테리어(Interior) | 실내 공간, 인테리어 디자인 | 3 |
| 4 | 웹 UI(Web UI) | UI 디자인, 웹 인터페이스 | 4 |

#### 2.2 카테고리 CRUD

**생성(Create)**:
- 설정 페이지에서 "카테고리 추가" 버튼
- 입력: 카테고리명 (최대 50자)
- 자동: 새 ID 생성 (max(id) + 1), 순서는 자동으로 append

**읽기(Read)**:
- 좌측 사이드바: 모든 카테고리 나열 (순서 기준)
- 각 카테고리 옆에 이미지 개수 표시 (예: "실사 (24)")

**업데이트(Update)**:
- 설정 페이지에서 카테고리 편집 버튼
- 수정 가능: 이름, 순서 (드래그로 재정렬)
- 주의: 기존 이미지에 연결된 categoryId는 자동 유지

**삭제(Delete)**:
- 설정 페이지에서 카테고리 삭제 버튼
- 경고: "이 카테고리에 X개의 이미지가 있습니다. 계속하시겠습니까?"
- 선택지: "카테고리만 삭제 (이미지는 유지)", "전체 삭제 (이미지 포함)"

#### 2.3 자유 태그 시스템

**태그 입력**:
- 업로드 시 또는 상세 화면에서 입력 가능
- 형식: 쉼표(,) 또는 엔터(\n) 구분자
- 각 태그: 최대 30자, 소문자 자동 정규화, 특수문자 제거

**태그 자동 제안**:
- 입력 중 기존 태그 목록에서 자동 완성 (3글자 이상)
- 제안 목록: 최대 10개 (인기도 기준)
- 드롭다운에서 선택 또는 신규 입력 가능

**태그 저장**:
- prompts.tags: Array<String>
- 중복 제거 자동 (새로 추가되는 태그 중 기존 태그 제거)
- DB Index: `tags (multiEntry)` (다중 태그 필터링을 위해)

#### 2.4 좌측 사이드바 UI

**구조**:
```
┌─────────────────────┐
│   카테고리 섹션      │
├─────────────────────┤
│ ☑ 실사 (24)        │  ← 클릭 시 필터
│ ☐ 3D/렌더 (18)     │
│ ☐ 인테리어 (12)    │
│ ☐ 웹 UI (8)        │
├─────────────────────┤
│   태그 클라우드      │
├─────────────────────┤
│ style(18) portrait  │
│ (15) 8k(12)        │ ← 글자 크기 = 빈도
│ detailed(10)       │
│ portrait painting  │ ← 상위 20개만 표시
│ ...                │
└─────────────────────┘
```

**카테고리 필터**:
- 클릭 시 체크 표시, 해당 categoryId의 이미지만 우측 그리드에 표시
- 다중 선택 불가 (한 번에 1개 카테고리만)
- 다시 클릭하면 필터 해제

**태그 클라우드**:
- 상위 20개 태그 (빈도 기준)
- 폰트 크기 동적: (빈도 / max_빈도) * (max_size - min_size) + min_size
- 클릭 시 해당 태그로 필터링 (다중 선택 가능, AND 조합)
- 선택된 태그는 진하게 표시

#### 2.5 다중 태그 AND 필터링

예시:
```
선택된 태그: ["style", "portrait"]
결과: (tags 배열에 "style" 포함) AND (tags 배열에 "portrait" 포함) 이미지만
```

- DB 쿼리: `categories.getAll()` → filter → `tags.get(tag)` (Index 활용)
- 응답시간: < 100ms (1000개 이미지 기준)

### 구현 파일

- DB Schema: `js/db/schema.js` (categories, tags Index)
- Repository: `js/db/repository.js` (getCategoriesByFilter, getTagsByFrequency)
- UI: `js/ui/sidebar.js` (카테고리 + 태그 클라우드 렌더링)
- 기능: `js/features/category.js`, `js/features/tag.js`

---

## F3: 핵심 키워드 추출 및 복사 (Must - 핵심)

**우선순위**: P0 (Must)  
**의존성**: F1 (업로드 시 키워드 지정), F2 (저장 후 조회)

### 목적

프롬프트 텍스트에서 추출한 키워드를 체크박스로 선별하고, 저장된 키워드를 한 번에 또는 개별로 복사하여 재사용성을 극대화합니다.

### 상세 요구사항

#### 3.1 프롬프트 토큰화

**입력**: prompt 필드의 텍스트
```
"oil painting style, renaissance, soft lighting, 8k, highly detailed"
```

**토큰화 규칙**:
- 구분자: 쉼표(,), 세미콜론(;), 개행(\n) 중 하나 이상
- 각 토큰 양쪽 trim (공백 제거)
- 빈 토큰 제외 (연속 구분자 처리)
- 특수 가중치 표기 처리: `(weight:1.2)` 형식은 키워드 끝에 붙인 상태로 유지

**결과**:
```javascript
[
  "oil painting style",
  "renaissance",
  "soft lighting",
  "8k",
  "highly detailed"
]
```

**가중치 표기 예시**:
```
입력: "style (weight:1.2), portrait, 8k (weight:0.8)"
결과: [
  "style (weight:1.2)",
  "portrait",
  "8k (weight:0.8)"
]
// 가중치는 별도 처리 없음, 사용자가 필요시 유지
```

#### 3.2 업로드 시 키워드 지정

**업로드 모달 플로우**:

1. **자동 토큰화**:
   - JSON 파싱 완료 후, prompt 필드의 토큰 목록 자동 생성
   - UI: 체크박스 리스트 (각 토큰 옆에 체크박스)
   - 기본값: 체크 해제 (사용자가 선택)

2. **체크박스 선택**:
   ```
   ☑ oil painting style
   ☐ renaissance
   ☑ soft lighting
   ☑ 8k
   ☐ highly detailed
   ```

3. **수동 입력 추가**:
   - "또는 직접 입력" 텍스트 필드
   - 쉼표로 여러 키워드 입력 가능
   - 예: "masterpiece, award winning, hd"

4. **저장**:
   - 체크된 항목 + 직접 입력 항목 통합
   - 중복 제거
   - keywords 배열로 저장
   ```javascript
   keywords: [
     "oil painting style",
     "soft lighting",
     "8k",
     "masterpiece",
     "award winning",
     "hd"
   ]
   ```

#### 3.3 상세 화면에서 키워드 표시 및 복사

**키워드 칩 렌더링**:
```html
<div class="keywords-section">
  <h3>핵심 키워드</h3>
  <div class="keyword-chips">
    <span class="chip">oil painting style</span>
    <span class="chip">soft lighting</span>
    <span class="chip">8k</span>
    <!-- ... -->
  </div>
</div>
```

**버튼**:
```html
<button id="copy-keywords-all">핵심 키워드만 복사</button>
<button id="copy-json-all">전체 JSON 복사</button>
```

#### 3.4 복사 기능 구현

**전체 키워드 복사**:
- 동작: `keywords.join(", ")`
- 클립보드 복사: Clipboard API (`navigator.clipboard.writeText()`)
- Fallback (구형 브라우저): textarea 생성 → select() → execCommand('copy')
- 성공 토스트: "핵심 키워드가 복사되었습니다"
- 실패 토스트: "복사 실패. 수동으로 선택하세요"

**개별 키워드 복사**:
- 클릭 대상: 각 keyword 칩 요소
- 동작: 해당 키워드 문자열만 복사
- 성공 토스트: `"'8k' 복사됨"`

**전체 JSON 복사**:
- 동작: `JSON.stringify(parsed, null, 2)`
- 형식: 정렬된 JSON (들여쓰기 2칸)
- 성공 토스트: "JSON이 복사되었습니다"

#### 3.5 에러 처리

| 상황 | 처리 방법 |
|------|----------|
| 키워드 배열이 비어있음 | "지정된 핵심 키워드가 없습니다" 메시지, 복사 버튼 비활성화 |
| Clipboard API 지원 안 함 | Fallback 방식으로 자동 전환 |
| 매우 긴 키워드 (> 1000자) | 경고: "매우 긴 키워드가 포함되어 있습니다" (진행 가능) |

### 구현 파일

- Utility: `js/utils/tokenize.js` (토큰화 로직)
- Utility: `js/utils/clipboard.js` (복사 기능, fallback 포함)
- UI: `js/ui/detail-modal.js` (상세 화면 키워드 영역)
- 기능: `js/features/keywords.js`

---

## F4: 검색 (Should)

**우선순위**: P1 (Should)  
**의존성**: F1, F2 (최소 10개 이상 이미지 필요)

### 목적

키워드, 프롬프트 전체, 태그를 기반으로 빠르게 원하는 이미지를 검색합니다.

### 상세 요구사항

#### 4.1 검색 범위

| 범위 | 설명 | 우선순위 |
|------|------|---------|
| **프롬프트 전체** | jsonRaw 필드 전체 텍스트 (대소문자 무시) | P0 |
| **핵심 키워드** | keywords 배열 (정확 일치 또는 부분 일치) | P0 |
| **태그** | tags 배열 | P0 |
| **제목** | title 필드 | P1 |

#### 4.2 검색 입력 및 실행

**검색 필드**:
- 위치: 상단 헤더 (고정)
- 플레이스홀더: "프롬프트, 키워드, 태그 검색..."
- 입력 시: 실시간 검색 (500ms 디바운싱 후)
- 엔터 키: 즉시 검색 실행

**검색 로직**:
```javascript
function search(query) {
  const lowerQuery = query.toLowerCase().trim()
  if (lowerQuery.length < 1) return all  // 빈 검색 = 전체 표시
  
  return prompts.filter(p => 
    p.jsonRaw.toLowerCase().includes(lowerQuery) ||
    p.keywords.some(k => k.toLowerCase().includes(lowerQuery)) ||
    p.tags.some(t => t.toLowerCase().includes(lowerQuery)) ||
    p.title.toLowerCase().includes(lowerQuery)
  )
}
```

#### 4.3 필터 조합

**AND 조합**:
- 카테고리 필터 + 검색어
- 태그 필터 + 검색어
- 카테고리 + 태그 + 검색어

예시:
```
카테고리: "실사(1)"
태그 선택: ["style", "portrait"]
검색어: "8k"

결과: (categoryId=1) AND ("style" in tags AND "portrait" in tags) AND (includes "8k")
```

#### 4.4 결과 표시 및 정렬

**결과 수**:
- 상단에 결과 수 표시: "8k 검색 결과 (12개)"
- 검색 조건 요약: "실사 + style, portrait 태그 + '8k' 검색"

**정렬 옵션**:

| 정렬 | 기준 | 기본값 |
|-----|------|--------|
| 최신순 | createdAt 내림차순 | ✓ |
| 오래된순 | createdAt 오름차순 | |
| 이름순(A-Z) | title 알파벳 오름차순 | |
| 유사도순 | 검색어와의 일치 점수 내림차순 | |

**유사도 점수 계산**:
```javascript
score = 0
if (title 정확 일치) score += 100
if (keyword 정확 일치) score += 50
if (keyword 부분 일치) score += 25
if (tag 정확 일치) score += 10
if (prompt 포함) score += 1
```

#### 4.5 응답시간

- 100개 이미지: < 500ms
- 1000개 이미지: < 1000ms
- 최적화: IndexedDB 인덱스 활용

### 구현 파일

- Utility: `js/utils/search.js` (검색 로직, 유사도 계산)
- DB: `js/db/repository.js` (getPromptsBySearch)
- UI: `js/ui/search-bar.js`
- 기능: `js/features/search.js`

---

## F5: JSON 내보내기/가져오기 (Should)

**우선순위**: P1 (Should)  
**의존성**: F1 (최소 1개 이상 이미지)

### 목적

전체 아카이브를 JSON 파일로 백업하여 로컬에 저장하고, 나중에 복원하거나 다른 기기로 옮길 수 있습니다.

### 상세 요구사항

#### 5.1 Export (내보내기)

**설정 페이지 UI**:
```
[ Export 아카이브 ]
라디오 버튼:
  ○ 메타데이터만 (경량)
  ● 이미지 포함 (썸네일)

[ Export 시작 ] 버튼
```

**Export 결과물 구조**:

```javascript
{
  "version": "1.0",
  "exportedAt": "2026-04-24T10:30:00Z",
  "schema_version": 1,
  "totalItems": 42,
  "categories": [
    {
      "id": 1,
      "name": "실사(Photorealistic)",
      "order": 1
    },
    // ...
  ],
  "prompts": [
    {
      "id": 1,
      "title": "img_001",
      "jsonRaw": "{\"prompt\": \"oil painting...\", ...}",
      "parsed": {
        "prompt": "oil painting style, renaissance, soft lighting",
        "negative_prompt": "blurry, low quality",
        "seed": 123456,
        "model": "midjourney",
        "sampler": "K_EULER",
        "steps": 50,
        "cfg_scale": 7.5,
        "size": "1024x1024",
        "lora": [{"name": "detail_enhancer", "weight": 0.8}]
      },
      "categoryId": 1,
      "tags": ["style", "portrait"],
      "keywords": ["oil painting", "8k", "detailed"],
      "createdAt": 1708696200000,
      "updatedAt": 1708696200000,
      "imageThumbnail": "data:image/png;base64,iVBORw0KGgoAAAANS..." // 메타데이터만인 경우 제외
    },
    // ...
  ]
}
```

**파일명**:
- 형식: `prompt-vault-export-[YYYY-MM-DD-HHmmss].json`
- 예: `prompt-vault-export-2026-04-24-103000.json`

**진행률 표시**:
- 진행률 바 UI (0% → 100%)
- "42개 항목 내보내기 중... (약 5초)"

**완료 후**:
- 토스트: "아카이브 내보내기 완료 (42개, 3.5MB)"
- 다운로드 링크 또는 자동 다운로드

#### 5.2 Import (가져오기)

**설정 페이지 UI**:
```
[ Import 아카이브 ]
파일 선택: <input type="file" accept=".json">

병합 전략 선택:
  ○ 덮어쓰기 (동일 ID 항목은 Import 파일로 교체)
  ● 스킵 (동일 ID 항목은 기존 데이터 유지)

[ Import 시작 ] 버튼
```

**Import 로직**:

1. **파일 검증**:
   - 파일 형식: JSON 유효성 확인
   - version 필드: "1.0" 일치 확인 (하위 호환성 고려)
   - schema_version: 1 확인

2. **병합 전략**:
   - **덮어쓰기**: `prompts.put(item)` (기존 ID 항목 교체)
   - **스킵**: 기존 ID 확인 후 없는 항목만 추가

3. **카테고리 병합**:
   - Import 파일의 categories를 기존 categories와 병합
   - 같은 name의 카테고리는 기존 id 유지
   - 새로운 카테고리는 새 id 할당

4. **이미지 저장**:
   - imageThumbnail이 Base64인 경우: Blob으로 변환 후 저장
   - 손상된 이미지는 스킵 (경고 표시)

5. **진행률**:
   - "42개 항목 병합 중... (약 8초)"

**완료 후**:
- 토스트: "42개 항목 병합 완료 (중복 3개 스킵됨)"
- 메인 대시보드로 자동 리다이렉트
- 새로운 카테고리/태그/이미지 즉시 반영

#### 5.3 Import 실패 처리

| 오류 | 처리 방법 |
|------|---------|
| Invalid JSON | "유효하지 않은 JSON 파일입니다" |
| version != "1.0" | "지원되지 않는 버전입니다" |
| schema_version != 1 | "스키마 버전이 일치하지 않습니다" |
| 손상된 항목 | "X개 항목을 건너뛰었습니다 (손상됨)" |
| 전체 실패 | Import 롤백 (기존 데이터 변경 없음) |

#### 5.4 대용량 처리

- 1000개 이상 항목: 청크 처리 (100개씩 배치)
- 메모리 누수 방지: 진행 중 오래된 데이터 해제
- 취소 기능: Import 중 "취소" 버튼 제공 (롤백 후 중단)

### 구현 파일

- Utility: `js/utils/import-export.js` (export, import 로직)
- UI: `js/ui/settings-page.js` (Export/Import 버튼)
- DB: `js/db/repository.js` (bulk 작업)

---

## F6: 유사 이미지 추천 (Should)

**우선순위**: P2 (Should)  
**의존성**: F1, F3 (최소 5개 이상 이미지, keywords 지정 필수)

### 목적

현재 이미지와 유사한 분위기의 과거 작업을 자동으로 추천하여 디자인 영감 및 프롬프트 참고를 지원합니다.

### 상세 요구사항

#### 6.1 유사도 계산: Jaccard 유사도

**공식**:
```
Jaccard(A, B) = |A ∩ B| / |A ∪ B|
```

**예시**:
```
현재 이미지 ID=42:
  categoryId = 1 (실사)
  keywords = ["oil painting", "portrait", "8k", "detailed"]

비교 대상 ID=10:
  categoryId = 1
  keywords = ["oil painting", "portrait"]
  
Jaccard = |{oil, portrait}| / |{oil, portrait, 8k, detailed}|
        = 2 / 4 = 0.5 (50%)

비교 대상 ID=15:
  categoryId = 2 (다른 카테고리)
  keywords = ["8k", "painting"]
  
Jaccard = |{8k}| / |{oil, portrait, 8k, detailed, painting}|
        = 1 / 5 = 0.2 (20%)
```

#### 6.2 추천 대상 선정

**필터 조건**:
1. **같은 카테고리**: `categoryId == 현재 이미지 categoryId`
2. **다른 이미지**: `id != 현재 이미지 id`
3. **키워드 지정**: `keywords.length > 0` (keywords가 비어있으면 제외)

**상위 선택**:
- 유사도 내림차순 정렬
- 상위 5개 반환
- 유사도 >= 0.1 (10% 이상만)

#### 6.3 추천 목록 UI

**상세 화면 하단**:
```html
<section class="similar-section">
  <h3>비슷한 프롬프트 (같은 카테고리)</h3>
  <div class="similar-grid">
    <!-- 각 추천 항목 -->
    <div class="similar-item" data-id="10">
      <img src="thumbnail" alt="img_010">
      <p class="title">img_010</p>
      <p class="score">유사도 50%</p>
    </div>
    <!-- ... -->
  </div>
</section>
```

**항목별 정보**:
- 썸네일 (100x100px)
- 제목 (title)
- 유사도 점수 (%)
- 호버 시: Jaccard 계산에 사용된 공통 키워드 표시 (tooltip)
  - "공통 키워드: oil painting, 8k"

#### 6.4 추천 없음 처리

**상황 1**: 같은 카테고리의 다른 이미지가 없음
```
메시지: "비슷한 프롬프트가 없습니다"
제안: "전체 아카이브에서 비슷한 이미지 검색 (다른 카테고리)"
```

**상황 2**: 같은 카테고리 이미지 있으나 키워드 일치 없음
```
메시지: "키워드로 추천할 이미지가 없습니다"
대체: 같은 카테고리의 최신 3개 항목 표시
```

**상황 3**: 현재 이미지의 keywords가 비어있음
```
메시지: "핵심 키워드를 지정하면 유사 이미지를 추천받을 수 있습니다"
버튼: "키워드 수정" (상세 화면의 수정 모드로 전환)
```

#### 6.5 성능 최적화

- **캐싱**: 마지막 계산 시간 기록, 10분 이내 재요청 시 캐시 사용
- **백그라운드 계산**: 상세 화면 로딩 중 유사도 계산 (UI 블로킹 없음)
- **응답시간**: < 200ms (1000개 이미지 기준)

### 구현 파일

- Utility: `js/utils/similarity.js` (Jaccard 유사도 계산)
- DB: `js/db/repository.js` (getSimilarPrompts)
- UI: `js/ui/detail-modal.js` (유사 섹션)

---

## 제외 기능 목록

### 배제된 기능 및 이유

| 기능 | 이유 |
|------|------|
| **인증/다중 사용자** | 단일 관리자용, IndexedDB 로컬 저장만 필요 |
| **팀 공유/클라우드 동기화** | 개인 아카이브, 비용/복잡도 증가 |
| **LLM 기반 자동 키워드 추출** | 외부 API 의존, 오프라인 환경 미지원 |
| **서버/백엔드** | 정적 호스팅, 배포 단순성 |
| **이미지 생성 기능** | 저장소 역할만 수행, 외부 API 호출 불가 |
| **고급 분석 (통계, 트렌드)** | MVP 범위 외, 추후 추가 가능 |
| **프롬프트 버전 관리** | 초기 구현 복잡도, 필요시 추후 추가 |
| **협업 주석 (comment)** | 단일 사용자 |
| **모바일 앱** | 웹 기반, 대시보드 UI (마우스/키보드 기반) |
| **실시간 동기화** | 로컬 저장만 필요 |

---

## 우선순위 및 구현 순서

```
Phase 1 (F1, F2, F3 - Must, 2주):
  ├── F1: 업로드 및 데이터 매핑
  ├── F2: 카테고리/태그 시스템
  └── F3: 핵심 키워드 추출 및 복사

Phase 2 (UI 화면, 1주):
  ├── 메인 대시보드
  ├── 업로드 모달
  ├── 상세 모달
  └── 설정 페이지

Phase 3 (F4, F5, F6 - Should, 1주):
  ├── F4: 검색 및 필터링
  ├── F5: Import/Export
  └── F6: 유사 이미지 추천
```

---

## 문서 관리

| 항목 | 값 |
|------|-----|
| **작성자** | Documentation Specialist |
| **작성일** | 2026-04-24 |
| **버전** | 1.0 |
| **총 기능** | 6개 (F1~F6) |
| **상태** | 승인됨 |
