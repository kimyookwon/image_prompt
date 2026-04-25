import { savePrompt } from '../db/repository.js'

const SAMPLE_PROMPTS = [
  'oil painting style, renaissance, soft lighting, 8k, highly detailed, masterpiece',
  'photorealistic portrait, studio lighting, sharp focus, bokeh, award winning',
  'cinematic shot, dramatic lighting, golden hour, depth of field, 4k',
  'watercolor illustration, pastel colors, dreamy atmosphere, artistic',
  'minimalist design, clean lines, white background, product photography',
  'fantasy landscape, magical forest, ethereal light, concept art, epic',
  'neon cyberpunk city, rain, reflections, futuristic, blade runner style',
  'vintage film photography, grain, warm tones, nostalgic, 35mm',
  'hyperrealistic skin texture, freckles, natural light, close up portrait',
  'abstract expressionism, bold colors, dynamic brushstrokes, modern art',
]

const MODELS = ['midjourney-v6', 'stable-diffusion-xl', 'dall-e-3', 'midjourney-v5']
const SAMPLERS = ['K_EULER', 'DPM++ 2M Karras', 'DDIM', 'Euler a']
const CATEGORIES = [1, 2, 3, 4]
const TAGS_POOL = [
  'style', 'portrait', '8k', 'detailed', 'lighting', 'cinematic',
  'realistic', 'artistic', 'dark', 'bright', 'colorful', 'minimal',
  'fantasy', 'scifi', 'vintage', 'modern', 'abstract',
]

/**
 * 브라우저 콘솔에서 호출하여 더미 데이터를 생성한다.
 * 예) import('/js/utils/demo-data.js').then(m => m.generateDemoData(50))
 *
 * @param {number} count  생성할 항목 수 (기본값 20)
 * @returns {Promise<void>}
 */
export async function generateDemoData(count = 20) {
  console.log(`더미 데이터 ${count}개 생성 시작...`)

  // 1x1 투명 PNG blob (실제 이미지 대신 사용)
  const canvas = document.createElement('canvas')
  canvas.width = 300
  canvas.height = 300
  const ctx = canvas.getContext('2d')

  for (let i = 0; i < count; i++) {
    const promptText = SAMPLE_PROMPTS[i % SAMPLE_PROMPTS.length]
    const model = MODELS[i % MODELS.length]
    const sampler = SAMPLERS[i % SAMPLERS.length]

    // 랜덤 배경색 썸네일
    const hue = Math.round((i / count) * 360)
    ctx.fillStyle = `hsl(${hue}, 60%, 40%)`
    ctx.fillRect(0, 0, 300, 300)
    ctx.fillStyle = 'rgba(255,255,255,0.15)'
    ctx.font = '80px serif'
    ctx.textAlign = 'center'
    ctx.fillText('🖼', 150, 180)

    const thumbBlob = await new Promise((res) => canvas.toBlob(res, 'image/webp', 0.7))

    const tags = TAGS_POOL
      .slice(i % TAGS_POOL.length, (i % TAGS_POOL.length) + 3)
      .concat(TAGS_POOL.slice(0, i % 2))

    const keywords = promptText.split(',').slice(0, 4).map((k) => k.trim())

    const parsed = {
      prompt: promptText,
      negative_prompt: 'blurry, low quality, distorted',
      seed: Math.floor(Math.random() * 999999),
      model,
      sampler,
      steps: 20 + (i % 30),
      cfg_scale: 6 + (i % 5) * 0.5,
      size: i % 2 === 0 ? '1024x1024' : '768x1024',
    }

    await savePrompt({
      title: `demo_${String(i + 1).padStart(3, '0')}`,
      jsonRaw: JSON.stringify(parsed),
      parsed,
      categoryId: CATEGORIES[i % CATEGORIES.length],
      tags: [...new Set(tags)],
      keywords,
      imageBlob:      thumbBlob,
      imageThumbnail: thumbBlob,
      mimeType: 'image/webp',
    })

    if ((i + 1) % 10 === 0) console.log(`  ${i + 1}/${count} 완료`)
  }

  console.log(`✅ 더미 데이터 ${count}개 생성 완료. 페이지를 새로고침하세요.`)
}
