import requests
import json
import os
import random

API_URL_CAT = "http://suji.dothome.co.kr/image_prompt/api/categories.php"
API_URL_PROMPT = "http://suji.dothome.co.kr/image_prompt/api/prompts.php"
PWD = "114+korea"
HEADERS = {'X-Admin-Pwd': PWD}

def get_or_create_category(name, order):
    # Get categories
    r = requests.get(API_URL_CAT)
    cats = r.json().get('data', [])
    for c in cats:
        if c['name'] == name:
            return c['id']
    
    # Create
    res = requests.post(API_URL_CAT, json={"name": name, "order": order, "pwd": PWD}, headers=HEADERS)
    return res.json().get('id')

cat_anime_id = get_or_create_category("애니/일러스트(Anime)", 5)
cat_concept_id = get_or_create_category("풍경/컨셉 아트(Concept Art)", 6)
cat_product_id = get_or_create_category("제품/로고(Product & Logo)", 7)

print("Categories created/found:", cat_anime_id, cat_concept_id, cat_product_id)

images = [
    r"C:\Users\kim11\.gemini\antigravity\brain\55b132d8-de17-4f0b-a4e2-08758a5eab8a\anime_style_1777019007049.png",
    r"C:\Users\kim11\.gemini\antigravity\brain\55b132d8-de17-4f0b-a4e2-08758a5eab8a\concept_art_1777019020696.png"
]

prompts = [
    {
        "title": "지브리 스타일 판타지 숲",
        "text": "Anime style illustration, beautiful girl, long silver hair, glowing blue eyes, magical fantasy forest background, fireflies, highly detailed, Studio Ghibli style, vibrant colors",
        "tags": ["애니", "일러스트", "지브리", "판타지"],
        "cat_id": cat_anime_id,
        "img": images[0]
    },
    {
        "title": "사이버펑크 네온 애니메이션",
        "text": "Cyberpunk anime boy, futuristic city, neon signs, rainy street, katana, Makoto Shinkai style, breathtaking sky, 8k resolution, detailed anime background",
        "tags": ["애니", "사이버펑크", "소년", "네온"],
        "cat_id": cat_anime_id,
        "img": images[0]
    },
    {
        "title": "에픽 공상과학 떠다니는 도시",
        "text": "Epic sci-fi concept art, gigantic floating futuristic city in the clouds, spaceships flying, sunset lighting, cinematic, masterpiece, highly detailed, digital painting",
        "tags": ["컨셉아트", "SF", "미래도시", "우주선"],
        "cat_id": cat_concept_id,
        "img": images[1]
    },
    {
        "title": "포스트 아포칼립스 폐허",
        "text": "Post-apocalyptic overgrown city ruins, nature reclaiming skyscrapers, beautiful sunlight filtering through trees, cinematic concept art, Greg Rutkowski style, trending on ArtStation",
        "tags": ["컨셉아트", "아포칼립스", "폐허", "자연"],
        "cat_id": cat_concept_id,
        "img": images[1]
    },
    {
        "title": "미니멀리스트 뷰티 제품 목업",
        "text": "A minimal cosmetic product mockup, glass bottle on a marble podium, soft pastel pink background, harsh studio lighting, hyper-realistic, commercial product photography",
        "tags": ["제품디자인", "목업", "코스메틱", "미니멀"],
        "cat_id": cat_product_id,
        "img": images[0] # 재사용
    },
    {
        "title": "퓨처리스틱 투명 스마트폰",
        "text": "Close-up of a futuristic transparent smartphone, glowing UI holographic display, floating in dark studio, sleek modern design, highly detailed tech product rendering",
        "tags": ["제품디자인", "스마트폰", "IT기기", "홀로그램"],
        "cat_id": cat_product_id,
        "img": images[1] # 재사용
    }
]

for i, p in enumerate(prompts):
    json_prompt = {
        "prompt": p["text"],
        "model": "Midjourney V6" if "concept" in p["tags"] else "Niji Journey 5",
        "size": "16:9" if "concept" in p["tags"] else "4:5"
    }
    
    payload_data = {
        "title": p["title"],
        "categoryId": p["cat_id"],
        "jsonRaw": json.dumps(json_prompt, indent=2),
        "parsed": json_prompt,
        "tags": p["tags"],
        "keywords": p["tags"] + ["trending", "masterpiece"],
        "mimeType": "image/png"
    }
    
    with open(p["img"], 'rb') as f:
        files = {
            'image': (os.path.basename(p["img"]), f, 'image/png'),
            'thumbnail': (os.path.basename(p["img"]), open(p["img"], 'rb'), 'image/png')
        }
        
        data = {
            'pwd': PWD,
            'data': json.dumps(payload_data)
        }
        
        try:
            print(f"[{i+1}/{len(prompts)}] {p['title']} 업로드 중...")
            r = requests.post(API_URL_PROMPT, files=files, data=data, headers=HEADERS)
            print(r.text)
        except Exception as e:
            print("Error:", e)
        
        files['thumbnail'][1].close()

print("최신 카테고리 생성 및 프롬프트 추가 완료!")
