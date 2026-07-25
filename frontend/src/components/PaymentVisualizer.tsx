'use client'

interface Props {
  currentStep: number;
}

export default function PaymentVisualizer({ currentStep }: Props) {
  const steps = [
    "Request Sent",
    "402 Intercepted",
    "Wallet Signed",
    "Settled On-Chain",
    "200 OK Served"
  ];

  return (
    <div className="w-full mb-10 mt-2">
      <div className="flex justify-between items-center relative">
        {/* Track Background */}
        <div className="absolute left-0 top-3 w-full h-[1px] bg-neutral-800 z-0">
           {/* Track Progress */}
           <div 
             className="h-full bg-neutral-300 transition-all duration-500 ease-out"
             style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
           ></div>
        </div>
        
        {steps.map((step, idx) => {
          const isActive = idx === currentStep;
          const isPast = idx < currentStep;
          
          return (
            <div key={idx} className="relative z-10 flex flex-col items-center gap-3">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 border
                ${isActive ? 'bg-white border-white text-black' : 
                  isPast ? 'bg-neutral-800 border-neutral-700' : 'bg-[#09090b] border-neutral-800 text-neutral-600'}`}>
                {isPast ? (
                  <svg className="w-3 h-3 text-neutral-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <span className={`text-[10px] font-mono ${isActive ? 'text-black' : ''}`}>{idx + 1}</span>
                )}
              </div>
              <span className={`text-[10px] uppercase tracking-wider font-mono text-center absolute top-8 w-24 -ml-12 left-1/2
                ${isActive ? 'text-neutral-200' : isPast ? 'text-neutral-500' : 'text-neutral-700'}`}>
                {step}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
