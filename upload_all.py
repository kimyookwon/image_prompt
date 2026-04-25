import requests
import json
import os

API_CAT = "http://suji.dothome.co.kr/image_prompt/api/categories.php"
API_PROMPT = "http://suji.dothome.co.kr/image_prompt/api/prompts.php"
PWD = "114+korea"
HEADERS = {'X-Admin-Pwd': PWD}
BASE = r"C:\Users\kim11\.gemini\antigravity\brain\55b132d8-de17-4f0b-a4e2-08758a5eab8a"

IMGS = {
    "idol1": os.path.join(BASE, "idol_1_1777017118029.png"),
    "idol2": os.path.join(BASE, "idol_10_1777017135299.png"),
    "interior1": os.path.join(BASE, "interior_1_1777018710518.png"),
    "interior2": os.path.join(BASE, "interior_2_1777018727545.png"),
    "anime": os.path.join(BASE, "anime_style_1777019007049.png"),
    "concept": os.path.join(BASE, "concept_art_1777019020696.png"),
    "typo": os.path.join(BASE, "typography_art_1777019183413.png"),
    "pixel": os.path.join(BASE, "pixel_art_isometric_1777019195968.png"),
    "food": os.path.join(BASE, "food_splash_1777019342717.png"),
    "clay": os.path.join(BASE, "clay_3d_cute_1777019359290.png"),
    "double": os.path.join(BASE, "double_exposure_1777019517726.png"),
    "tarot": os.path.join(BASE, "tarot_card_1777019539211.png"),
}

def get_cat_id(name):
    cats = requests.get(API_CAT).json().get('data', [])
    for c in cats:
        if c['name'] == name:
            return c['id']
    return None

def upload(title, text, tags, cat_id, img_key, model="Midjourney V6", extra=None):
    img = IMGS[img_key]
    parsed = {"prompt": text, "model": model}
    if extra:
        parsed.update(extra)
    payload = {
        "title": title,
        "categoryId": cat_id,
        "jsonRaw": json.dumps(parsed, indent=2, ensure_ascii=False),
        "parsed": parsed,
        "tags": tags,
        "keywords": tags + [model],
        "mimeType": "image/png"
    }
    with open(img, 'rb') as f:
        files = {
            'image': (os.path.basename(img), f, 'image/png'),
            'thumbnail': (os.path.basename(img), open(img, 'rb'), 'image/png')
        }
        data = {'pwd': PWD, 'data': json.dumps(payload)}
        try:
            r = requests.post(API_PROMPT, files=files, data=data, headers=HEADERS)
            print(f"  -> {title}: {r.json().get('id','?')}")
        except Exception as e:
            print(f"  ERROR: {e}")
        files['thumbnail'][1].close()

cats = {c['name']: c['id'] for c in requests.get(API_CAT).json().get('data', [])}

