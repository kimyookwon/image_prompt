import requests
import json
import os
import random

API_URL = "http://suji.dothome.co.kr/image_prompt/api/prompts.php"
PWD = "114+korea"

images = [
    r"C:\Users\kim11\.gemini\antigravity\brain\55b132d8-de17-4f0b-a4e2-08758a5eab8a\idol_1_1777017118029.png",
    r"C:\Users\kim11\.gemini\antigravity\brain\55b132d8-de17-4f0b-a4e2-08758a5eab8a\idol_10_1777017135299.png"
]

prompts = [
    {
        "title": "화려한 무대 위 K-pop 아이돌",
        "text": "A stunning photorealistic portrait of a K-pop idol, striking a sexy confident pose on stage, neon lights, glittering stage outfit, highly detailed face, looking at viewer, 8k resolution, cinematic lighting",
        "tags": ["아이돌", "섹시", "무대", "네온"]
    },
    {
        "title": "고급 바의 블랙 드레스 아이돌",
        "text": "A beautiful Korean female idol in a sleek black dress, sexy and elegant, standing in a dimly lit high-end bar, moody lighting, ultra-detailed facial features, depth of field, 85mm lens",
        "tags": ["아이돌", "블랙드레스", "섹시", "우아함"]
    },
    {
        "title": "다이내믹 댄스 샷",
        "text": "A gorgeous K-pop star with long wavy hair, wearing a crop top and denim shorts, dancing dynamically, stage smoke, laser lights, sweaty, highly detailed skin texture, hyper-realistic",
        "tags": ["아이돌", "댄스", "크롭탑", "섹시"]
    },
    {
        "title": "사이버펑크 아이돌 클로즈업",
        "text": "A breathtaking close-up portrait of a sexy Asian idol, bold red lipstick, smokey eyes, wearing a leather jacket, cyberpunk city background, neon reflections on wet skin, cinematic, masterpiece",
        "tags": ["아이돌", "사이버펑크", "클로즈업", "섹시"]
    },
    {
        "title": "매혹적인 빈티지 소파 포즈",
        "text": "A beautiful young Korean idol sitting on a vintage sofa, seductive gaze, wearing a silk slip dress, soft natural sunlight coming from a window, photorealistic, Vogue magazine cover style",
        "tags": ["아이돌", "빈티지", "슬립드레스", "섹시"]
    },
    {
        "title": "럭셔리 요트 위 썸머 바이브",
        "text": "A sexy K-pop girl group member posing on a luxurious yacht at sunset, wearing stylish summer swimwear, golden hour lighting, hyper-detailed, photorealistic, stunning beautiful face",
        "tags": ["아이돌", "요트", "수영복", "섹시"]
    },
    {
        "title": "스포트라이트 댄스 퍼포먼스",
        "text": "A charismatic K-pop idol performing a sexy dance, wearing a sparkly silver outfit, dramatic spotlight, dynamic angle, high energy, sharp focus, incredibly detailed face and eyes",
        "tags": ["아이돌", "스포트라이트", "퍼포먼스", "섹시"]
    },
    {
        "title": "도쿄 네온 거리의 스트릿 패션",
        "text": "A stunning Asian beauty, K-pop idol style, sexy streetwear fashion, leaning against a neon-lit car at night, Tokyo street, rainy, reflections, ultra-realistic, cinematic color grading",
        "tags": ["아이돌", "스트릿패션", "네온", "섹시"]
    },
    {
        "title": "레드카펫 위의 글래머러스 아이돌",
        "text": "A glamorous portrait of a Korean idol, sexy elegant evening gown, walking on the red carpet, paparazzi flashes, highly detailed skin pores, extremely beautiful, 8k",
        "tags": ["아이돌", "레드카펫", "드레스", "섹시"]
    },
    {
        "title": "코지 로맨틱 무드 아이돌",
        "text": "A gorgeous female idol looking alluring, in a cozy bedroom with fairy lights, wearing an oversized white shirt off one shoulder, soft romantic lighting, photorealistic, masterpiece",
        "tags": ["아이돌", "코지무드", "오버사이즈셔츠", "섹시"]
    }
]

for i, p in enumerate(prompts):
    img_path = images[i % 2]
    
    # JSON 프롬프트 생성 (형식 맞춤)
    json_prompt = {
        "prompt": p["text"],
        "negative_prompt": "ugly, bad anatomy, bad lighting, low res, out of frame",
        "model": "Realistic Vision V5.1",
        "sampler": "DPM++ 2M Karras",
        "steps": random.randint(25, 40),
        "cfg_scale": round(random.uniform(6.0, 8.5), 1),
        "size": "832x1216"
    }
    
    # 서버로 보낼 data JSON 문자열
    payload_data = {
        "title": p["title"],
        "categoryId": 1, # 실사(Photorealistic) 카테고리 ID
        "jsonRaw": json.dumps(json_prompt, indent=2),
        "parsed": json_prompt,
        "tags": p["tags"],
        "keywords": p["tags"] + ["masterpiece", "8k"],
        "mimeType": "image/png"
    }
    
    with open(img_path, 'rb') as f:
        files = {
            'image': (os.path.basename(img_path), f, 'image/png'),
            # 썸네일도 그냥 원본을 올림 (테스트니까)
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

print("완료!")
