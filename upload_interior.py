import requests
import json
import os
import random

API_URL = "http://suji.dothome.co.kr/image_prompt/api/prompts.php"
PWD = "114+korea"

images = [
    r"C:\Users\kim11\.gemini\antigravity\brain\55b132d8-de17-4f0b-a4e2-08758a5eab8a\interior_1_1777018710518.png",
    r"C:\Users\kim11\.gemini\antigravity\brain\55b132d8-de17-4f0b-a4e2-08758a5eab8a\interior_2_1777018727545.png"
]

prompts = [
    {
        "title": "모던 미니멀리스트 거실",
        "text": "A stunning modern minimalist living room interior design, large floor-to-ceiling windows, bright natural sunlight, minimal furniture, creamy white and beige tones, indoor plants, realistic, 8k resolution, architectural photography",
        "tags": ["인테리어", "모던", "거실", "미니멀리즘"]
    },
    {
        "title": "코지 보헤미안 침실",
        "text": "Cozy bohemian bedroom interior, warm fairy lights, macrame wall hanging, lots of green plants, sunlight filtering through linen curtains, aesthetic, octane render, highly detailed",
        "tags": ["인테리어", "침실", "보헤미안", "코지"]
    },
    {
        "title": "인더스트리얼 로프트 아파트",
        "text": "Industrial loft apartment interior, exposed brick walls, high ceilings, large metal windows, vintage leather sofa, warm tungsten lighting, cinematic mood, hyper-realistic",
        "tags": ["인테리어", "로프트", "인더스트리얼", "거실"]
    },
    {
        "title": "스칸디나비아 스타일 주방",
        "text": "Bright Scandinavian kitchen interior, light oak wood cabinets, white marble countertop, morning sunlight, minimal styling, clean and fresh, 3ds max, corona render",
        "tags": ["인테리어", "주방", "스칸디나비아", "우드톤"]
    },
    {
        "title": "사이버펑크 네온 룸",
        "text": "Futuristic cyberpunk gamer room interior, dark walls, neon purple and pink led strips, high-end PC setup, large monitors, city view through window at night, highly detailed, unreal engine 5",
        "tags": ["인테리어", "사이버펑크", "게이밍룸", "네온"]
    },
    {
        "title": "재팬디 스타일 티 룸",
        "text": "Japandi style interior design, traditional Japanese tea room meets Scandinavian minimalism, tatami mats, low wooden table, shoji screens, soft diffused natural light, zen atmosphere",
        "tags": ["인테리어", "재팬디", "티룸", "미니멀"]
    },
    {
        "title": "럭셔리 펜트하우스 욕실",
        "text": "Ultra luxury penthouse bathroom interior, freestanding marble bathtub, panoramic city skyline view at sunset, golden fixtures, dark sleek stone tiles, architectural digest style",
        "tags": ["인테리어", "욕실", "럭셔리", "펜트하우스"]
    },
    {
        "title": "미드센추리 모던 홈 오피스",
        "text": "Mid-century modern home office interior, walnut wood desk, classic Eames chair, abstract art on wall, vintage rug, natural lighting, elegant workspace, photorealistic",
        "tags": ["인테리어", "홈오피스", "미드센추리", "작업실"]
    },
    {
        "title": "러스틱 우드 캐빈 거실",
        "text": "Rustic winter cabin living room interior, roaring stone fireplace, thick cozy blankets, heavy timber beams, snowy forest view outside, warm and inviting atmosphere, hyper-detailed",
        "tags": ["인테리어", "캐빈", "벽난로", "겨울"]
    },
    {
        "title": "지중해풍 빌라 파티오",
        "text": "Mediterranean villa patio interior, whitewashed walls, terracotta tiles, archways looking out to the blue ocean, Bougainvillea flowers, sunny bright summer day, vacation vibes",
        "tags": ["인테리어", "지중해풍", "테라스", "오션뷰"]
    }
]

for i, p in enumerate(prompts):
    img_path = images[i % 2]
    
    # JSON 프롬프트 생성 (형식 맞춤)
    json_prompt = {
        "prompt": p["text"],
        "negative_prompt": "people, human, ugly, messy, distorted perspective, bad lighting",
        "model": "SDXL 1.0",
        "sampler": "DPM++ 2M Karras",
        "steps": random.randint(30, 40),
        "cfg_scale": round(random.uniform(5.5, 7.5), 1),
        "size": "1024x1024"
    }
    
    # 서버로 보낼 data JSON 문자열
    payload_data = {
        "title": p["title"],
        "categoryId": 3, # 인테리어(Interior) 카테고리
        "jsonRaw": json.dumps(json_prompt, indent=2),
        "parsed": json_prompt,
        "tags": p["tags"],
        "keywords": p["tags"] + ["interior design", "8k", "photorealistic"],
        "mimeType": "image/png"
    }
    
    with open(img_path, 'rb') as f:
        files = {
            'image': (os.path.basename(img_path), f, 'image/png'),
            'thumbnail': (os.path.basename(img_path), open(img_path, 'rb'), 'image/png')
        }
        
        data = {
            'pwd': PWD,
            'data': json.dumps(payload_data)
        }
        
        headers = {
            'X-Admin-Pwd': PWD
        }
        
        try:
            print(f"[{i+1}/10] {p['title']} 업로드 중...")
            r = requests.post(API_URL, files=files, data=data, headers=headers)
            print(r.text)
        except Exception as e:
            print("Error:", e)
        
        files['thumbnail'][1].close()

print("인테리어 프롬프트 10개 업로드 완료!")
