import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  CalendarClock,
  CheckCircle2,
  Pencil,
  PiggyBank,
  Plus,
  Trash2,
} from 'lucide-react'
import { useFinance } from '../context/FinanceContext'
import { CATEGORIES, MOTION_EASE } from '../utils/constants'
import { formatCurrency, formatFullDate, getTodayISO } from '../utils/formatters'
import { Modal } from '../components/common/Modal'

export default function BillsSavings() {
  const {
    bills,
    addBill,
    updateBill,
    deleteBill,
    savingsGoals,
    addSavingsGoal,
    updateSavingsGoal,
    deleteSavingsGoal,
    user,
  } = useFinance()

  // Bill modal state
  const [billModalOpen, setBillModalOpen] = useState(false)
  const [editingBill, setEditingBill] = useState(null)
  const [billForm, setBillForm] = useState({
    name: '',
    amount: '',
    dueDate: getTodayISO(),
    category: 'Bills & Utilities',
    status: 'upcoming',
  })

  // Savings modal state
  const [goalModalOpen, setGoalModalOpen] = useState(false)
  const [editingGoal, setEditingGoal] = useState(null)
  const [goalForm, setGoalForm] = useState({
    name: '',
    targetAmount: '',
    savedAmount: '',
    targetDate: '',
    note: '',
  })

  const openBillModal = (bill = null) => {
    setEditingBill(bill)
    setBillForm(
      bill
        ? {
            name: bill.name,
            amount: String(bill.amount),
            dueDate: bill.dueDate,
            category: bill.category || 'Bills & Utilities',
            status: bill.status,
          }
        : {
            name: '',
            amount: '',
            dueDate: getTodayISO(),
            category: 'Bills & Utilities',
            status: 'upcoming',
          }
    )
    setBillModalOpen(true)
  }

  const saveBill = (e) => {
    e.preventDefault()
    if (!billForm.name.trim() || !Number(billForm.amount)) return
    if (editingBill) {
      updateBill(editingBill.id, billForm)
    } else {
      addBill(billForm)
    }
    setBillModalOpen(false)
  }

  const openGoalModal = (goal = null) => {
    setEditingGoal(goal)
    setGoalForm(
      goal
        ? {
            name: goal.name,
            targetAmount: String(goal.targetAmount),
            savedAmount: String(goal.savedAmount),
            targetDate: goal.targetDate || '',
            note: goal.note || '',
          }
        : {
            name: '',
            targetAmount: '',
            savedAmount: '0',
            targetDate: '',
            note: '',
          }
    )
    setGoalModalOpen(true)
  }

  const saveGoal = (e) => {
    e.preventDefault()
    if (!goalForm.name.trim() || !Number(goalForm.targetAmount)) return
    if (editingGoal) {
      updateSavingsGoal(editingGoal.id, goalForm)
    } else {
      addSavingsGoal(goalForm)
    }
    setGoalModalOpen(false)
  }

  const upcomingTotal = bills
    .filter((b) => b.status !== 'paid')
    .reduce((s, b) => s + Number(b.amount || 0), 0)

  const totalSaved = savingsGoals.reduce((s, g) => s + Number(g.savedAmount || 0), 0)
  const totalTarget = savingsGoals.reduce((s, g) => s + Number(g.targetAmount || 0), 0)

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: MOTION_EASE }}
      className="space-y-8"
    >
      <div>
        <h1 className="font-display text-3xl sm:text-[36px] font-medium text-[#1C221E] tracking-[-0.02em] leading-tight">
          Bills & Savings
        </h1>
        <p className="text-[15px] text-[#77786F] mt-1.5">
          Keep upcoming obligations visible and nurture your long-term savings goals.
        </p>
      </div>

      {/* Section 1: Upcoming Bills */}
      <section className="card-surface p-6 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F9ECE7] text-[#C86D51] flex items-center justify-center shrink-0">
              <CalendarClock size={19} />
            </div>
            <div>
              <h2 className="font-display text-2xl font-medium text-[#1C221E] leading-tight">
                Upcoming bills
              </h2>
              <p className="text-sm text-[#77786F] mt-0.5 tabular-nums">
                {formatCurrency(upcomingTotal, user.currency)} currently pending
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openBillModal(null)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#3A5A40] hover:bg-[#2D4732] text-white text-sm font-medium self-start sm:self-auto cursor-pointer"
          >
            <Plus size={15} />
            Add bill
          </button>
        </div>

        <div className="divide-y divide-[#F3EFE8]">
          {bills.map((bill) => {
            const isPaid = bill.status === 'paid'
            return (
              <div
                key={bill.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <button
                    type="button"
                    onClick={() =>
                      updateBill(bill.id, { status: isPaid ? 'upcoming' : 'paid' })
                    }
                    className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                      isPaid
                        ? 'bg-[#3A5A40] border-[#3A5A40] text-white'
                        : 'border-[#CFC7B8] text-transparent hover:border-[#3A5A40]'
                    }`}
                    title={isPaid ? 'Mark as upcoming' : 'Mark as paid'}
                  >
                    <CheckCircle2 size={14} />
                  </button>
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium truncate ${
                        isPaid ? 'text-[#8A8B82] line-through' : 'text-[#1C221E]'
                      }`}
                    >
                      {bill.name}
                    </p>
                    <p className="text-xs text-[#77786F] mt-0.5">
                      Due {formatFullDate(bill.dueDate)} · {bill.category}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 pl-9 sm:pl-0">
                  <span
                    className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                      isPaid
                        ? 'bg-[#E9EFE9] text-[#2D4732]'
                        : 'bg-[#FAF2E8] text-[#9B6B3B]'
                    }`}
                  >
                    {isPaid ? 'Paid' : 'Upcoming'}
                  </span>
                  <span className="text-sm font-medium text-[#1C221E] tabular-nums min-w-[78px] text-right">
                    {formatCurrency(bill.amount, user.currency)}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openBillModal(bill)}
                      className="p-1.5 rounded-lg text-[#77786F] hover:text-[#3A5A40] hover:bg-[#E9EFE9] cursor-pointer"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteBill(bill.id)}
                      className="p-1.5 rounded-lg text-[#77786F] hover:text-[#C86D51] hover:bg-[#F9ECE7] cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Section 2: Planned Savings */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E9EFE9] text-[#3A5A40] flex items-center justify-center shrink-0">
              <PiggyBank size={20} />
            </div>
            <div>
              <h2 className="font-display text-2xl font-medium text-[#1C221E] leading-tight">
                Planned savings
              </h2>
              <p className="text-sm text-[#77786F] mt-0.5 tabular-nums">
                {formatCurrency(totalSaved, user.currency)} saved across{' '}
                {formatCurrency(totalTarget, user.currency)} in targets
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openGoalModal(null)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#E8E3DA] hover:bg-[#FAF8F5] text-[#1C221E] text-sm font-medium self-start sm:self-auto cursor-pointer"
          >
            <Plus size={15} />
            New goal
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {savingsGoals.map((goal) => {
            const pct =
              goal.targetAmount > 0
                ? Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100))
                : 0
            return (
              <div key={goal.id} className="card-surface p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-xl text-[#1C221E]">{goal.name}</h3>
                      {goal.note && (
                        <p className="text-xs text-[#77786F] mt-1">{goal.note}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openGoalModal(goal)}
                        className="p-1.5 rounded-lg text-[#77786F] hover:text-[#3A5A40] hover:bg-[#E9EFE9] cursor-pointer"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSavingsGoal(goal.id)}
                        className="p-1.5 rounded-lg text-[#77786F] hover:text-[#C86D51] hover:bg-[#F9ECE7] cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 flex items-baseline justify-between gap-2">
                    <span className="font-display text-2xl font-medium text-[#3A5A40] tabular-nums">
                      {formatCurrency(goal.savedAmount, user.currency)}
                    </span>
                    <span className="text-xs text-[#77786F] tabular-nums">
                      of {formatCurrency(goal.targetAmount, user.currency)}
                    </span>
                  </div>

                  <div className="mt-2.5 h-2.5 rounded-full bg-[#EFEAE0] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.7, ease: MOTION_EASE }}
                      className="h-full rounded-full bg-[#3A5A40]"
                    />
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#F0ECE4] flex items-center justify-between text-xs text-[#77786F]">
                  <span className="font-medium text-[#3A5A40] tabular-nums">{pct}% funded</span>
                  <span>
                    {goal.targetDate ? `Target ${formatFullDate(goal.targetDate)}` : 'No deadline'}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Bill Modal */}
      <Modal
        isOpen={billModalOpen}
        onClose={() => setBillModalOpen(false)}
        title={editingBill ? 'Edit bill' : 'Add upcoming bill'}
        maxWidth="max-w-md"
      >
        <form onSubmit={saveBill} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#5A5B53] mb-1.5">Bill name</label>
            <input
              type="text"
              value={billForm.name}
              onChange={(e) => setBillForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="e.g., Internet, Rent, Insurance"
              className="editorial-input w-full px-3.5 py-2.5 text-sm"
              autoFocus
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#5A5B53] mb-1.5">
                Amount (INR)
              </label>
              <input
                type="number"
                min="1"
                value={billForm.amount}
                onChange={(e) => setBillForm((p) => ({ ...p, amount: e.target.value }))}
                className="editorial-input w-full px-3.5 py-2.5 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5A5B53] mb-1.5">Due date</label>
              <input
                type="date"
                value={billForm.dueDate}
                onChange={(e) => setBillForm((p) => ({ ...p, dueDate: e.target.value }))}
                className="editorial-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#5A5B53] mb-1.5">Category</label>
              <select
                value={billForm.category}
                onChange={(e) => setBillForm((p) => ({ ...p, category: e.target.value }))}
                className="editorial-input w-full px-3.5 py-2.5 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5A5B53] mb-1.5">Status</label>
              <select
                value={billForm.status}
                onChange={(e) => setBillForm((p) => ({ ...p, status: e.target.value }))}
                className="editorial-input w-full px-3.5 py-2.5 text-sm"
              >
                <option value="upcoming">Upcoming</option>
                <option value="paid">Paid</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setBillModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm text-[#6A6B62] hover:bg-[#F7F4EF] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#3A5A40] text-white text-sm font-medium cursor-pointer"
            >
              Save bill
            </button>
          </div>
        </form>
      </Modal>

      {/* Savings Goal Modal */}
      <Modal
        isOpen={goalModalOpen}
        onClose={() => setGoalModalOpen(false)}
        title={editingGoal ? 'Update savings goal' : 'Create savings goal'}
        maxWidth="max-w-md"
      >
        <form onSubmit={saveGoal} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#5A5B53] mb-1.5">Goal name</label>
            <input
              type="text"
              value={goalForm.name}
              onChange={(e) => setGoalForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="e.g., Emergency Reserve"
              className="editorial-input w-full px-3.5 py-2.5 text-sm"
              autoFocus
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#5A5B53] mb-1.5">
                Target amount
              </label>
              <input
                type="number"
                min="1"
                value={goalForm.targetAmount}
                onChange={(e) => setGoalForm((p) => ({ ...p, targetAmount: e.target.value }))}
                className="editorial-input w-full px-3.5 py-2.5 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5A5B53] mb-1.5">
                Saved so far
              </label>
              <input
                type="number"
                min="0"
                value={goalForm.savedAmount}
                onChange={(e) => setGoalForm((p) => ({ ...p, savedAmount: e.target.value }))}
                className="editorial-input w-full px-3.5 py-2.5 text-sm tabular-nums"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5A5B53] mb-1.5">Target date</label>
            <input
              type="date"
              value={goalForm.targetDate}
              onChange={(e) => setGoalForm((p) => ({ ...p, targetDate: e.target.value }))}
              className="editorial-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5A5B53] mb-1.5">Note</label>
            <input
              type="text"
              value={goalForm.note}
              onChange={(e) => setGoalForm((p) => ({ ...p, note: e.target.value }))}
              placeholder="Optional context for this goal"
              className="editorial-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setGoalModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm text-[#6A6B62] hover:bg-[#F7F4EF] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#3A5A40] text-white text-sm font-medium cursor-pointer"
            >
              Save goal
            </button>
          </div>
        </form>
      </Modal>
    </motion.div>
  )
}
