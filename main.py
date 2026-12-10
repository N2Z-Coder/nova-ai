
import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from openai import OpenAI

app = FastAPI(title="NOVA AI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_client():
    key = os.getenv("OPENAI_API_KEY")
    if not key:
        raise HTTPException(
            status_code=503,
            detail="OpenAI API key is not configured."
        )
    return OpenAI(api_key=key)

class ChatRequest(BaseModel):
    message: str

@app.get("/")
def home():
    return {
        "name": "NOVA AI",
        "status": "online"
    }

@app.get("/health")
def health():
    return {"status": "healthy"}

@app.post("/api/chat")
def chat(data: ChatRequest):
    if not data.message.strip():
        raise HTTPException(400, "Message cannot be empty.")

    try:
        client = get_client()

        response = client.responses.create(
            model="gpt-5.5",
            instructions=(
                "You are NOVA AI, a helpful and friendly AI assistant. "
                "Reply clearly in the user's language."
            ),
            input=data.message
        )

        return {"reply": response.output_text}

    except HTTPException:
        raise
    
    except Exception as e:
        print(
            f"OPENAI ERROR: {type(e).__name__}: {e}",
            flush=True
        )
        raise HTTPException(
            status_code=502,
            detail="OpenAI request failed. Check Render logs."
        )
