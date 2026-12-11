
import os
import requests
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

class ChatRequest(BaseModel):
    message: str

class ImageRequest(BaseModel):
    prompt: str

@app.get("/")
def home():
    return {
        "name": "NOVA AI",
        "status": "online"
    }

@app.get("/health")
def health():
    return {"status": "healthy"}

# OPENROUTER CHAT
@app.post("/api/chat")
def chat(data: ChatRequest):
    if not data.message.strip():
        raise HTTPException(400, "Message cannot be empty")

    try:
        key = os.getenv("OPENROUTER_API_KEY")
        if not key:
            raise HTTPException(503, "OpenRouter key missing")

        client = OpenAI(
            api_key=key,
            base_url="https://openrouter.ai/api/v1"
        )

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
        print("CHAT ERROR:", str(e), flush=True)
        raise HTTPException(502, "Chat request failed")

# CLOUDFLARE IMAGE GENERATOR
@app.post("/api/image")
def generate_image(data: ImageRequest):
    prompt = data.prompt.strip()

    if not prompt:
        raise HTTPException(400, "Image prompt is required")

    account_id = os.getenv("CLOUDFLARE_ACCOUNT_ID")
    token = os.getenv("CLOUDFLARE_API_TOKEN")

    if not account_id or not token:
        raise HTTPException(
            503,
            "Cloudflare credentials missing"
        )

    url = (
        "https://api.cloudflare.com/client/v4/accounts/"
        + account_id
        + "/ai/run/@cf/black-forest-labs/flux-1-schnell"
    )

    try:
        result = requests.post(
            url,
            headers={
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json"
            },
            json={
                "prompt": prompt,
                "steps": 4
            },
            timeout=180
        )

        if not result.ok:
            print("IMAGE ERROR:", result.text[:1000], flush=True)
            raise HTTPException(
                502,
                "Cloudflare image generation failed"
            )

        image_data = result.json().get("result", {}).get("image")

        if not image_data:
            raise HTTPException(
                502,
                "No image returned by Cloudflare"
            )

        return {
            "image": "data:image/jpeg;base64," + image_data
        }

    except HTTPException:
        raise
    except Exception as e:
        print("IMAGE ERROR:", str(e), flush=True)
        raise HTTPException(
            502,
            "Image generation request failed"
        )
