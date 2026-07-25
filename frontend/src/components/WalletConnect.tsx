'use client'

import { useAccount, useConnect, useDisconnect } from 'wagmi'
import { useEffect, useState } from 'react'

export default function WalletConnect() {
  const { address, isConnected } = useAccount()
  const { connectors, connect } = useConnect()
  const { disconnect } = useDisconnect()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  if (isConnected) {
    return (
      <div className="flex items-center gap-3 bg-neutral-900 px-3 py-1.5 rounded-md border border-neutral-800">
        <div className="h-1.5 w-1.5 rounded-full bg-green-500"></div>
        <span className="text-xs font-mono text-neutral-300">
          {address?.slice(0, 6)}...{address?.slice(-4)}
        </span>
        <button 
          onClick={() => disconnect()}
          className="text-xs text-neutral-500 hover:text-neutral-300 transition-colors ml-2"
        >
          Disconnect
        </button>
      </div>
    )
  }

  return (
    <button
      onClick={() => connect({ connector: connectors[0] })}
      className="bg-white hover:bg-neutral-200 text-black px-4 py-1.5 rounded-md text-sm font-medium transition-colors"
    >
      Connect Wallet
    </button>
  )
}
