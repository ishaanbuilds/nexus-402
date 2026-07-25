import pytest
from fastapi import FastAPI, Request
from fastapi.testclient import TestClient
from nexus402.decorators import paywall
import os

# Mock the env vars for testing
os.environ["NEXUS402_VAULT_ADDRESS"] = "0xBA3F9911109Ac3caC7f58e7c017B22cB4f2A3b9D"
os.environ["DEVELOPER_ADDRESS"] = "0x9c4429ef05aA191C59c443ccbC713a0c4a5c2CB6"
os.environ["MOCK_ONCHAIN_SETTLEMENT"] = "true"
os.environ["PRIVATE_KEY"] = "0000000000000000000000000000000000000000000000000000000000000001" # dummy

app = FastAPI()

@app.get("/api/protected")
@paywall(price_usdc=0.01)
async def protected_endpoint(request: Request):
    return {"message": "Success"}

client = TestClient(app)

def test_missing_payment_headers():
    response = client.get("/api/protected")
    assert response.status_code == 402
    assert response.headers.get("x-payment-required") == "true"
    
    data = response.json()
    assert "detail" in data
    assert "nonce" in data["detail"]
    assert data["detail"]["amount"] == 10000 # 0.01 USDC in 6 decimals
    assert data["detail"]["contract"] == "0xBA3F9911109Ac3caC7f58e7c017B22cB4f2A3b9D"

def test_invalid_signature():
    headers = {
        "X-Payment-Signature": "0xinvalid",
        "X-Payment-Nonce": "12345",
        "X-User-Address": "0x1234567890123456789012345678901234567890"
    }
    response = client.get("/api/protected", headers=headers)
    assert response.status_code == 403
    assert response.json()["detail"] == "Invalid Payment Signature"
