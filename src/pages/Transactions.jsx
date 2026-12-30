import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpDown, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useFinance } from '../context/FinanceContext'
import {
  CATEGORIES,
  INCOME_CATEGORIES,
  MOTION_EASE,
} from '../utils/constants'
import { formatCurrency, formatFullDate } from '../utils/formatters'
import { CategoryIcon } from '../components/common/CategoryIcon'
import { EmptyState } from '../components/common/EmptyState'

export default function Transactions() {
  const {
    transactions,
    user,
    globalSearch,
    setGlobalSearch,
    openAddTransactionModal,
    deleteTransaction,
  } = useFinance()

  const [typeFilter, setTypeFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortBy, setSortBy] = useState('date-desc')

  const allCategories = useMemo(
    () => [...new Set([...CATEGORIES, ...INCOME_CATEGORIES])],
    []
  )

  const filtered = useMemo(() => {
    const q = globalSearch.trim().toLowerCase()
    return transactions
      .filter((t) => {
        if (typeFilter !== 'all' && t.type !== typeFilter) return false
        if (categoryFilter !== 'all' && t.category !== categoryFilter) return false
        if (dateFrom && t.date < dateFrom) return false
        if (dateTo && t.date > dateTo) return false
        if (
          q &&
          !t.title.toLowerCase().includes(q) &&
          !(t.description || '').toLowerCase().includes(q) &&
          !t.category.toLowerCase().includes(q)
        ) {
          return false
        }
        return true
      })
      .sort((a, b) => {
        if (sortBy === 'date-desc') return a.date < b.date ? 1 : -1
        if (sortBy === 'date-asc') return a.date > b.date ? 1 : -1
        if (sortBy === 'amount-desc') return b.amount - a.amount
        if (sortBy === 'amount-asc') return a.amount - b.amount
        return 0
      })
  }, [transactions, globalSearch, typeFilter, categoryFilter, dateFrom, dateTo, sortBy])

  const filteredIncome = filtered
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + Number(t.amount || 0), 0)
  const filteredExpense = filtered
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + Number(t.amount || 0), 0)

  const hasFilters =
    globalSearch || typeFilter !== 'all' || categoryFilter !== 'all' || dateFrom || dateTo

  const clearFilters = () => {
    setGlobalSearch('')
    setTypeFilter('all')
    setCategoryFilter('all')
    setDateFrom('')
    setDateTo('')
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: MOTION_EASE }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-[36px] font-medium text-[#1C221E] tracking-[-0.02em] leading-tight">
            Transactions
          </h1>
          <p className="text-[15px] text-[#77786F] mt-1.5">
            Search, filter, and manage every recorded income and expense.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openAddTransactionModal(null)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#3A5A40] hover:bg-[#2D4732] text-[#FAF8F5] text-sm font-medium transition-colors shadow-sm self-start sm:self-auto cursor-pointer"
        >
          <Plus size={16} />
          Add transaction
        </button>
      </div>

      {/* Filter & Summary strip */}
      <div className="card-surface p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-3">
          <div className="xl:col-span-4 relative">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A8B82]"
            />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search by title, note, or category..."
              className="editorial-input w-full pl-9 pr-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="xl:col-span-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="editorial-input w-full px-3 py-2.5 text-sm"
            >
              <option value="all">All types</option>
              <option value="expense">Expenses only</option>
              <option value="income">Income only</option>
            </select>
          </div>

          <div className="xl:col-span-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="editorial-input w-full px-3 py-2.5 text-sm"
            >
              <option value="all">All categories</option>
              {allCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="xl:col-span-2">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="editorial-input w-full px-3 py-2.5 text-sm"
              aria-label="From date"
            />
          </div>

          <div className="xl:col-span-2">
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="editorial-input w-full px-3 py-2.5 text-sm"
              aria-label="To date"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#F0ECE4] text-xs">
          <div className="flex items-center gap-4 flex-wrap text-[#6A6B62]">
            <span>
              Showing <strong className="text-[#1C221E]">{filtered.length}</strong> entries
            </span>
            <span className="tabular-nums">
              In: <strong className="text-[#3A5A40]">{formatCurrency(filteredIncome, user.currency)}</strong>
            </span>
            <span className="tabular-nums">
              Out: <strong className="text-[#C86D51]">{formatCurrency(filteredExpense, user.currency)}</strong>
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-[#3A5A40] font-medium hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>

          <div className="inline-flex items-center gap-2">
            <ArrowUpDown size={13} className="text-[#8A8B82]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent text-xs font-medium text-[#1C221E] focus:outline-none cursor-pointer"
            >
              <option value="date-desc">Newest first</option>
              <option value="date-asc">Oldest first</option>
              <option value="amount-desc">Highest amount</option>
              <option value="amount-asc">Lowest amount</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card-surface p-4 sm:p-6">
        {filtered.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No matching transactions"
            description="Try adjusting your search query, category, or date range to see more entries."
            action={
              hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-4 py-2 rounded-full bg-[#FAF8F5] border border-[#E8E3DA] text-sm font-medium text-[#1C221E] hover:bg-[#F2EFE8] cursor-pointer"
                >
                  Clear filters
                </button>
              )
            }
          />
        ) : (
          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full min-w-[760px] border-collapse">
              <thead>
                <tr className="border-b border-[#EFECE4] text-left text-[11px] font-medium uppercase tracking-wider text-[#8A8B82]">
                  <th className="py-3 pr-4">Transaction</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 pl-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3EFE8]">
                {filtered.map((txn) => (
                  <tr key={txn.id} className="hover:bg-[#FAF8F5] transition-colors">
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-3">
                        <CategoryIcon category={txn.category} size={15} />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#1C221E] truncate max-w-[260px]">
                            {txn.title}
                          </p>
                          {txn.description && (
                            <p className="text-[11px] text-[#8A8B82] truncate max-w-[260px]">
                              {txn.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-xs text-[#55564E] bg-[#F7F4EF] px-2.5 py-1 rounded-full whitespace-nowrap">
                        {txn.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-sm text-[#6A6B62] whitespace-nowrap">
                      {formatFullDate(txn.date)}
                    </td>
                    <td className="py-3.5 px-4 text-sm text-[#6A6B62] whitespace-nowrap">
                      {txn.paymentMethod}
                    </td>
                    <td
                      className={`py-3.5 px-4 text-right text-sm font-medium tabular-nums whitespace-nowrap ${
                        txn.type === 'income' ? 'text-[#3A5A40]' : 'text-[#1C221E]'
                      }`}
                    >
                      {txn.type === 'income' ? '+' : '−'}
                      {formatCurrency(txn.amount, user.currency)}
                    </td>
                    <td className="py-3.5 pl-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openAddTransactionModal(txn)}
                          className="p-2 rounded-lg text-[#77786F] hover:text-[#3A5A40] hover:bg-[#E9EFE9] transition-colors cursor-pointer"
                          title="Edit transaction"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteTransaction(txn.id)}
                          className="p-2 rounded-lg text-[#77786F] hover:text-[#C86D51] hover:bg-[#F9ECE7] transition-colors cursor-pointer"
                          title="Delete transaction"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </motion.div>
  )
}
