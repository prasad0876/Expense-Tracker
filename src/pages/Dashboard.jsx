import { useNavigate } from 'react-router-dom'
import { SummaryCards } from '../components/dashboard/SummaryCards'
import { SpendingChart } from '../components/charts/SpendingChart'
import { CategoryDonut } from '../components/charts/CategoryDonut'
import { SafeToSpendCard } from '../components/dashboard/SafeToSpendCard'
import { InsightsCard } from '../components/dashboard/InsightsCard'
import { RecentTransactions } from '../components/dashboard/RecentTransactions'
import { useFinance } from '../context/FinanceContext'

function ArrowIcon() {
  return (
    <svg width="17" height="10" viewBox="0 0 17 10" fill="none" aria-hidden="true">
      <path
        d="M11.6 1 L15.8 5 L11.6 9"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M15.4 5 H0.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { openAddTransactionModal } = useFinance()

  return (
    <div className="w-full bg-[#07070A]">
      {/* SECTION 1 — HERO (#0D1330, bottom 80px curve, top-down scrim) */}
      <section className="relative w-full min-h-[760px] lg:min-h-[820px] bg-[#0D1330] rounded-b-[80px] overflow-hidden flex flex-col items-center justify-center px-6 text-center">
        {/* Top-down scrim */}
        <div className="hero-scrim absolute top-0 left-0 right-0 h-[560px] pointer-events-none" />

        <div className="relative z-10 max-w-[1240px] mx-auto pt-16 flex flex-col items-center">
          <h1 className="font-display text-[48px] sm:text-[72px] lg:text-[96px] leading-[1.06] tracking-[-0.015em] text-[#F8F6F3] lg:whitespace-nowrap">
            Your money, in perspective.
          </h1>
          <p className="max-w-[620px] pt-[12px] font-light text-[15px] leading-[27px] text-[#F8F6F3D9]">
            A personal finance ledger tuned for quiet clarity. Live balances, mindful budgets,
            upcoming bills, and daily safe-to-spend estimates in INR.
          </p>

          <div className="pt-[48px] flex items-center justify-center gap-[16px] flex-wrap">
            <button
              type="button"
              onClick={() => openAddTransactionModal(null)}
              className="btn-paper-filled cursor-pointer"
            >
              <span>Add Expense</span>
              <ArrowIcon />
            </button>
            <button
              type="button"
              onClick={() => navigate('/analytics')}
              className="btn-paper-ghost cursor-pointer"
            >
              View Analytics
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 2 — FEATURE BAND (#07070A) */}
      <div className="w-full max-w-[1240px] mx-auto px-6 sm:px-8 lg:px-0 py-[80px] space-y-[64px]">
        <div className="text-center">
          <h2 className="font-display text-4xl sm:text-[72px] leading-[1.08] tracking-[-0.015em] text-[#F8F6F3]">
            So everything else can wait.
          </h2>
        </div>

        <SummaryCards />

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-[26px]">
          <div className="lg:col-span-8">
            <SpendingChart />
          </div>
          <div className="lg:col-span-4">
            <CategoryDonut />
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-[26px]">
          <div className="lg:col-span-5">
            <SafeToSpendCard />
          </div>
          <div className="lg:col-span-7">
            <InsightsCard />
          </div>
        </section>

        <RecentTransactions />
      </div>

      {/* SECTION 3 — CLOSING CTA (#05070F) */}
      <section className="w-full bg-[#05070F] border-t border-[#F8F6F31A] py-24 px-6 text-center">
        <div className="max-w-[640px] mx-auto flex flex-col items-center">
          <h2 className="font-display text-5xl sm:text-[72px] leading-[1.08] tracking-[-0.015em] text-[#F8F6F3]">
            Stay in control.
          </h2>
          <p className="max-w-[530px] pt-6 font-light text-[15px] leading-[27px] text-[#F8F6F3A8]">
            Import bank statements, scan receipts, and keep every rupee accounted for inside one
            calm, persistent workspace.
          </p>
          <div className="pt-8">
            <button
              type="button"
              onClick={() => navigate('/import')}
              className="btn-paper-filled cursor-pointer"
            >
              <span>Import Statement</span>
              <ArrowIcon />
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
