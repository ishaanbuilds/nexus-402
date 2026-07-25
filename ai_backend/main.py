from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
from dotenv import load_dotenv

# Load the root .env file which contains our contract addresses and private key
load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))

# Import the Nexus-402 payment decorator
from nexus402.decorators import paywall
from ai_service import summarize_text

app = FastAPI(title="Nexus-402 AI Backend")

# Allow CORS for the frontend (Phase 4)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Transaction-Receipt", "x-transaction-receipt", "X-PAYMENT-REQUIRED"]
)

class SummarizeRequest(BaseModel):
    text: str

@app.get("/")
def read_root():
    return {"status": "AI Backend Running", "nexus402_paywall": "enabled"}

@app.post("/api/summarize")
@paywall(price_usdc=0.01)
async def summarize(request: Request, response: Response, payload: SummarizeRequest):
    """
    Protected AI Endpoint.
    This will throw a 402 Payment Required error if the X-PAYMENT-SIGNATURE header is missing.
    """
    summary = await summarize_text(payload.text)
    return {
        "success": True,
        "original_length": len(payload.text),
        "summary": summary,
        "tx_hash": "" # Handled dynamically by the decorator
    }
