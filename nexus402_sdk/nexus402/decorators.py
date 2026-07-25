from functools import wraps
from fastapi import Request, HTTPException, Response
import secrets
import os
from .verifier import Nexus402Verifier

def paywall(price_usdc: float):
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            # Extract request and response from kwargs if injected by FastAPI
            request = kwargs.get('request')
            response = kwargs.get('response')
            
            # If not in kwargs, try to find them in args (depends on route signature)
            if not request:
                for arg in args:
                    if isinstance(arg, Request):
                        request = arg
                        break
            if not response:
                for arg in args:
                    if isinstance(arg, Response):
                        response = arg
                        break
                        
            if not request:
                raise ValueError("FastAPI Request object must be included in endpoint signature for @paywall to work.")
                
            payment_sig = request.headers.get('X-Payment-Signature')
            payment_nonce = request.headers.get('X-Payment-Nonce')
            user_address = request.headers.get('X-User-Address')
            
            # Developer address could be configured via env var or SDK init
            developer_address = os.getenv("DEVELOPER_ADDRESS")
            if not developer_address:
                raise ValueError("DEVELOPER_ADDRESS environment variable must be set.")
            
            # Calculate amount in USDC (6 decimals)
            amount_wei = int(price_usdc * (10**6))

            if not payment_sig or not payment_nonce or not user_address:
                # Issue 402 Challenge
                nonce = secrets.randbits(256)
                challenge_payload = {
                    "contract": os.getenv("NEXUS402_VAULT_ADDRESS"),
                    "amount": amount_wei,
                    "nonce": str(nonce),
                    "developer": developer_address,
                    "chainId": 84532
                }
                
                headers = {"X-PAYMENT-REQUIRED": "true"}
                raise HTTPException(status_code=402, detail=challenge_payload, headers=headers)
                
            # Verify and Settle Payment
            verifier = Nexus402Verifier()
            
            # Convert nonce to int
            try:
                nonce_int = int(payment_nonce)
            except ValueError:
                raise HTTPException(status_code=400, detail="Invalid X-Payment-Nonce")
            
            # 1. Verify Signature locally first
            is_valid = verifier.verify_signature(
                user_address=user_address,
                developer_address=developer_address,
                amount=amount_wei,
                nonce=nonce_int,
                signature=payment_sig
            )
            
            if not is_valid:
                raise HTTPException(status_code=403, detail="Invalid Payment Signature")
                
            # 2. Submit on-chain via relayer
            try:
                if os.getenv("MOCK_ONCHAIN_SETTLEMENT") == "true":
                    tx_hash = "0x" + "00"*32 # Mock tx hash for testing
                else:
                    tx_hash = verifier.submit_settlement(
                        user_address=user_address,
                        developer_address=developer_address,
                        amount=amount_wei,
                        nonce=nonce_int,
                        signature=payment_sig
                    )
            except Exception as e:
                raise HTTPException(status_code=500, detail=f"Settlement failed: {str(e)}")
                
            # 3. Add receipt header to the response
            if response:
                response.headers["X-Transaction-Receipt"] = tx_hash
                
            result = await func(*args, **kwargs)
            if isinstance(result, dict):
                result["tx_hash"] = tx_hash
            return result
        return wrapper
    return decorator
