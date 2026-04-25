import requests
import json
import os

API_URL_CAT = "http://suji.dothome.co.kr/image_prompt/api/categories.php"
API_URL_PROMPT = "http://suji.dothome.co.kr/image_prompt/api/prompts.php"
PWD = "114+korea"
HEADERS = {'X-Admin-Pwd': PWD}

def get_or_create_category(name, order):
    r = requests.get(API_URL_CAT)
    cats = r.json().get('data', [])
    for c in cats:
        if c['name'] == name:
            return c['id']
    res = requests.post(API_URL_CAT, json={"name": name, "order": order, "pwd": PWD}, headers=HEADERS)
    return res.json().get('id')

# Create Expert Categories
categories = {
    "타이포그래피(Typography)": get_or_create_category("타이포그래피(Typography)", 8),
    "건축/파라메트릭(Architecture)": get_or_create_category("건축/파라메트릭(Architecture)", 9),
    "픽셀 아트/레트로(Pixel Art)": get_or_create_category("픽셀 아트/레트로(Pixel Art)", 10),
    "다이컷 스티커(Stickers)": get_or_create_category("다이컷 스티커(Stickers)", 11),
    "타투 도안(Tattoo Design)": get_or_create_category("타투 도안(Tattoo Design)", 12)
}

images = [
    r"C:\Users\kim11\.gemini\antigravity\brain\55b132d8-de17-4f0b-a4e2-08758a5eab8a\typography_art_1777019183413.png",
    r"C:\Users\kim11\.gemini\antigravity\brain\55b132d8-de17-4f0b-a4e2-08758a5eab8a\pixel_art_isometric_1777019195968.png"
]

prompts = [
    # 1. 타이포그래피
    {
        "title": "네온 정글 타이포그래피 'CREATE'",
        "text": "Amazing typography art, the word 'CREATE' made of glowing neon tubes intertwined with tropical jungle plants, cinematic lighting, 3d render, bold colors",
        "tags": ["타이포그래피", "네온", "텍스트아트", "3D"],
        "cat_id": categories["타이포그래피(Typography)"],
        "img": images[0]
    },
    {
        "title": "빈티지 레터프레스 로고",
        "text": "Vintage letterpress typography of the word 'COFFEE', printed on rough textured craft paper, ink bleed, high resolution, macro photography",
        "tags": ["타이포그래피", "빈티지", "로고", "매크로"],
        "cat_id": categories["타이포그래피(Typography)"],
        "img": images[0]
    },
    # 2. 건축/파라메트릭
    {
        "title": "자하 하디드 스타일 퓨처리스틱 뮤지엄",
        "text": "Zaha Hadid style architecture, futuristic museum building, parametric flowing lines, white concrete and glass, sunset reflections, hyper-realistic, architectural photography",
        "tags": ["건축", "파라메트릭", "미래주의", "외관"],
        "cat_id": categories["건축/파라메트릭(Architecture)"],
        "img": images[0]
    },
    {
        "title": "바이오필릭 디자인 인테리어",
        "text": "Biophilic architecture interior, modern library blending with nature, huge indoor trees, natural sunlight streaming through glass ceiling, sustainable design, 8k",
        "tags": ["건축", "바이오필릭", "인테리어", "자연친화"],
        "cat_id": categories["건축/파라메트릭(Architecture)"],
        "img": images[0]
    },
    # 3. 픽셀 아트
    {
        "title": "아이소메트릭 마법 포션 상점",
        "text": "Isometric pixel art, cozy little magical potion shop, detailed sprite, 16-bit, vibrant colors, stardew valley style, white background",
        "tags": ["픽셀아트", "아이소메트릭", "게임에셋", "레트로"],
        "cat_id": categories["픽셀 아트/레트로(Pixel Art)"],
        "img": images[1]
    },
    {
        "title": "사이버펑크 골목길 픽셀 배경",
        "text": "Pixel art background, cyberpunk alleyway, glowing vending machines, rain puddles, neon reflections, highly detailed 32-bit style, aesthetic",
        "tags": ["픽셀아트", "사이버펑크", "배경", "레트로"],
        "cat_id": categories["픽셀 아트/레트로(Pixel Art)"],
        "img": images[1]
    },
    # 4. 다이컷 스티커
    {
        "title": "카와이 동물 스티커 팩",
        "text": "Die-cut sticker design, cute kawaii Shiba Inu drinking boba tea, thick white border, flat vector illustration, pastel colors, plain background",
        "tags": ["스티커", "일러스트", "카와이", "벡터"],
        "cat_id": categories["다이컷 스티커(Stickers)"],
        "img": images[1]
    },
    {
        "title": "홀로그래픽 사이버펑크 스컬 스티커",
        "text": "Die-cut sticker, holographic foil effect, cyberpunk glowing skull with roses, detailed vector art, thick white border, isolated on grey background",
        "tags": ["스티커", "사이버펑크", "홀로그램", "해골"],
        "cat_id": categories["다이컷 스티커(Stickers)"],
        "img": images[0]
    },
    # 5. 타투 도안
    {
        "title": "미니멀 파인라인 기하학 타투",
        "text": "Minimalist fine line tattoo design, geometric shapes intersecting with a delicate crescent moon, black ink, clean white background, elegant stencil",
        "tags": ["타투", "파인라인", "도안", "미니멀"],
        "cat_id": categories["타투 도안(Tattoo Design)"],
        "img": images[1]
    },
    {
        "title": "네오 트래디셔널 늑대 타투",
        "text": "Neo-traditional tattoo design, fierce wolf head surrounded by red peonies, bold black outlines, rich saturated colors, vintage style flash art, white background",
        "tags": ["타투", "네오트래디셔널", "늑대", "일러스트"],
        "cat_id": categories["타투 도안(Tattoo Design)"],
        "img": images[0]
    }
]

for i, p in enumerate(prompts):
    json_prompt = {
        "prompt": p["text"],
        "model": "Midjourney V6",
        "aspect_ratio": "1:1" if "Sticker" in p["tags"] else "16:9"
    }
    
    payload_data = {
        "title": p["title"],
        "categoryId": p["cat_id"],
        "jsonRaw": json.dumps(json_prompt, indent=2),
        "parsed": json_prompt,
        "tags": p["tags"],
        "keywords": p["tags"] + ["Midjourney V6", "Trending"],
        "mimeType": "image/png"
    }
    
    with open(p["img"], 'rb') as f:
        files = {
            'image': (os.path.basename(p["img"]), f, 'image/png'),
            'thumbnail': (os.path.basename(p["img"]), open(p["img"], 'rb'), 'image/png')
        }
        data = {'pwd': PWD, 'data': json.dumps(payload_data)}
        
        try:
            print(f"[{i+1}/{len(prompts)}] {p['title']} 업로드 중...")
            r = requests.post(API_URL_PROMPT, files=files, data=data, headers=HEADERS)
        except Exception as e:
            print("Error:", e)
        
        files['thumbnail'][1].close()

print("전문가 레벨 카테고리 및 프롬프트 추가 완료!")