PROMPTS = [
    # 실사(Photorealistic) - cat 1
    ("화려한 무대 위 K-pop 아이돌","A stunning photorealistic portrait of a K-pop idol, sexy confident pose on stage, neon lights, glittering stage outfit, 8k, cinematic lighting",["아이돌","섹시","무대","네온"],"실사(Photorealistic)","idol1","Realistic Vision V5.1",{"negative_prompt":"ugly, bad anatomy, low res","size":"832x1216"}),
    ("고급 바의 블랙 드레스 아이돌","A beautiful Korean female idol in a sleek black dress, sexy and elegant, high-end bar, moody lighting, depth of field, 85mm lens",["아이돌","블랙드레스","섹시","우아함"],"실사(Photorealistic)","idol2","Realistic Vision V5.1",{"negative_prompt":"ugly, bad anatomy, low res","size":"832x1216"}),
    ("다이내믹 댄스 샷","A gorgeous K-pop star, crop top and denim shorts, dancing dynamically, stage smoke, laser lights, hyper-realistic",["아이돌","댄스","크롭탑","섹시"],"실사(Photorealistic)","idol1","Realistic Vision V5.1",{"negative_prompt":"ugly, bad anatomy, low res","size":"832x1216"}),
    ("사이버펑크 아이돌 클로즈업","Close-up portrait of a sexy Asian idol, bold red lipstick, smokey eyes, leather jacket, cyberpunk city, neon reflections, cinematic",["아이돌","사이버펑크","클로즈업","섹시"],"실사(Photorealistic)","idol2","Realistic Vision V5.1",{"negative_prompt":"ugly, bad anatomy, low res","size":"832x1216"}),
    # 3D/렌더(3D Render) - cat 2
    ("귀여운 아이소메트릭 카페","Cute isometric coffee shop interior, pastel colors, soft lighting, tiny plants, espresso machine, octane render, tilt shift, cute miniature style",["아이소메트릭","미니어처","파스텔","카페"],"3D/렌더(3D Render)","pixel","ReV Animated",{"negative_prompt":"realistic, dark, messy","size":"1024x1024"}),
    ("사이버펑크 시네마틱 인물","A stunning cinematic portrait of a cyberpunk female mercenary, neon city background, rain, 8k, unreal engine 5, ray tracing",["사이버펑크","인물사진","네온조명","8k"],"3D/렌더(3D Render)","idol1","Realistic Vision V5.1",{"negative_prompt":"worst quality, bad anatomy","size":"832x1216"}),
    # 인테리어(Interior) - cat 3
    ("모던 미니멀리스트 거실","Modern minimalist living room, floor-to-ceiling windows, bright natural sunlight, creamy white and beige tones, indoor plants, 8k",["인테리어","모던","거실","미니멀리즘"],"인테리어(Interior)","interior1","SDXL 1.0",{"negative_prompt":"people, human, ugly","size":"1024x1024"}),
    ("코지 보헤미안 침실","Cozy bohemian bedroom, warm fairy lights, macrame wall hanging, lots of green plants, sunlight filtering through linen curtains",["인테리어","침실","보헤미안","코지"],"인테리어(Interior)","interior2","SDXL 1.0",{"negative_prompt":"people, human, ugly","size":"1024x1024"}),
    ("인더스트리얼 로프트 아파트","Industrial loft apartment, exposed brick walls, high ceilings, large metal windows, vintage leather sofa, warm tungsten lighting",["인테리어","로프트","인더스트리얼","거실"],"인테리어(Interior)","interior1","SDXL 1.0",{"negative_prompt":"people, human, ugly","size":"1024x1024"}),
    ("스칸디나비아 스타일 주방","Bright Scandinavian kitchen, light oak wood cabinets, white marble countertop, morning sunlight, minimal styling, 3ds max, corona render",["인테리어","주방","스칸디나비아","우드톤"],"인테리어(Interior)","interior2","SDXL 1.0",{"negative_prompt":"people, human, ugly","size":"1024x1024"}),
    ("사이버펑크 네온 게이밍룸","Cyberpunk gamer room, dark walls, neon purple and pink led strips, high-end PC setup, large monitors, city view at night, unreal engine 5",["인테리어","사이버펑크","게이밍룸","네온"],"인테리어(Interior)","interior1","SDXL 1.0",{"negative_prompt":"people, human, ugly","size":"1024x1024"}),
    ("럭셔리 펜트하우스 욕실","Ultra luxury penthouse bathroom, freestanding marble bathtub, panoramic city skyline at sunset, golden fixtures, dark sleek stone tiles",["인테리어","욕실","럭셔리","펜트하우스"],"인테리어(Interior)","interior2","SDXL 1.0",{"negative_prompt":"people, human, ugly","size":"1024x1024"}),
    # 웹 UI(Web UI) - cat 4
    ("다크 모드 금융 대시보드","Modern cryptocurrency dashboard UI, dark mode, glowing purple and blue accents, glassmorphism, sleek data charts, sidebar navigation, dribbble style",["대시보드","uiux","다크모드","글래스모피즘"],"웹 UI(Web UI)","idol2","SDXL 1.0",{"negative_prompt":"text, typography, ugly","size":"1920x1080"}),
    ("미니멀 SaaS 랜딩페이지","Clean minimal SaaS landing page UI design, white background, soft shadows, modern typography, CTA button, hero section, figma style",["웹UI","랜딩페이지","미니멀","SaaS"],"웹 UI(Web UI)","idol1","SDXL 1.0",{"negative_prompt":"text, ugly, low res","size":"1920x1080"}),
    # 애니/일러스트(Anime) - cat 6
    ("지브리 스타일 판타지 숲","Anime style illustration, beautiful girl, long silver hair, magical fantasy forest background, fireflies, Studio Ghibli style, vibrant colors",["애니","일러스트","지브리","판타지"],"애니/일러스트(Anime)","anime","Niji Journey 5",{"size":"4:5"}),
    ("사이버펑크 네온 애니메이션","Cyberpunk anime boy, futuristic city, neon signs, rainy street, katana, Makoto Shinkai style, 8k resolution",["애니","사이버펑크","소년","네온"],"애니/일러스트(Anime)","anime","Niji Journey 5",{"size":"4:5"}),
    # 풍경/컨셉 아트(Concept Art) - cat 7
    ("에픽 공상과학 떠다니는 도시","Epic sci-fi concept art, gigantic floating futuristic city in the clouds, spaceships flying, sunset lighting, cinematic, masterpiece",["컨셉아트","SF","미래도시","우주선"],"풍경/컨셉 아트(Concept Art)","concept","Niji Journey 5",{"size":"4:5"}),
    ("포스트 아포칼립스 폐허","Post-apocalyptic overgrown city ruins, nature reclaiming skyscrapers, beautiful sunlight filtering through trees, Greg Rutkowski style",["컨셉아트","아포칼립스","폐허","자연"],"풍경/컨셉 아트(Concept Art)","concept","Niji Journey 5",{"size":"4:5"}),
    # 제품/로고(Product & Logo) - cat 8
    ("미니멀리스트 뷰티 제품 목업","Minimal cosmetic product mockup, glass bottle on marble podium, soft pastel pink background, hyper-realistic, commercial product photography",["제품디자인","목업","코스메틱","미니멀"],"제품/로고(Product & Logo)","anime","Niji Journey 5",{"size":"4:5"}),
    ("퓨처리스틱 투명 스마트폰","Close-up of a futuristic transparent smartphone, glowing UI holographic display, dark studio, sleek modern design",["제품디자인","스마트폰","IT기기","홀로그램"],"제품/로고(Product & Logo)","concept","Niji Journey 5",{"size":"4:5"}),
    # 타이포그래피(Typography) - cat 9
    ("네온 정글 타이포그래피 CREATE","Amazing typography art, the word CREATE made of glowing neon tubes intertwined with tropical jungle plants, cinematic lighting, 3d render",["타이포그래피","네온","텍스트아트","3D"],"타이포그래피(Typography)","typo",None,None),
    ("빈티지 레터프레스 로고","Vintage letterpress typography COFFEE, printed on rough textured craft paper, ink bleed, macro photography",["타이포그래피","빈티지","로고","매크로"],"타이포그래피(Typography)","typo",None,None),
    # 건축/파라메트릭(Architecture) - cat 10
    ("자하 하디드 스타일 뮤지엄","Zaha Hadid style architecture, futuristic museum building, parametric flowing lines, white concrete and glass, sunset reflections, hyper-realistic",["건축","파라메트릭","미래주의","외관"],"건축/파라메트릭(Architecture)","typo",None,None),
    ("바이오필릭 디자인 인테리어","Biophilic architecture interior, modern library blending with nature, huge indoor trees, natural sunlight streaming through glass ceiling",["건축","바이오필릭","인테리어","자연친화"],"건축/파라메트릭(Architecture)","typo",None,None),
    # 픽셀 아트/레트로(Pixel Art) - cat 11
    ("아이소메트릭 마법 포션 상점","Isometric pixel art, cozy little magical potion shop, detailed sprite, 16-bit, vibrant colors, stardew valley style",["픽셀아트","아이소메트릭","게임에셋","레트로"],"픽셀 아트/레트로(Pixel Art)","pixel",None,None),
    ("사이버펑크 골목길 픽셀 배경","Pixel art background, cyberpunk alleyway, glowing vending machines, rain puddles, neon reflections, 32-bit style",["픽셀아트","사이버펑크","배경","레트로"],"픽셀 아트/레트로(Pixel Art)","pixel",None,None),
    # 다이컷 스티커(Stickers) - cat 12
    ("카와이 동물 스티커 팩","Die-cut sticker design, cute kawaii Shiba Inu drinking boba tea, thick white border, flat vector illustration, pastel colors",["스티커","일러스트","카와이","벡터"],"다이컷 스티커(Stickers)","pixel",None,None),
    ("홀로그래픽 사이버펑크 스컬 스티커","Die-cut sticker, holographic foil effect, cyberpunk glowing skull with roses, detailed vector art, thick white border",["스티커","사이버펑크","홀로그램","해골"],"다이컷 스티커(Stickers)","typo",None,None),
    # 타투 도안(Tattoo Design) - cat 13
    ("미니멀 파인라인 기하학 타투","Minimalist fine line tattoo design, geometric shapes intersecting with a delicate crescent moon, black ink, clean white background",["타투","파인라인","도안","미니멀"],"타투 도안(Tattoo Design)","pixel",None,{"aspect_ratio":"16:9"}),
    ("네오 트래디셔널 늑대 타투","Neo-traditional tattoo design, fierce wolf head surrounded by red peonies, bold black outlines, rich saturated colors, vintage flash art",["타투","네오트래디셔널","늑대","일러스트"],"타투 도안(Tattoo Design)","typo",None,{"aspect_ratio":"16:9"}),
    # 심리스 패턴(Seamless Pattern) - cat 14
    ("빈티지 플로럴 심리스 패턴","Seamless pattern, vintage floral design, pastel colors, watercolor style, repeating background, textile print, elegant",["패턴","심리스","플로럴","수채화"],"심리스 패턴(Seamless Pattern)","clay",None,{"stylize":250}),
    ("사이버펑크 회로도 텍스처","Seamless texture, futuristic cyberpunk circuit board, glowing neon lines, dark metal background, PBR material, highly detailed",["패턴","텍스처","사이버펑크","회로"],"심리스 패턴(Seamless Pattern)","food",None,{"stylize":250}),
    # 3D 클레이/귀여운(Claymation) - cat 15
    ("귀여운 3D 꼬마 우주비행사","Cute 3D claymation illustration, chubby astronaut floating among fluffy pastel clouds and glowing stars, soft lighting, blender, octane render",["3D","클레이","귀여운","우주비행사"],"3D 클레이/귀여운(Claymation)","clay",None,{"stylize":250}),
    ("플러피 몬스터 캐릭터 UI 요소","3D cute fluffy monster character, holding a blank sign, pastel UI element, dribbble style, soft studio lighting",["3D","캐릭터","UI","플러피"],"3D 클레이/귀여운(Claymation)","clay",None,{"stylize":250}),
    # 상업용 음식(Food Photography) - cat 16
    ("수제버거 스플래시 하이스피드","Commercial food photography, macro shot of a gourmet juicy double cheeseburger, flying ingredients, splashing cheese and ketchup, 8k",["음식","상업사진","햄버거","스플래시"],"상업용 음식(Food Photography)","food",None,{"stylize":250}),
    ("고급 프렌치 디저트 매크로","High-end culinary photography, Michelin star french dessert, raspberry tart with edible gold flakes, elegant plating, moody cinematic lighting",["음식","디저트","매크로","파인다이닝"],"상업용 음식(Food Photography)","food",None,{"stylize":250}),
    # 컬러링북/라인아트(Line Art) - cat 17
    ("성인용 만다라 컬러링 도안","Adult coloring book page, intricate mandala design, sacred geometry, clean black and white line art, thick outlines, flat background",["라인아트","컬러링북","만다라","흑백"],"컬러링북/라인아트(Line Art)","clay",None,{"stylize":250}),
    ("복잡한 숲속 요정 라인아트","Coloring page design, intricate forest fairy sitting on a mushroom, highly detailed botanical elements, black and white vector line art",["라인아트","컬러링북","요정","일러스트"],"컬러링북/라인아트(Line Art)","clay",None,{"stylize":250}),
    # 시네마틱 스토리보드(Storyboard) - cat 18
    ("SF 추격전 스토리보드 스케치","Cinematic storyboard sketch, rough pencil drawing, intense car chase in a futuristic city, dynamic camera angle, high contrast shading",["스토리보드","스케치","러프","시네마틱"],"시네마틱 스토리보드(Storyboard)","food",None,{"stylize":250}),
    ("호러 영화 오프닝 씬 썸네일","Movie storyboard thumbnail, scary figure standing at the end of a dark hallway, charcoal sketch, rough lines, eerie atmosphere",["스토리보드","스케치","호러","영화"],"시네마틱 스토리보드(Storyboard)","food",None,{"stylize":250}),
    # 아이소메트릭 디오라마(Diorama) - cat 19
    ("미니어처 테라리움 룸","Cute isometric diorama of a magical terrarium room inside a glass bulb, miniature plants, soft glowing lights, octane render, tilt-shift lens",["디오라마","아이소메트릭","미니어처","3D"],"아이소메트릭 디오라마(Diorama)","double",None,{"quality":2}),
    ("초소형 해적선 섬","Micro world diorama, a tiny pirate ship docked at a skull island floating in mid-air, low poly, stylized game art, vibrant colors",["디오라마","미니월드","해적선","로우폴리"],"아이소메트릭 디오라마(Diorama)","double",None,{"quality":2}),
    # 이중 노출(Double Exposure) - cat 20
    ("여성과 소나무 숲 이중노출","Double exposure photography, silhouette profile of a beautiful woman combined with a misty pine forest and a full moon, cinematic lighting, surrealism",["이중노출","실루엣","초현실주의","예술사진"],"이중 노출(Double Exposure)","double",None,{"quality":2}),
    ("늑대와 우주 이중노출 아트","Double exposure portrait, howling wolf silhouette enclosing a vibrant spiraling galaxy and glowing stars, cosmic, dark background",["이중노출","우주","늑대","일러스트"],"이중 노출(Double Exposure)","double",None,{"quality":2}),
    # 타로카드/오컬트(Tarot Art) - cat 21
    ("골드 포일 타로카드 The Moon","Intricate mystical tarot card design, The Moon, gold foil stamping on dark navy background, celestial, stars, art nouveau style",["타로카드","금박","신비주의","일러스트"],"타로카드/오컬트(Tarot Art)","tarot",None,{"quality":2}),
    ("별자리 황도대 일러스트","Astrology zodiac wheel vector art, sacred geometry, esoteric symbols, black and gold ink, symmetrical, vintage occult engraving style",["점성술","기하학","오컬트","벡터"],"타로카드/오컬트(Tarot Art)","tarot",None,{"quality":2}),
    # 전자현미경/매크로(Microscopy) - cat 22
    ("전자현미경 곤충 눈 클로즈업","Scanning electron microscope image, false color, extreme macro photography of a jumping spider eyes, highly textured, 8k, scientific illustration",["매크로","전자현미경","질감","과학사진"],"전자현미경/매크로(Microscopy)","double",None,{"quality":2}),
    ("얼음 결정체 초근접 샷","Extreme macro photography of a single snowflake freezing on a leaf, hyper-detailed crystal structures, dark blue ambient lighting, focus stacking",["매크로","초접사","눈송이","자연"],"전자현미경/매크로(Microscopy)","double",None,{"quality":2}),
    # 사이키델릭 아트(Psychedelic) - cat 23
    ("DMT 프랙탈 차원 아트","Mind-bending psychedelic art, infinite DMT fractal realm, glowing neon geometry, eyes and faces morphing, wildly colorful, Alex Grey style",["사이키델릭","프랙탈","환각","기하학"],"사이키델릭 아트(Psychedelic)","tarot",None,{"quality":2}),
    ("레트로 사이키델릭 70s 포스터","Vintage 1970s psychedelic rock band poster, melting typography, groovy wavy patterns, trippy melting mushrooms, vibrant orange and purple colors",["사이키델릭","포스터","레트로","70년대"],"사이키델릭 아트(Psychedelic)","tarot",None,{"quality":2}),
]

print(f"총 {len(PROMPTS)}개 프롬프트 업로드 시작...\n")
for i, (title, text, tags, cat_name, img_key, model, extra) in enumerate(PROMPTS):
    cat_id = cats.get(cat_name)
    if not cat_id:
        print(f"[{i+1}] 카테고리 없음: {cat_name}")
        continue
    print(f"[{i+1}/{len(PROMPTS)}] {title} ({cat_name})")
    _model = model if model else "Midjourney V6"
    _extra = extra if extra else {}
    upload(title, text, tags, cat_id, img_key, _model, _extra)

print("\n전체 업로드 완료!")
