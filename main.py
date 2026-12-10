
import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from openai import OpenAI

app = FastAPI(title="NOVA AI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_client():
    key = os.getenv("OPENROUTER_API_KEY")
    if not key:
        raise HTTPException(503, "OpenRouter API key missing")

    return OpenAI(
        api_key=key,
        base_url="https://openrouter.ai/api/v1"
    )

class ChatRequest(BaseModel):
    message: str

@app.get("/")
def home():
    return {"name": "NOVA AI", "status": "online"}

@app.get("/health")
def health():
    return {"status": "healthy"}

@app.post("/api/chat")
def chat(data: ChatRequest):
    if not data.message.strip():
        raise HTTPException(400, "Message cannot be empty")

    try:
        client = get_client()

        response = client.chat.completions.create(
            model="openrouter/free",
            messages=[
                {
                    "role": "system",
                    "content": "You are NOVA AI. Reply helpfully in the user's language."
                },
                {
                    "role": "user",
                    "content": data.message
                }
            ]
        )

        return {
            "reply": response.choices[0].message.content
        }

    except HTTPException:
        raise
    except Exception as e:
        print(f"OPENROUTER ERROR: {type(e).__name__}: {e}", flush=True)
        raise HTTPException(502, "OpenRouter request failed")
