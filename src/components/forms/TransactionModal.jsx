import { useEffect, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { useFinance } from '../../context/FinanceContext'
import {
  CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
  suggestCategory,
} from '../../utils/constants'
import { getTodayISO } from '../../utils/formatters'
import { Modal } from '../common/Modal'

const EMPTY_FORM = {
  title: '',
  amount: '',
  type: 'expense',
  category: 'Food & Dining',
  date: getTodayISO(),
  paymentMethod: 'UPI',
  description: '',
}

function sanitizeAmountInput(raw) {
  const cleaned = raw.replace(/[^\d.]/g, '')
  const parts = cleaned.split('.')
  if (parts.length <= 1) return cleaned
  return `${parts[0]}.${parts.slice(1).join('')}`
}

export function TransactionModal() {
  const {
    isAddModalOpen,
    editingTransaction,
    closeAddTransactionModal,
    addTransaction,
    updateTransaction,
  } = useFinance()

  const [form, setForm] = useState(EMPTY_FORM)
  const [categoryTouched, setCategoryTouched] = useState(false)
  const [suggestedNote, setSuggestedNote] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isAddModalOpen) return
    if (editingTransaction) {
      setForm({
        title: editingTransaction.title || '',
        amount: String(editingTransaction.amount || ''),
        type: editingTransaction.type || 'expense',
        category: editingTransaction.category || 'Others',
        date: editingTransaction.date || getTodayISO(),
        paymentMethod: editingTransaction.paymentMethod || 'UPI',
        description: editingTransaction.description || '',
      })
      setCategoryTouched(true)
      setSuggestedNote('')
    } else {
      setForm({ ...EMPTY_FORM, date: getTodayISO() })
      setCategoryTouched(false)
      setSuggestedNote('')
    }
    setError('')
  }, [isAddModalOpen, editingTransaction])

  const handleTitleChange = (value) => {
    setForm((prev) => {
      const next = { ...prev, title: value }
      if (!categoryTouched && value.trim().length >= 3) {
        const guess = suggestCategory(value, prev.type)
        next.category = guess
        setSuggestedNote(guess)
      }
      return next
    })
  }

  const handleAmountChange = (value) => {
    const next = sanitizeAmountInput(value)
    setForm((prev) => ({ ...prev, amount: next }))
    if (error) setError('')
  }

  const handleTypeChange = (type) => {
    const pool = type === 'income' ? INCOME_CATEGORIES : CATEGORIES
    setForm((prev) => ({
      ...prev,
      type,
      category: pool.includes(prev.category)
        ? prev.category
        : suggestCategory(prev.title, type),
    }))
    setSuggestedNote('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      setError('Please enter a transaction title.')
      return
    }
    const amt = parseFloat(form.amount)
    if (!Number.isFinite(amt) || amt <= 0) {
      setError('Please enter a valid amount greater than zero.')
      return
    }

    const payload = {
      ...form,
      title: form.title.trim(),
      amount: amt,
      description: form.description.trim(),
    }

    if (editingTransaction) {
      updateTransaction(editingTransaction.id, payload)
    } else {
      addTransaction(payload)
    }
    closeAddTransactionModal()
  }

  const categoryOptions = form.type === 'income' ? INCOME_CATEGORIES : CATEGORIES

  return (
    <Modal
      isOpen={isAddModalOpen}
      onClose={closeAddTransactionModal}
      title={editingTransaction ? 'Edit transaction' : 'Record transaction'}
      subtitle="Keep your ledger up to date. Categories are auto-suggested as you type."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Type toggle */}
        <div className="grid grid-cols-2 p-1 rounded-full bg-[#0E0F12] border border-[#F8F6F31A]">
          {[
            { id: 'expense', label: 'Expense' },
            { id: 'income', label: 'Income' },
          ].map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => handleTypeChange(option.id)}
              className={`py-2.5 text-[12px] font-medium uppercase tracking-[0.1em] rounded-full transition-colors cursor-pointer ${
                form.type === option.id
                  ? 'bg-[#F8F6F3] text-[#0E0F12]'
                  : 'text-[#F8F6F385] hover:text-[#F8F6F3]'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div>
          <label
            htmlFor="txn-title"
            className="block text-[12px] font-medium text-[#F8F6F3A8] mb-2"
          >
            Transaction title
          </label>
          <input
            id="txn-title"
            type="text"
            value={form.title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder={
              form.type === 'expense'
                ? 'e.g., Third Wave Coffee, Uber Ride, BigBasket'
                : 'e.g., Monthly Salary, Freelance Invoice'
            }
            className="editorial-input w-full px-4 py-3 text-sm"
            autoFocus
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="txn-amount"
              className="block text-[12px] font-medium text-[#F8F6F3A8] mb-2"
            >
              Amount (INR)
            </label>
            <div className="relative flex items-center">
              <span
                className="absolute left-4 text-sm text-[#F8F6F385] pointer-events-none select-none"
                aria-hidden="true"
              >
                ₹
              </span>
              <input
                id="txn-amount"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={form.amount}
                onChange={(e) => handleAmountChange(e.target.value)}
                placeholder="0.00"
                className="editorial-input w-full pl-9 pr-4 py-3 text-sm tabular-nums"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="txn-date"
              className="block text-[12px] font-medium text-[#F8F6F3A8] mb-2"
            >
              Date
            </label>
            <input
              id="txn-date"
              type="date"
              value={form.date}
              onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
              className="editorial-input w-full px-4 py-3 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="txn-category"
                className="text-[12px] font-medium text-[#F8F6F3A8]"
              >
                Category
              </label>
              {suggestedNote && !categoryTouched && (
                <span className="inline-flex items-center gap-1 text-[11px] text-[#F8F6F3D9]">
                  <Sparkles size={11} />
                  Suggested
                </span>
              )}
            </div>
            <select
              id="txn-category"
              value={form.category}
              onChange={(e) => {
                setCategoryTouched(true)
                setForm((p) => ({ ...p, category: e.target.value }))
              }}
              className="editorial-input w-full px-4 py-3 text-sm"
            >
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="txn-method"
              className="block text-[12px] font-medium text-[#F8F6F3A8] mb-2"
            >
              Payment method
            </label>
            <select
              id="txn-method"
              value={form.paymentMethod}
              onChange={(e) => setForm((p) => ({ ...p, paymentMethod: e.target.value }))}
              className="editorial-input w-full px-4 py-3 text-sm"
            >
              {PAYMENT_METHODS.map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="txn-desc"
            className="block text-[12px] font-medium text-[#F8F6F3A8] mb-2"
          >
            Description <span className="text-[#F8F6F36B] font-normal">(optional)</span>
          </label>
          <textarea
            id="txn-desc"
            rows={2}
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            placeholder="Add a brief note for future reference..."
            className="editorial-input w-full px-4 py-3 text-sm resize-none"
          />
        </div>

        {error && (
          <p className="text-xs text-[#F8F6F3] bg-[#0A0E143D] border border-[#F8F6F338] px-4 py-2.5 rounded-full">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={closeAddTransactionModal}
            className="btn-paper-quiet cursor-pointer"
          >
            Cancel
          </button>
          <button type="submit" className="btn-paper-filled cursor-pointer">
            {editingTransaction ? 'Save changes' : 'Add transaction'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
