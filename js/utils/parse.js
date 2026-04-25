const KNOWN_FIELDS = ['prompt', 'negative_prompt', 'seed', 'model', 'sampler', 'steps', 'cfg_scale', 'size', 'lora']

/**
 * JSON 문자열 또는 순수 텍스트 프롬프트를 파싱하여 known fields를 추출한다.
 * JSON 파싱 실패 시 입력 전체를 prompt 텍스트로 간주하고 자동 변환한다.
 * @param {string} rawText
 * @returns {{ ok: true, parsed: object, jsonRaw: string, autoConverted?: boolean }
 *          | { ok: false, error: string }}
 */
export function parsePromptJson(rawText) {
  let obj
  let autoConverted = false

  try {
    obj = JSON.parse(rawText)
  } catch (_e) {
    // JSON 파싱 실패 → 순수 텍스트 프롬프트로 자동 변환
    const trimmed = rawText.trim()
    if (!trimmed) return { ok: false, error: '내용을 입력해주세요.' }

    obj = { prompt: trimmed }
    autoConverted = true
  }

  if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) {
    return { ok: false, error: 'JSON 최상위는 객체여야 합니다.' }
  }

  const parsed = {}
  KNOWN_FIELDS.forEach((key) => {
    if (key in obj) {
      parsed[key] = obj[key]
    }
  })

  // 타입 강제 변환
  if ('seed' in parsed)      parsed.seed      = Number(parsed.seed) || null
  if ('steps' in parsed)     parsed.steps     = Number(parsed.steps) || null
  if ('cfg_scale' in parsed) parsed.cfg_scale = Number(parsed.cfg_scale) || null
  if ('size' in parsed)      parsed.size      = normalizeSize(parsed.size)
  if ('lora' in parsed && Array.isArray(parsed.lora)) {
    parsed.lora = parsed.lora.map((l) => ({
      name:   String(l.name || ''),
      weight: Number(l.weight) || 0,
    }))
  }

  // autoConverted 시 jsonRaw는 변환된 JSON 형식으로 저장
  const finalRaw = autoConverted ? JSON.stringify(obj) : rawText
  return { ok: true, parsed, jsonRaw: finalRaw, autoConverted }
}

function normalizeSize(size) {
  if (typeof size !== 'string') return String(size)
  const match = size.match(/(\d+)\s*[xX×]\s*(\d+)/)
  if (match) return `${match[1]}x${match[2]}`
  return size
}
