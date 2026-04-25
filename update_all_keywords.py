import requests
import json
import re

API_URL = "http://suji.dothome.co.kr/image_prompt/api/prompts.php"
PWD = "114+korea"

def tokenize(text):
    if not text: return []
    # Split by comma, semicolon, newline
    tokens = re.split(r'[,;\n]+', text)
    return [t.strip() for t in tokens if t.strip()]

def update_all_keywords():
    r = requests.get(API_URL)
    prompts = r.json().get('data', [])
    
    updated_count = 0
    for p in prompts:
        # Get the original parsed prompt string
        parsed = p.get('parsed', {})
        prompt_text = parsed.get('prompt', '')
        
        # Also include raw text if jsonRaw isn't fully JSON
        if not prompt_text and p.get('jsonRaw'):
            try:
                raw_data = json.loads(p['jsonRaw'])
                prompt_text = raw_data.get('prompt', '')
            except:
                prompt_text = p['jsonRaw']
                
        if not prompt_text:
            continue
            
        # Tokenize
        tokens = tokenize(prompt_text)
        
        # Merge with existing tags and keywords
        existing_tags = p.get('tags', [])
        existing_kw = p.get('keywords', [])
        
        all_kw = existing_tags + existing_kw + tokens
        
        # Deduplicate
        seen = set()
        final_kw = []
        for k in all_kw:
            if k not in seen:
                seen.add(k)
                final_kw.append(k)
                
        # If the keywords changed significantly, update
        # Prepare update payload
        payload_data = {
            "title": p['title'],
            "categoryId": p['categoryId'],
            "jsonRaw": p['jsonRaw'],
            "parsed": p['parsed'],
            "tags": p['tags'],
            "keywords": final_kw,
            "mimeType": p['mimeType'],
            "existingImagePath": p['imagePath'],
            "existingThumbnailPath": p['thumbnailPath']
        }
        
        data = {
            'pwd': PWD,
            'data': json.dumps(payload_data)
        }
        
        try:
            update_url = f"{API_URL}?action=update&id={p['id']}"
            res = requests.post(update_url, data=data, headers={'X-Admin-Pwd': PWD})
            if res.json().get('ok'):
                updated_count += 1
                print(f"Updated keywords for ID {p['id']}: {p['title']}")
            else:
                print(f"Failed to update ID {p['id']}: {res.text}")
        except Exception as e:
            print("Error updating:", e)

    print(f"전체 {len(prompts)}개 중 {updated_count}개 프롬프트 키워드/태그 일괄 업데이트 완료!")

if __name__ == '__main__':
    update_all_keywords()
