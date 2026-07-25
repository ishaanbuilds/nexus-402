'use client'

import { useEffect, useState } from 'react'
import { useAccount, useWriteContract } from 'wagmi'
import { parseAbi } from 'viem'

const MOCK_USDC_ADDRESS = process.env.NEXT_PUBLIC_USDC_ADDRESS || "0x2566F53DB5FFbd8fEFe55Fb082e965612a1276Ea";
const VAULT_ADDRESS = process.env.NEXT_PUBLIC_VAULT_ADDRESS || "0xBA3F9911109Ac3caC7f58e7c017B22cB4f2A3b9D";

export default function MintApprove() {
  const { address, isConnected } = useAccount()
  const { writeContractAsync } = useWriteContract()
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted || !isConnected) return null

  const handleMintAndApprove = async () => {
    try {
      setLoading(true)
      
      setStatus('Minting USDC...')
      await writeContractAsync({
        address: MOCK_USDC_ADDRESS,
        abi: parseAbi(['function mint(address to, uint256 amount)']),
        functionName: 'mint',
        args: [address!, BigInt(100 * 1e6)]
      })
      
      setStatus('Approving...')
      await writeContractAsync({
        address: MOCK_USDC_ADDRESS,
        abi: parseAbi(['function approve(address spender, uint256 amount)']),
        functionName: 'approve',
        args: [VAULT_ADDRESS, BigInt("1000000000000")] 
      })

      setStatus('Ready')
      setTimeout(() => setStatus(''), 5000)
    } catch (err: any) {
      setStatus('Failed')
      setTimeout(() => setStatus(''), 3000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <button 
      onClick={handleMintAndApprove}
      disabled={loading}
      className="bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-800 px-4 py-1.5 rounded-md text-sm transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {loading ? (
        <span className="flex items-center gap-2 text-neutral-400">
          <svg className="animate-spin h-3 w-3 text-neutral-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
          {status}
        </span>
      ) : status ? status : "Faucet: Mint & Approve"}
    </button>
  )
}
