import { useState } from 'react'
import { motion } from 'framer-motion'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useFinance } from '../context/FinanceContext'
import { CATEGORIES, MOTION_EASE } from '../utils/constants'
import { formatCurrency } from '../utils/formatters'
import { CategoryIcon } from '../components/common/CategoryIcon'
import { Modal } from '../components/common/Modal'

function getBudgetStatus(pct) {
  if (pct >= 100) {
    return {
      label: 'Budget exceeded',
      barColor: '#C86D51',
      badgeClass: 'bg-[#F9ECE7] text-[#A24F37]',
    }
  }
  if (pct >= 75) {
    return {
      label: 'Approaching limit',
      barColor: '#D4A373',
      badgeClass: 'bg-[#FAF2E8] text-[#9B6B3B]',
    }
  }
  return {
    label: 'Normal spending',
    barColor: '#3A5A40',
    badgeClass: 'bg-[#E9EFE9] text-[#2D4732]',
  }
}

export default function Budgets() {
  const { budgets, upsertBudget, deleteBudget, summary, user } = useFinance()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ category: CATEGORIES[0], limit: '' })

  const openNew = () => {
    setEditing(null)
    const unused = CATEGORIES.find((c) => !budgets.some((b) => b.category === c)) || CATEGORIES[0]
    setForm({ category: unused, limit: '' })
    setModalOpen(true)
  }

  const openEdit = (budget) => {
    setEditing(budget)
    setForm({ category: budget.category, limit: String(budget.limit) })
    setModalOpen(true)
  }

  const handleSave = (e) => {
    e.preventDefault()
    if (!Number(form.limit) || Number(form.limit) <= 0) return
    upsertBudget({ id: editing?.id, category: form.category, limit: Number(form.limit) })
    setModalOpen(false)
  }

  const overallPct =
    summary.totalBudget > 0
      ? Math.round((summary.totalExpenses / summary.totalBudget) * 100)
      : 0
  const overallStatus = getBudgetStatus(overallPct)

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: MOTION_EASE }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-[36px] font-medium text-[#1C221E] tracking-[-0.02em] leading-tight">
            Budgets
          </h1>
          <p className="text-[15px] text-[#77786F] mt-1.5">
            Set realistic monthly caps per category and pace your spending calmly.
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#3A5A40] hover:bg-[#2D4732] text-[#FAF8F5] text-sm font-medium transition-colors self-start sm:self-auto cursor-pointer"
        >
          <Plus size={16} />
          Add budget
        </button>
      </div>

      {/* Overall summary */}
      <div className="card-surface p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-medium uppercase tracking-wider text-[#77786F]">
              Combined monthly budget
            </span>
            <div className="flex items-baseline gap-2.5 mt-1.5">
              <span className="font-display text-3xl sm:text-[34px] font-medium text-[#1C221E] tabular-nums">
                {formatCurrency(summary.totalExpenses, user.currency)}
              </span>
              <span className="text-sm text-[#77786F] tabular-nums">
                spent of {formatCurrency(summary.totalBudget, user.currency)}
              </span>
            </div>
          </div>

          <span
            className={`inline-flex px-3 py-1.5 rounded-full text-xs font-medium self-start sm:self-auto ${overallStatus.badgeClass}`}
          >
            {overallStatus.label} · {overallPct}%
          </span>
        </div>

        <div className="mt-5 h-3 rounded-full bg-[#EFEAE0] overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, overallPct)}%` }}
            transition={{ duration: 0.7, ease: MOTION_EASE }}
            className="h-full rounded-full"
            style={{ backgroundColor: overallStatus.barColor }}
          />
        </div>
      </div>

      {/* Category budget cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {budgets.map((budget) => {
          const spent = summary.categoryTotalsMap[budget.category] || 0
          const pct = budget.limit > 0 ? Math.round((spent / budget.limit) * 100) : 0
          const status = getBudgetStatus(pct)
          const remaining = budget.limit - spent

          return (
            <div key={budget.id} className="card-surface p-6 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <CategoryIcon category={budget.category} size={16} />
                  <div className="min-w-0">
                    <h3 className="text-[15px] font-medium text-[#1C221E] truncate">
                      {budget.category}
                    </h3>
                    <span
                      className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${status.badgeClass}`}
                    >
                      {status.label}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(budget)}
                    className="p-1.5 rounded-lg text-[#77786F] hover:text-[#3A5A40] hover:bg-[#E9EFE9] cursor-pointer"
                    aria-label={`Edit ${budget.category} budget`}
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteBudget(budget.id)}
                    className="p-1.5 rounded-lg text-[#77786F] hover:text-[#C86D51] hover:bg-[#F9ECE7] cursor-pointer"
                    aria-label={`Delete ${budget.category} budget`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="mt-5">
                <div className="flex items-baseline justify-between gap-2 text-sm mb-2">
                  <span className="font-medium text-[#1C221E] tabular-nums">
                    {formatCurrency(spent, user.currency)}
                  </span>
                  <span className="text-xs text-[#77786F] tabular-nums">
                    of {formatCurrency(budget.limit, user.currency)}
                  </span>
                </div>

                <div className="h-2.5 rounded-full bg-[#EFEAE0] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, pct)}%` }}
                    transition={{ duration: 0.6, ease: MOTION_EASE }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: status.barColor }}
                  />
                </div>

                <p className="text-xs text-[#77786F] mt-2.5 tabular-nums">
                  {remaining >= 0
                    ? `${formatCurrency(remaining, user.currency)} remaining (${pct}% used)`
                    : `${formatCurrency(Math.abs(remaining), user.currency)} over limit (${pct}% used)`}
                </p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Add / Edit Budget Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit category budget' : 'Set category budget'}
        subtitle="Changes immediately recalculate your safe-to-spend estimate."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#5A5B53] mb-1.5">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              className="editorial-input w-full px-3.5 py-2.5 text-sm"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5A5B53] mb-1.5">
              Monthly limit (INR)
            </label>
            <input
              type="number"
              min="1"
              value={form.limit}
              onChange={(e) => setForm((p) => ({ ...p, limit: e.target.value }))}
              placeholder="e.g., 8000"
              className="editorial-input w-full px-3.5 py-2.5 text-sm tabular-nums"
              autoFocus
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm text-[#6A6B62] hover:bg-[#F7F4EF] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#3A5A40] hover:bg-[#2D4732] text-white text-sm font-medium cursor-pointer"
            >
              Save budget
            </button>
          </div>
        </form>
      </Modal>
    </motion.div>
  )
}
