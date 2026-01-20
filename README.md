# F1 Voice Chat
Magyar nyelvű Forma–1 témájú chatbot webalkalmazás.
FastAPI + OpenAI alapú, böngészős hangos felolvasással.

## Funkciók
- Forma–1 szakértő chatbot (HU)
- Webes chat felület
- Ingyenes böngészős hangfile
- Lejátszás / Stop gomb

## Telepítés 
```bash
pip install -r requirements.txt
```

## Futtatás
```bash
uvicorn app:app --reload
```

## Böngésző
http://127.0.0.1:8000

## .env
OPENAI_API_KEY=SAJAT_API_KULCS
