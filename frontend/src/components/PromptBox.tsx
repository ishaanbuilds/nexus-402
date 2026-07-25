'use client'

import { useState } from 'react'
import { useAccount, useSignTypedData } from 'wagmi'
import PaymentVisualizer from './PaymentVisualizer'

const API_URL = "http://127.0.0.1:8000/api/summarize";

export default function PromptBox() {
  const [prompt, setPrompt] = useState('');
  const [step, setStep] = useState(0);
  const [summary, setSummary] = useState('');
  const [txHash, setTxHash] = useState('');
  const [error, setError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showToast, setShowToast] = useState(false);
  
  const { address } = useAccount();
  const { signTypedDataAsync } = useSignTypedData();

  const handleGenerate = async () => {
    if (!prompt || isProcessing) return;
    if (!address) {
      setError("Please connect wallet to continue.");
      return;
    }
    
    setError('');
    setSummary('');
    setTxHash('');
    setIsProcessing(true);
    setStep(1); // Request Sent
    
    try {
      // 1. Initial Request (will fail with 402)
      const res1 = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: prompt })
      });
      
      if (res1.status !== 402) {
        const data = await res1.json();
        setSummary(data.summary);
        setStep(4);
        setIsProcessing(false);
        return;
      }
      
      setStep(1); // 402 Intercepted
      const challenge = await res1.json();
      const payload = challenge.detail;
      
      // 2. Sign EIP-712 payload with Wallet
      const domain = {
        name: "Nexus402",
        version: "1",
        chainId: payload.chainId,
        verifyingContract: payload.contract as `0x${string}`
      };
      
      const types = {
        Payment: [
          { name: "developer", type: "address" },
          { name: "amount", type: "uint256" },
          { name: "nonce", type: "uint256" }
        ]
      };
      
      const message = {
        developer: payload.developer,
        amount: BigInt(payload.amount),
        nonce: BigInt(payload.nonce)
      };

      const signature = await signTypedDataAsync({
        domain,
        types,
        primaryType: 'Payment',
        message
      });
      
      setStep(2); // Wallet Signed
      
      // 3. Retry with signature
      const res2 = await fetch(API_URL, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'X-Payment-Signature': signature,
          'X-Payment-Nonce': payload.nonce.toString(),
          'X-User-Address': address
        },
        body: JSON.stringify({ text: prompt })
      });
      
      if (!res2.ok) {
        throw new Error(`Payment settlement failed: ${await res2.text()}`);
      }
      
      setStep(3); // Settled On-Chain
      
      const data = await res2.json();
      const txHash = data.tx_hash || res2.headers.get('x-transaction-receipt');
      if (txHash) setTxHash(txHash);
      
      setSummary(data.summary);
      setStep(4); // 200 OK

      setShowToast(true);
      setTimeout(() => setShowToast(false), 4000);
      
    } catch (err: any) {
      if (err.message?.includes('User rejected')) {
         setError("Signature request rejected.");
      } else {
         setError("Payment settlement failed.");
      }
      setStep(0);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      <PaymentVisualizer currentStep={step} />
      
      <div className="bg-[#0c0c0e] border border-neutral-800 rounded-xl p-6 relative shadow-sm">
        <label className="block text-neutral-300 text-sm mb-3 font-medium">Query</label>
        <textarea 
          className="w-full bg-[#09090b] border border-neutral-800 rounded-lg p-3 text-neutral-200 focus:outline-none focus:border-neutral-500 transition-colors min-h-[120px] resize-none text-sm placeholder:text-neutral-700"
          placeholder="Enter prompt for AI..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          disabled={isProcessing}
        ></textarea>
        
        <div className="mt-4 flex justify-between items-center">
          <span className="text-neutral-500 text-xs font-mono">Cost: $0.01 USDC</span>
          <button 
            onClick={handleGenerate}
            disabled={isProcessing || !prompt}
            className="bg-white text-black px-5 py-2 rounded-md text-sm font-medium hover:bg-neutral-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isProcessing ? (
              <>
                <svg className="animate-spin h-4 w-4 text-neutral-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                Processing Flow...
              </>
            ) : 'Generate AI Summary'}
          </button>
        </div>
        
        {error && (
          <div className="mt-4 text-xs text-neutral-500 flex items-center gap-2 border border-neutral-800 bg-neutral-900/50 p-2 rounded-md">
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-500"></span>
            {error}
          </div>
        )}
      </div>
      
      {summary && (
        <div className="bg-[#0c0c0e] border border-neutral-800 rounded-xl p-6 shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-500">
          <div className="flex justify-between items-start mb-4">
            <h4 className="text-neutral-300 text-sm font-medium">Response</h4>
          </div>
          <p className="text-neutral-400 text-sm leading-relaxed whitespace-pre-wrap">{summary}</p>
          
          {txHash && (
            <div className="mt-4 pt-4 border-t border-white/10 flex flex-col md:flex-row md:items-center justify-between text-xs text-neutral-400">
              <span>Settlement Receipt:</span>
              <a 
                href={`https://sepolia.basescan.org/tx/${txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 hover:text-emerald-300 hover:underline transition-colors font-mono mt-1 md:mt-0"
              >
                {txHash.slice(0, 6)}...{txHash.slice(-4)} ↗
              </a>
            </div>
          )}
        </div>
      )}

      {/* Micro-Feedback Toast */}
      {showToast && (
        <div className="fixed bottom-6 right-6 bg-neutral-900 border border-neutral-800 text-neutral-300 text-xs px-4 py-3 rounded-lg shadow-sm flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4 duration-500 z-50">
          <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
          Payment settled on Base Sepolia.
        </div>
      )}
    </div>
  )
}
