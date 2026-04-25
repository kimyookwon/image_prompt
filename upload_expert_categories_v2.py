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
    "심리스 패턴(Seamless Pattern)": get_or_create_category("심리스 패턴(Seamless Pattern)", 13),
    "3D 클레이/귀여운(Claymation)": get_or_create_category("3D 클레이/귀여운(Claymation)", 14),
    "상업용 음식(Food Photography)": get_or_create_category("상업용 음식(Food Photography)", 15),
    "컬러링북/라인아트(Line Art)": get_or_create_category("컬러링북/라인아트(Line Art)", 16),
    "시네마틱 스토리보드(Storyboard)": get_or_create_category("시네마틱 스토리보드(Storyboard)", 17)
}

images = [
    r"C:\Users\kim11\.gemini\antigravity\brain\55b132d8-de17-4f0b-a4e2-08758a5eab8a\food_splash_1777019342717.png",
    r"C:\Users\kim11\.gemini\antigravity\brain\55b132d8-de17-4f0b-a4e2-08758a5eab8a\clay_3d_cute_1777019359290.png"
]

prompts = [
    # 1. 패턴
    {
        "title": "빈티지 플로럴 심리스 패턴",
        "text": "Seamless pattern, vintage floral design, pastel colors, watercolor style, repeating background, textile print, elegant",
        "tags": ["패턴", "심리스", "플로럴", "수채화"],
        "cat_id": categories["심리스 패턴(Seamless Pattern)"],
        "img": images[1]
    },
    {
        "title": "사이버펑크 회로도 텍스처",
        "text": "Seamless texture, futuristic cyberpunk circuit board, glowing neon lines, dark metal background, PBR material, highly detailed",
        "tags": ["패턴", "텍스처", "사이버펑크", "회로"],
        "cat_id": categories["심리스 패턴(Seamless Pattern)"],
        "img": images[0]
    },
    # 2. 3D 클레이
    {
        "title": "귀여운 3D 꼬마 우주비행사",
        "text": "Cute 3D claymation illustration, little chubby astronaut floating among fluffy pastel clouds and glowing stars, soft lighting, pastel colors, blender, octane render",
        "tags": ["3D", "클레이", "귀여운", "우주비행사"],
        "cat_id": categories["3D 클레이/귀여운(Claymation)"],
        "img": images[1]
    },
    {
        "title": "플러피 몬스터 캐릭터 UI 요소",
        "text": "3D cute fluffy monster character, holding a blank sign, pastel UI element, dribbble style, soft studio lighting, cute expression",
        "tags": ["3D", "캐릭터", "UI", "플러피"],
        "cat_id": categories["3D 클레이/귀여운(Claymation)"],
        "img": images[1]
    },
    # 3. 음식 사진
    {
        "title": "수제버거 스플래시 하이스피드 컷",
        "text": "Commercial food photography, macro shot of a gourmet juicy double cheeseburger, flying ingredients, splashing cheese and ketchup, dark background, dramatic lighting, high speed photography, 8k",
        "tags": ["음식", "상업사진", "햄버거", "스플래시"],
        "cat_id": categories["상업용 음식(Food Photography)"],
        "img": images[0]
    },
    {
        "title": "고급 프렌치 디저트 매크로",
        "text": "High-end culinary photography, Michelin star french dessert, raspberry tart with edible gold flakes, elegant plating, moody cinematic lighting, extreme close-up",
        "tags": ["음식", "디저트", "매크로", "파인다이닝"],
        "cat_id": categories["상업용 음식(Food Photography)"],
        "img": images[0]
    },
    # 4. 컬러링북/라인아트
    {
        "title": "성인용 만다라 컬러링 도안",
        "text": "Adult coloring book page, intricate mandala design, sacred geometry, clean black and white line art, no shading, thick outlines, flat background",
        "tags": ["라인아트", "컬러링북", "만다라", "흑백"],
        "cat_id": categories["컬러링북/라인아트(Line Art)"],
        "img": images[1]
    },
    {
        "title": "복잡한 숲속 요정 라인아트",
        "text": "Coloring page design, intricate forest fairy sitting on a mushroom, highly detailed botanical elements, black and white vector line art, pure white background",
        "tags": ["라인아트", "컬러링북", "요정", "일러스트"],
        "cat_id": categories["컬러링북/라인아트(Line Art)"],
        "img": images[1]
    },
    # 5. 시네마틱 스토리보드
    {
        "title": "SF 추격전 스토리보드 스케치",
        "text": "Cinematic storyboard sketch, rough pencil drawing, intense car chase in a futuristic city, dynamic camera angle, wide shot, high contrast shading",
        "tags": ["스토리보드", "스케치", "러프", "시네마틱"],
        "cat_id": categories["시네마틱 스토리보드(Storyboard)"],
        "img": images[0]
    },
    {
        "title": "호러 영화 오프닝 씬 썸네일",
        "text": "Movie storyboard thumbnail, scary figure standing at the end of a dark hallway, charcoal sketch, rough lines, eerie atmosphere, dramatic lighting",
        "tags": ["스토리보드", "스케치", "호러", "영화"],
        "cat_id": categories["시네마틱 스토리보드(Storyboard)"],
        "img": images[0]
    }
]

for i, p in enumerate(prompts):
    json_prompt = {
        "prompt": p["text"],
        "model": "Midjourney V6",
        "stylize": 250
    }
    if "Seamless Pattern" in p["tags"]:
        json_prompt["tile"] = True
    
    payload_data = {
        "title": p["title"],
        "categoryId": p["cat_id"],
        "jsonRaw": json.dumps(json_prompt, indent=2),
        "parsed": json_prompt,
        "tags": p["tags"],
        "keywords": p["tags"] + ["Professional", "Masterpiece"],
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

print("최상위 전문가 레벨 카테고리 추가 완료!")
