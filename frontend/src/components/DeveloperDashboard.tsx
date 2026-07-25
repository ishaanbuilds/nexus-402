'use client'

import { useReadContract, useAccount } from 'wagmi'
import { parseAbi } from 'viem'
import { useEffect, useState } from 'react'

const VAULT_ADDRESS = process.env.NEXT_PUBLIC_VAULT_ADDRESS || "0xBA3F9911109Ac3caC7f58e7c017B22cB4f2A3b9D"

export default function DeveloperDashboard() {
  const { address } = useAccount()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const { data: balanceData } = useReadContract({
    address: VAULT_ADDRESS as `0x${string}`,
    abi: parseAbi(['function developerBalances(address) view returns (uint256)']),
    functionName: 'developerBalances',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
      refetchInterval: 5000,
    }
  })

  const rawBalance = balanceData ? Number(balanceData) : 0;
  const displayBalance = (rawBalance / 1e6).toFixed(2);
  const fakeApy = "12.4%";

  if (!mounted) return null;

  return (
    <div className="w-full space-y-6">
      <div className="bg-[#0c0c0e] border border-neutral-800 rounded-xl p-6 shadow-sm">
        <h3 className="text-neutral-500 text-xs font-mono mb-1 uppercase tracking-widest">Developer Vault</h3>
        <p className="text-sm text-neutral-400 mb-6">Compounding Yield (Mock Aave)</p>
        
        <div className="space-y-1 mb-8">
          <div className="text-3xl font-medium text-white tracking-tight flex items-baseline gap-1">
            <span className="text-neutral-500">$</span>
            {displayBalance}
          </div>
          <div className="flex items-center justify-between">
            <p className="text-xs text-neutral-500 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-neutral-400"></span>
              + {fakeApy} APY Active
            </p>
            <a 
              href={`https://sepolia.basescan.org/address/${VAULT_ADDRESS}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] font-mono text-neutral-500 hover:text-neutral-300 hover:underline transition-colors flex items-center gap-1"
            >
              YieldVault Contract ↗
            </a>
          </div>
        </div>
        
        <div className="p-4 bg-neutral-900/50 rounded-lg border border-neutral-800/50">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-neutral-500">Base Sepolia TVL</span>
            <span className="text-xs text-neutral-300 font-mono">$42,069.00</span>
          </div>
          <div className="w-full bg-neutral-800 rounded-full h-1 overflow-hidden">
            <div className="bg-neutral-400 h-1 w-[65%] rounded-full"></div>
          </div>
        </div>
        
        <button className="w-full mt-6 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 py-2 rounded-md text-sm transition-colors border border-neutral-800">
          Withdraw Earnings
        </button>
      </div>
    </div>
  )
}
