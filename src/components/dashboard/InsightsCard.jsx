import { useFinance } from '../../context/FinanceContext'

export function InsightsCard() {
  const { insights } = useFinance()

  return (
    <div className="bg-[#202023] rounded-[36px] p-8 sm:p-[50px] flex flex-col justify-between h-full border border-[#F8F6F31A]">
      <div>
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-3xl text-[#F8F6F3]">Spending insights</h2>
            <p className="text-[13px] text-[#F8F6F385] mt-1">Plain-language observations</p>
          </div>
          <span className="text-[11px] uppercase tracking-[0.12em] px-3 py-1 rounded-full border border-[#F8F6F338] text-[#F8F6F3A8] shrink-0">
            Demo data
          </span>
        </div>

        <div className="flex flex-col">
          {insights.map((item) => (
            <div key={item.id} className="py-5 border-t border-[#F8F6F31A]">
              <p className="text-[13px] font-medium text-[#F8F6F3] mb-1.5">{item.title}</p>
              <p className="font-light text-[15px] leading-[26px] text-[#F8F6F3A8]">
                {item.text}
              </p>
              <p className="text-[11px] text-[#F8F6F385] mt-2">{item.meta}</p>
            </div>
          ))}
        </div>
      </div>

      <p className="text-[12px] text-[#F8F6F385] pt-4 border-t border-[#F8F6F31A]">
        AI-generated explanations will connect via the FastAPI + Gemini backend once configured.
      </p>
    </div>
  )
}
