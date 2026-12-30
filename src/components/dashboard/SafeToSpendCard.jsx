import { motion } from 'framer-motion'
import { useFinance } from '../../context/FinanceContext'
import { MOTION_EASE } from '../../utils/constants'
import { formatCurrency } from '../../utils/formatters'

export function SafeToSpendCard() {
  const { summary, user } = useFinance()
  const usedPct =
    summary.safeToSpendDaily > 0
      ? Math.min(100, Math.round((summary.spentToday / summary.safeToSpendDaily) * 100))
      : 100

  return (
    <div className="bg-[#202023] rounded-[36px] p-8 sm:p-[50px] flex flex-col justify-between h-full border border-[#F8F6F31A]">
      <div>
        <p className="text-[12px] tracking-[0.12em] uppercase text-[#F8F6F385]">
          Safe to spend today
        </p>
        <div className="font-display text-6xl sm:text-[76px] leading-none text-[#F8F6F3] mt-4 tabular-nums">
          {formatCurrency(summary.safeToSpendDaily, user.currency)}
        </div>

        <div className="mt-8">
          <div className="flex items-center justify-between text-[13px] text-[#F8F6F3A8] mb-2.5">
            <span>Spent today: {formatCurrency(summary.spentToday, user.currency)}</span>
            <span className="tabular-nums">{usedPct}%</span>
          </div>
          <div className="h-[6px] rounded-full bg-[#F8F6F31A] overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${usedPct}%` }}
              transition={{ duration: 0.7, ease: MOTION_EASE }}
              className="h-full rounded-full bg-[#F8F6F3]"
            />
          </div>
        </div>

        <dl className="mt-8 flex flex-col">
          <div className="spec-row">
            <dt className="spec-row-label">Remaining monthly budget</dt>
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
        </dl>
      </div>

      <p className="mt-6 text-[12px] leading-[20px] text-[#F8F6F385]">
        Estimate based on your recorded income, budgets, upcoming bills, and planned savings —
        not a financial guarantee.
      </p>
    </div>
  )
}
