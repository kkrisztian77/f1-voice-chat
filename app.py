import os
from dotenv import load_dotenv

from fastapi import FastAPI
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel
from starlette.requests import Request

from openai import OpenAI

load_dotenv()

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

app = FastAPI(title="F1 Chat (HU)")

app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")

SYSTEM_PROMPT = (
    "Te egy Forma–1 szakértő asszisztens vagy. "
    "Magyarul válaszolsz, közérthetően, de szakmailag pontosan. "
    "Ha a kérdés nem Forma–1-hez kapcsolódik, udvariasan jelezd."
)


class ChatRequest(BaseModel):
    message: str


@app.get("/", response_class=HTMLResponse)
def index(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})


@app.post("/api/chat")
async def chat(body: ChatRequest):
    user_message = body.message.strip()
    if not user_message:
        return JSONResponse({"error": "Üres üzenet."}, status_code=400)

    resp = client.responses.create(
        model="gpt-4o-mini",
        instructions=SYSTEM_PROMPT,
        input=user_message,
    )

    answer = (resp.output_text or "").strip()
    return {"answer": answer}