import { useNavigate } from 'react-router-dom'
import { useFinance } from '../../context/FinanceContext'
import { formatCurrency } from '../../utils/formatters'

function ArrowIcon() {
  return (
    <svg width="17" height="10" viewBox="0 0 17 10" fill="none" aria-hidden="true">
      <path
        d="M11.6 1 L15.8 5 L11.6 9"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M15.4 5 H0.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

export function SummaryCards() {
  const navigate = useNavigate()
  const { summary, user } = useFinance()
  const budgetPct =
    summary.totalBudget > 0
      ? Math.min(999, Math.round((summary.totalExpenses / summary.totalBudget) * 100))
      : 0

  return (
    <section className="w-full max-w-[1240px] mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-[26px]">
        {/* Left Feature Block — #202023, 36px radius, 56px padding */}
        <div className="bg-[#202023] rounded-[36px] p-8 sm:p-[56px] flex flex-col items-start justify-between">
          <div>
            <p className="font-display text-6xl sm:text-[96px] leading-none tracking-[-0.015em] text-[#F8F6F3] tabular-nums">
              {formatCurrency(summary.totalBalance, user.currency)}
            </p>
            <p className="max-w-[430px] pt-[22px] font-light text-[15px] leading-[27px] text-[#F8F6F3A8]">
              Your live net position across cash and linked accounts, dynamically recalculated
              with every transaction, bill, and savings target.
            </p>
          </div>

          <div className="w-full pt-[56px]">
            <dl className="w-full flex flex-col">
              <div className="spec-row">
                <dt className="spec-row-label">Monthly income</dt>
                <dd className="spec-row-value">
                  {formatCurrency(summary.totalIncome, user.currency)}
                </dd>
              </div>
              <div className="spec-row">
                <dt className="spec-row-label">Monthly expenses</dt>
                <dd className="spec-row-value">
                  {formatCurrency(summary.totalExpenses, user.currency)}
                </dd>
              </div>
              <div className="spec-row">
                <dt className="spec-row-label">Safe to spend today</dt>
                <dd className="spec-row-value">
                  {formatCurrency(summary.safeToSpendDaily, user.currency)}
                </dd>
              </div>
              <div className="spec-row">
                <dt className="spec-row-label">Budget utilization</dt>
                <dd className="spec-row-value">{budgetPct}%</dd>
              </div>
            </dl>

            <div className="pt-[28px]">
              <button
                type="button"
                onClick={() => navigate('/transactions')}
                className="btn-paper-quiet cursor-pointer"
              >
                <span>Explore ledger</span>
                <ArrowIcon />
              </button>
            </div>
          </div>
        </div>

        {/* Right Feature Block — Deep navy editorial readout plate */}
        <div className="bg-[#0D1330] rounded-[36px] p-8 sm:p-[56px] flex flex-col justify-between min-h-[460px] border border-[#F8F6F31A]">
          <div>
            <p className="text-[12px] tracking-[0.14em] uppercase text-[#F8F6F385]">
              Cycle overview
            </p>
            <h3 className="font-display text-5xl sm:text-[64px] leading-[1.06] tracking-[-0.015em] text-[#F8F6F3] mt-4">
              {summary.savingsRate}% of your income remains unspent.
            </h3>
          </div>

          <div className="pt-12">
            <dl className="w-full flex flex-col">
              <div className="spec-row">
                <dt className="spec-row-label">Remaining budget</dt>
                <dd className="spec-row-value">
                  {formatCurrency(summary.remainingBudget, user.currency)}
                </dd>
              </div>
              <div className="spec-row">
                <dt className="spec-row-label">Upcoming bills</dt>
                <dd className="spec-row-value">
                  {formatCurrency(summary.upcomingBillsTotal, user.currency)}
                </dd>
              </div>
              <div className="spec-row">
                <dt className="spec-row-label">Planned savings</dt>
                <dd className="spec-row-value">
                  {formatCurrency(summary.plannedSavings, user.currency)}
                </dd>
              </div>
              <div className="spec-row">
                <dt className="spec-row-label">Days left in cycle</dt>
                <dd className="spec-row-value">{summary.daysLeft} days</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}
