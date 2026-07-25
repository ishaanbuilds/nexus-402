import WalletConnect from '@/components/WalletConnect'
import MintApprove from '@/components/MintApprove'
import PromptBox from '@/components/PromptBox'
import DeveloperDashboard from '@/components/DeveloperDashboard'

export default function Home() {
  return (
    <main className="min-h-screen bg-[#09090b] text-neutral-50 font-sans selection:bg-neutral-800">
      <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col min-h-screen">
        {/* Header */}
        <header className="flex justify-between items-center mb-20 border-b border-neutral-800/50 pb-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-neutral-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-neutral-900" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-white leading-tight">Nexus-402</h1>
              <p className="text-[10px] text-neutral-500 font-mono uppercase tracking-widest">Agentic Payments</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <MintApprove />
            <WalletConnect />
          </div>
        </header>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col lg:flex-row gap-16 pb-12">
          {/* Left Column: Interaction */}
          <div className="flex-1 flex flex-col">
            <div className="max-w-2xl w-full">
              {/* MVP Disclaimer Pill */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[11px] font-medium text-neutral-400 mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500/80 shadow-[0_0_8px_rgba(59,130,246,0.5)]"></span>
                MVP Demo: The core Nexus-402 product is our Python SDK middleware and on-chain Yield Router.
              </div>

              <h2 className="text-4xl font-medium tracking-tight mb-4 text-white">
                Monetize AI Agents.
              </h2>
              <p className="text-neutral-400 text-base mb-12 max-w-xl leading-relaxed">
                Experience the HTTP 402 Payment Required flow. Write a prompt, authorize a micro-transaction, and watch developer yields compound instantly on-chain.
              </p>
              
              <PromptBox />
            </div>
          </div>
          
          {/* Right Column: Dashboard */}
          <div className="w-full lg:w-80 shrink-0">
            <DeveloperDashboard />
          </div>
        </div>
      </div>
    </main>
  )
}
