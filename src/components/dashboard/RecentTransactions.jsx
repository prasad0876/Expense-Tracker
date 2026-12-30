import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useFinance } from '../../context/FinanceContext'
import { formatCurrency, formatShortDate } from '../../utils/formatters'
import { CategoryIcon } from '../common/CategoryIcon'

export function RecentTransactions() {
  const navigate = useNavigate()
  const { transactions, user, openAddTransactionModal } = useFinance()
  const [filter, setFilter] = useState('all')

  const visible = useMemo(() => {
    const sorted = [...transactions].sort((a, b) => (a.date < b.date ? 1 : -1))
    const filtered = filter === 'all' ? sorted : sorted.filter((t) => t.type === filter)
    return filtered.slice(0, 7)
  }, [transactions, filter])

  return (
    <div className="card-surface p-6 sm:p-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
        <div>
          <h2 className="font-display text-[22px] font-medium text-[#1C221E] leading-tight">
            Recent transactions
          </h2>
          <p className="text-sm text-[#77786F] mt-1">
            Latest recorded inflows and expenses
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="inline-flex p-1 rounded-full bg-[#F7F4EF] border border-[#E8E3DA]">
            {[
              { id: 'all', label: 'All' },
              { id: 'income', label: 'Income' },
              { id: 'expense', label: 'Expenses' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  filter === tab.id
                    ? 'bg-white text-[#1C221E] shadow-sm'
                    : 'text-[#77786F] hover:text-[#1C221E]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigate('/transactions')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#3A5A40] hover:text-[#2D4732] transition-colors cursor-pointer"
          >
            <span>View all</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto -mx-2 px-2">
        <table className="w-full min-w-[620px] border-collapse">
          <thead>
            <tr className="border-b border-[#EFECE4] text-left text-[11px] font-medium uppercase tracking-wider text-[#8A8B82]">
              <th className="py-3 pr-4">Transaction</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Method</th>
              <th className="py-3 pl-4 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3EFE8]">
            {visible.map((txn) => (
              <tr
                key={txn.id}
                onClick={() => openAddTransactionModal(txn)}
                className="group hover:bg-[#FAF8F5] transition-colors cursor-pointer"
              >
                <td className="py-3.5 pr-4">
                  <div className="flex items-center gap-3">
                    <CategoryIcon category={txn.category} size={15} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#1C221E] truncate max-w-[240px]">
                        {txn.title}
                      </p>
                      <p className="text-[11px] text-[#8A8B82] capitalize">{txn.type}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3.5 px-4">
                  <span className="text-xs text-[#55564E] bg-[#F7F4EF] px-2.5 py-1 rounded-full">
                    {txn.category}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-sm text-[#6A6B62] whitespace-nowrap">
                  {formatShortDate(txn.date)}
                </td>
                <td className="py-3.5 px-4 text-sm text-[#6A6B62] whitespace-nowrap">
                  {txn.paymentMethod}
                </td>
                <td
                  className={`py-3.5 pl-4 text-right text-sm font-medium tabular-nums whitespace-nowrap ${
                    txn.type === 'income' ? 'text-[#3A5A40]' : 'text-[#1C221E]'
                  }`}
                >
                  {txn.type === 'income' ? '+' : '−'}
                  {formatCurrency(txn.amount, user.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
