# Nexus-402: Agentic Yield Router on Base

![Base Sepolia](https://img.shields.io/badge/Network-Base_Sepolia-blue?style=flat-square)
![Protocol](https://img.shields.io/badge/Protocol-x402-black?style=flat-square)
![SDK](https://img.shields.io/badge/SDK-Python_/_FastAPI-emerald?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-neutral?style=flat-square)

Nexus-402 is a robust middleware SDK that enables developers to instantly gate their AI endpoints behind frictionless x402 micropayments. But it doesn't stop there—Nexus-402 acts as an **Agentic Yield Router**. The moment an API payment is settled, funds are automatically routed into yield-bearing DeFi protocols, allowing developers to earn compounding yield on their API revenue in real-time.

## Features & Value Proposition

- **Pay-Per-Call Monetization:** Easily monetize AI agents and API endpoints at micro-scales (e.g., $0.01 USDC per request).
- **Auto-Staking Yield:** Incoming payments are automatically deposited into `YieldVault.sol` (our integrated lending vault) to accrue APY seamlessly.
- **Gasless Off-Chain Signatures:** Users sign EIP-712 payloads off-chain, eliminating UX friction.
- **Mainnet Ready:** By leveraging Base Layer 2 and a robust backend relayer architecture, the heavy lifting of on-chain settlement is fully abstracted, making this flow 100% production-ready with near-zero fees.

## How It Works

Nexus-402 leverages the HTTP `402 Payment Required` standard natively integrated with Web3 mechanics:

1. **Challenge:** An autonomous AI Agent hits a protected endpoint. The server responds with a `402` and a cryptographic EIP-712 payload.
2. **Sign:** The agent signs the payload off-chain using its wallet to authorize the payment.
3. **Retry:** The agent retries the request, attaching the signature in the HTTP headers.
4. **Settle & Serve:** The Python SDK acts as a relayer, validating the signature and executing the transaction on Base Sepolia. The funds are staked, and the `200 OK` response with the data is served.

## Target Audience

Nexus-402 is built for **API Developers** looking to frictionlessly monetize their infrastructure, and **Autonomous AI Agents** needing a standardized, secure way to programmatically pay for the resources they consume.

## ⚠️ Hackathon MVP Notice & Product Scope

Please note that the Next.js frontend included in this repository is strictly an **MVP testing harness** built for the hackathon judges to visualize the x402 flow in real-time. 

**Our core product is the backend Python SDK (`nexus402`) and the on-chain Yield Router.** 

While the SDK is not yet published to PyPI, the backend of this repository runs the exact code, architecture, and routing process that will be packaged in the final developer release. This full-stack demo exists solely to allow you to interact with our middleware and smart contracts seamlessly.

## 🌐 Path to Mainnet (Real-World Architecture)

While this hackathon MVP utilizes a deployed `MockUSDC` token and a simulated `YieldVault` on Base Sepolia, the production architecture of Nexus-402 is designed to plug directly into live DeFi liquidity. 

In a mainnet environment on Base, the architecture shifts as follows:
- **Real Assets:** The Python SDK will accept standard **USDC** (or USDbC) on Base.
- **Live DeFi Integration:** Instead of a mock vault, our `YieldVault.sol` contract will act as a router that directly supplies the incoming USDC to live **Aave V3** or **Compound V3** liquidity pools on Base to generate real compounding APY.
- **CDP Paymaster:** The backend relayer will utilize the **Coinbase Developer Platform (CDP) Paymaster** to sponsor the transaction gas. This ensures the AI Agent truly pays $0 in ETH gas fees—only the $0.01 USDC API payload is deducted from their wallet via the EIP-712 signature.

## 🚀 The Complete Real-World Workflow (As an SDK)

As a production-ready middleware, Nexus-402 abstracts all blockchain complexities away from the developer. Here is the exact end-to-end lifecycle of a single API request:

1. **The Request:** An autonomous AI Agent attempts to access the developer's premium API endpoint.
2. **The 402 Challenge:** The Nexus-402 Python SDK intercepts the request, blocks it, and returns an HTTP `402 Payment Required` along with an EIP-712 signature payload.
3. **Off-Chain Signature:** The AI Agent signs the payload autonomously off-chain (costing zero gas) and retries the request with the signature in the header.
4. **The Settlement:** The SDK validates the signature cryptographically. It then acts as a relayer, submitting the transaction to the Base network (sponsored by a CDP Paymaster) to transfer the $0.01 USDC.
5. **The Yield Engine:** The smart contract intercepts the payment and instantly routes it into a live DeFi lending pool (e.g., Aave V3). The developer's revenue immediately begins generating compounding APY.
6. **Developer Withdrawal:** At any point, the API Developer can call `withdraw()` on the smart contract to pull their accumulated API revenue **plus** all the accrued DeFi yield directly into their wallet.

## Setup Instructions

To run this full-stack application locally, you will need to configure both the backend and frontend.

### 1. Backend (FastAPI + Python SDK)

Navigate to the `ai_backend` directory, create your `.env` file, and set up your virtual environment:

```bash
cd ai_backend
# Copy the example env to the backend folder
cp ../.env.example .env

# Create and activate virtual environment
python -m venv venv
# On Windows: .\venv\Scripts\activate
# On Mac/Linux: source venv/bin/activate

# Install dependencies and run
pip install -r requirements.txt
uvicorn main:app --port 8000
```

**Configuring `ai_backend/.env`**: Open the file and ensure you have:
- `PRIVATE_KEY`: A testnet wallet private key to act as the relayer (or set `MOCK_ONCHAIN_SETTLEMENT="true"` to bypass gas fees and simulate settlement).
- `DEVELOPER_ADDRESS`: Your public address to receive the yields.
- `BASE_SEPOLIA_RPC_URL`: A valid RPC URL (e.g., `https://sepolia.base.org`).

### 2. Frontend (Next.js Dashboard)

Open a **new terminal** and navigate to the `frontend` directory:

```bash
cd frontend
# Copy the example env to the frontend folder
cp ../.env.example .env.local

# Install and run
npm install
npm run dev
```

**Configuring `frontend/.env.local`**: Ensure these public variables are set so the frontend knows where to route transactions:
- `NEXT_PUBLIC_USDC_ADDRESS`: The deployed Mock USDC token address on Base Sepolia.
- `NEXT_PUBLIC_VAULT_ADDRESS`: The deployed YieldVault contract address.
- `NEXT_PUBLIC_API_URL`: Set to `http://127.0.0.1:8000/api/summarize`.

### 3. Testing the Flow (Localhost)

Once both servers are running, navigate to `http://localhost:3000` in your browser and follow these steps to test the Agentic Yield flow:

1. **Connect Wallet:** Click the connect button in the top right to link your Base Sepolia wallet.
2. **Mint & Approve:** Use the "Mint 100 USDC" button to get mock tokens, then click "Approve Vault" to grant the smart contract allowance to pull the $0.01 fee.
3. **Trigger the Agent:** Enter a prompt in the AI section and hit submit.
4. **Watch the Magic:** You'll see the frontend automatically receive the 402 Challenge, sign the EIP-712 payload off-chain, and submit it to the FastAPI relayer. The UI will instantly update with the returned AI summary and the BaseScan transaction receipt!
