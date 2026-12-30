import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import {
  INITIAL_BILLS,
  INITIAL_BUDGETS,
  INITIAL_SAVINGS_GOALS,
  INITIAL_TRANSACTIONS,
  INITIAL_USER,
} from '../services/mockData'
import { CATEGORIES } from '../utils/constants'
import { getDaysRemainingInMonth } from '../utils/formatters'

const STORAGE_KEY = 'expense_tracker_tectonic_v2'

const FinanceContext = createContext(null)

function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function FinanceProvider({ children }) {
  const persisted = useMemo(() => loadPersistedState(), [])

  const [user, setUser] = useState(persisted?.user || INITIAL_USER)
  const [transactions, setTransactions] = useState(
    persisted?.transactions || INITIAL_TRANSACTIONS
  )
  const [budgets, setBudgets] = useState(persisted?.budgets || INITIAL_BUDGETS)
  const [bills, setBills] = useState(persisted?.bills || INITIAL_BILLS)
  const [savingsGoals, setSavingsGoals] = useState(
    persisted?.savingsGoals || INITIAL_SAVINGS_GOALS
  )
  const [globalSearch, setGlobalSearch] = useState('')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState(null)

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ user, transactions, budgets, bills, savingsGoals })
      )
    } catch {
      // Ignore storage quota errors
    }
  }, [user, transactions, budgets, bills, savingsGoals])

  // Transactions CRUD
  const addTransaction = (txn) => {
    const newTxn = {
      ...txn,
      id: `txn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      amount: Number(txn.amount) || 0,
    }
    setTransactions((prev) => [newTxn, ...prev])
    toast.success(`${txn.type === 'income' ? 'Income' : 'Expense'} recorded`)
    return newTxn
  }

  const addTransactionsBulk = (list) => {
    const created = list.map((txn, idx) => ({
      ...txn,
      id: `txn-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      amount: Number(txn.amount) || 0,
    }))
    setTransactions((prev) => [...created, ...prev])
    toast.success(`Imported ${created.length} transactions`)
    return created
  }

  const updateTransaction = (id, updates) => {
    setTransactions((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, ...updates, amount: Number(updates.amount ?? t.amount) } : t
      )
    )
    toast.success('Transaction updated')
  }

  const deleteTransaction = (id) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id))
    toast.success('Transaction removed')
  }

  // Budgets CRUD
  const upsertBudget = ({ id, category, limit }) => {
    const numericLimit = Number(limit) || 0
    setBudgets((prev) => {
      if (id) {
        return prev.map((b) => (b.id === id ? { ...b, category, limit: numericLimit } : b))
      }
      const existing = prev.find((b) => b.category === category)
      if (existing) {
        return prev.map((b) => (b.id === existing.id ? { ...b, limit: numericLimit } : b))
      }
      return [...prev, { id: `bud-${Date.now()}`, category, limit: numericLimit }]
    })
    toast.success(`Budget saved for ${category}`)
  }

  const deleteBudget = (id) => {
    setBudgets((prev) => prev.filter((b) => b.id !== id))
    toast.success('Budget deleted')
  }

  // Bills CRUD
  const addBill = (bill) => {
    const newBill = {
      ...bill,
      id: `bill-${Date.now()}`,
      amount: Number(bill.amount) || 0,
      status: bill.status || 'upcoming',
    }
    setBills((prev) => [newBill, ...prev])
    toast.success('Upcoming bill added')
  }

  const updateBill = (id, updates) => {
    setBills((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, ...updates, amount: Number(updates.amount ?? b.amount) } : b
      )
    )
    toast.success('Bill updated')
  }

  const deleteBill = (id) => {
    setBills((prev) => prev.filter((b) => b.id !== id))
    toast.success('Bill removed')
  }

  // Savings Goals CRUD
  const addSavingsGoal = (goal) => {
    const newGoal = {
      ...goal,
      id: `goal-${Date.now()}`,
      targetAmount: Number(goal.targetAmount) || 0,
      savedAmount: Number(goal.savedAmount) || 0,
    }
    setSavingsGoals((prev) => [newGoal, ...prev])
    toast.success('Savings goal created')
  }

  const updateSavingsGoal = (id, updates) => {
    setSavingsGoals((prev) =>
      prev.map((g) =>
        g.id === id
          ? {
              ...g,
              ...updates,
              targetAmount: Number(updates.targetAmount ?? g.targetAmount),
              savedAmount: Number(updates.savedAmount ?? g.savedAmount),
            }
          : g
      )
    )
    toast.success('Savings goal updated')
  }

  const deleteSavingsGoal = (id) => {
    setSavingsGoals((prev) => prev.filter((g) => g.id !== id))
    toast.success('Savings goal removed')
  }

  // User Settings
  const updateUser = (updates) => {
    setUser((prev) => {
      const next = { ...prev, ...updates }
      if (updates.name) {
        next.firstName = updates.name.trim() || 'user name'
      }
      return next
    })
    toast.success('Preferences saved')
  }

  const resetDemoData = () => {
    setUser(INITIAL_USER)
    setTransactions(INITIAL_TRANSACTIONS)
    setBudgets(INITIAL_BUDGETS)
    setBills(INITIAL_BILLS)
    setSavingsGoals(INITIAL_SAVINGS_GOALS)
    localStorage.removeItem(STORAGE_KEY)
    toast.success('Demo data restored')
  }

  // Modal helpers
  const openAddTransactionModal = (txn = null) => {
    setEditingTransaction(txn)
    setIsAddModalOpen(true)
  }

  const closeAddTransactionModal = () => {
    setIsAddModalOpen(false)
    setEditingTransaction(null)
  }

  // Dynamic financial calculations
  const summary = useMemo(() => {
    const totalIncome = transactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount || 0), 0)

    const totalExpenses = transactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount || 0), 0)

    const totalBalance = (Number(user.openingBalance) || 0) + totalIncome - totalExpenses

    const categoryTotalsMap = {}
    CATEGORIES.forEach((cat) => {
      categoryTotalsMap[cat] = 0
    })

    transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        const key = CATEGORIES.includes(t.category) ? t.category : 'Others'
        categoryTotalsMap[key] = (categoryTotalsMap[key] || 0) + Number(t.amount || 0)
      })

    const categoryBreakdown = CATEGORIES.map((name) => ({
      name,
      amount: categoryTotalsMap[name] || 0,
      percentage: totalExpenses > 0 ? Math.round(((categoryTotalsMap[name] || 0) / totalExpenses) * 100) : 0,
    }))
      .filter((c) => c.amount > 0)
      .sort((a, b) => b.amount - a.amount)

    const totalBudget = budgets.reduce((sum, b) => sum + Number(b.limit || 0), 0)
    const remainingBudget = Math.max(0, totalBudget - totalExpenses)

    const upcomingBillsTotal = bills
      .filter((b) => b.status !== 'paid')
      .reduce((sum, b) => sum + Number(b.amount || 0), 0)

    const plannedSavings = Number(user.monthlySavingsTarget) || 0
    const daysLeft = getDaysRemainingInMonth()

    const availableAfterObligations = Math.max(
      0,
      totalIncome - totalExpenses - upcomingBillsTotal - plannedSavings
    )
    const safeToSpendDaily = Math.max(
      0,
      Math.round((availableAfterObligations > 0 ? availableAfterObligations : remainingBudget * 0.45) / Math.max(daysLeft, 1))
    )

    const todayStr = new Date().toISOString().split('T')[0]
    const spentToday = transactions
      .filter((t) => t.type === 'expense' && t.date === todayStr)
      .reduce((sum, t) => sum + Number(t.amount || 0), 0)

    const savingsRate =
      totalIncome > 0 ? Math.max(0, Math.round(((totalIncome - totalExpenses) / totalIncome) * 100)) : 0

    return {
      totalIncome,
      totalExpenses,
      totalBalance,
      categoryTotalsMap,
      categoryBreakdown,
      totalBudget,
      remainingBudget,
      upcomingBillsTotal,
      plannedSavings,
      daysLeft,
      safeToSpendDaily,
      spentToday,
      savingsRate,
    }
  }, [transactions, budgets, bills, user.openingBalance, user.monthlySavingsTarget])

  // Dynamic demo insights derived from live state
  const insights = useMemo(() => {
    const foodSpend = summary.categoryTotalsMap['Food & Dining'] || 0
    const entSpend = summary.categoryTotalsMap['Entertainment'] || 0
    const entBudget = budgets.find((b) => b.category === 'Entertainment')?.limit || 4200
    const entPct = entBudget > 0 ? Math.round((entSpend / entBudget) * 100) : 0
    const transportSpend = summary.categoryTotalsMap['Transportation'] || 0

    return [
      {
        id: 'ins-1',
        tone: 'terracotta',
        title: 'Dining trend',
        text: `Your food expenses are at ${foodSpend.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })} this cycle — roughly 12% higher than last month's baseline.`,
        meta: 'Demo insight · Based on Food & Dining',
      },
      {
        id: 'ins-2',
        tone: 'forest',
        title: 'Lighter commute',
        text: `You spent less on transportation (${transportSpend.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })}) this period compared to your usual weekly pace.`,
        meta: 'Demo insight · Transportation trend',
      },
      {
        id: 'ins-3',
        tone: 'ochre',
        title: 'Budget watchlist',
        text: `Your entertainment spending has reached ${entPct}% of its monthly limit and is approaching the cap.`,
        meta: 'Demo insight · Budget pacing',
      },
    ]
  }, [summary.categoryTotalsMap, budgets])

  const value = {
    user,
    updateUser,
    transactions,
    addTransaction,
    addTransactionsBulk,
    updateTransaction,
    deleteTransaction,
    budgets,
    upsertBudget,
    deleteBudget,
    bills,
    addBill,
    updateBill,
    deleteBill,
    savingsGoals,
    addSavingsGoal,
    updateSavingsGoal,
    deleteSavingsGoal,
    summary,
    insights,
    globalSearch,
    setGlobalSearch,
    isAddModalOpen,
    editingTransaction,
    openAddTransactionModal,
    closeAddTransactionModal,
    resetDemoData,
  }

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
}

export function useFinance() {
  const ctx = useContext(FinanceContext)
  if (!ctx) throw new Error('useFinance must be used inside FinanceProvider')
  return ctx
}
