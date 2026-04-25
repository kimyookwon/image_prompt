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

# Create Expert Categories V3
categories = {
    "아이소메트릭 디오라마(Diorama)": get_or_create_category("아이소메트릭 디오라마(Diorama)", 18),
    "이중 노출(Double Exposure)": get_or_create_category("이중 노출(Double Exposure)", 19),
    "타로카드/오컬트(Tarot Art)": get_or_create_category("타로카드/오컬트(Tarot Art)", 20),
    "전자현미경/매크로(Microscopy)": get_or_create_category("전자현미경/매크로(Microscopy)", 21),
    "사이키델릭 아트(Psychedelic)": get_or_create_category("사이키델릭 아트(Psychedelic)", 22)
}

images = [
    r"C:\Users\kim11\.gemini\antigravity\brain\55b132d8-de17-4f0b-a4e2-08758a5eab8a\double_exposure_1777019517726.png",
    r"C:\Users\kim11\.gemini\antigravity\brain\55b132d8-de17-4f0b-a4e2-08758a5eab8a\tarot_card_1777019539211.png"
]

prompts = [
    # 1. 아이소메트릭 디오라마
    {
        "title": "미니어처 테라리움 룸",
        "text": "Cute isometric diorama of a magical terrarium room inside a glass bulb, highly detailed, miniature plants, soft glowing lights, octane render, tilt-shift lens",
        "tags": ["디오라마", "아이소메트릭", "미니어처", "3D"],
        "cat_id": categories["아이소메트릭 디오라마(Diorama)"],
        "img": images[0]
    },
    {
        "title": "초소형 해적선 섬",
        "text": "Micro world diorama, a tiny pirate ship docked at a skull island floating in mid-air, low poly, stylized game art, vibrant colors",
        "tags": ["디오라마", "미니월드", "해적선", "로우폴리"],
        "cat_id": categories["아이소메트릭 디오라마(Diorama)"],
        "img": images[0]
    },
    # 2. 이중 노출
    {
        "title": "여성과 소나무 숲 이중노출",
        "text": "Incredible double exposure photography, silhouette profile of a beautiful woman combined with a misty pine forest and a full moon, cinematic lighting, masterpiece, surrealism",
        "tags": ["이중노출", "실루엣", "초현실주의", "예술사진"],
        "cat_id": categories["이중 노출(Double Exposure)"],
        "img": images[0]
    },
    {
        "title": "늑대와 우주 이중노출 아트",
        "text": "Double exposure portrait, howling wolf silhouette enclosing a vibrant spiraling galaxy and glowing stars, cosmic, dark background, highly detailed",
        "tags": ["이중노출", "우주", "늑대", "일러스트"],
        "cat_id": categories["이중 노출(Double Exposure)"],
        "img": images[0]
    },
    # 3. 타로카드
    {
        "title": "골드 포일 타로카드 'The Moon'",
        "text": "Intricate mystical tarot card design, 'The Moon', gold foil stamping on dark navy background, celestial, stars, highly detailed line art, art nouveau style",
        "tags": ["타로카드", "금박", "신비주의", "일러스트"],
        "cat_id": categories["타로카드/오컬트(Tarot Art)"],
        "img": images[1]
    },
    {
        "title": "별자리 황도대 일러스트",
        "text": "Astrology zodiac wheel vector art, sacred geometry, esoteric symbols, black and gold ink, symmetrical, vintage occult engraving style",
        "tags": ["점성술", "기하학", "오컬트", "벡터"],
        "cat_id": categories["타로카드/오컬트(Tarot Art)"],
        "img": images[1]
    },
    # 4. 전자현미경/매크로
    {
        "title": "전자현미경 곤충 눈 클로즈업",
        "text": "Scanning electron microscope image, false color, extreme macro photography of a jumping spider's eyes, highly textured, 8k, scientific illustration",
        "tags": ["매크로", "전자현미경", "질감", "과학사진"],
        "cat_id": categories["전자현미경/매크로(Microscopy)"],
        "img": images[0]
    },
    {
        "title": "얼음 결정체 초근접 샷",
        "text": "Extreme macro photography of a single snowflake freezing on a leaf, hyper-detailed crystal structures, dark blue ambient lighting, focus stacking",
        "tags": ["매크로", "초접사", "눈송이", "자연"],
        "cat_id": categories["전자현미경/매크로(Microscopy)"],
        "img": images[0]
    },
    # 5. 사이키델릭
    {
        "title": "DMT 프랙탈 차원 아트",
        "text": "Mind-bending psychedelic art, infinite DMT fractal realm, glowing neon geometry, eyes and faces morphing, wildly colorful, Alex Grey style, visionary art",
        "tags": ["사이키델릭", "프랙탈", "환각", "기하학"],
        "cat_id": categories["사이키델릭 아트(Psychedelic)"],
        "img": images[1]
    },
    {
        "title": "레트로 사이키델릭 70s 포스터",
        "text": "Vintage 1970s psychedelic rock band poster, melting typography, groovy wavy patterns, trippy melting mushrooms, vibrant orange and purple colors",
        "tags": ["사이키델릭", "포스터", "레트로", "70년대"],
        "cat_id": categories["사이키델릭 아트(Psychedelic)"],
        "img": images[1]
    }
]

for i, p in enumerate(prompts):
    json_prompt = {
        "prompt": p["text"],
        "model": "Midjourney V6",
        "quality": 2
    }
    
    payload_data = {
        "title": p["title"],
        "categoryId": p["cat_id"],
        "jsonRaw": json.dumps(json_prompt, indent=2),
        "parsed": json_prompt,
        "tags": p["tags"],
        "keywords": p["tags"] + ["AI Art", "Trending"],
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
            requests.post(API_URL_PROMPT, files=files, data=data, headers=HEADERS)
        except Exception as e:
            print("Error:", e)
        
        files['thumbnail'][1].close()

print("v3 극한의 전문가 레벨 카테고리 추가 완료!")
