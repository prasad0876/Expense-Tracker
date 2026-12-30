import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useFinance } from '../context/FinanceContext'
import { MONTHLY_COMPARISON_HISTORY } from '../services/mockData'
import { CATEGORY_META, MOTION_EASE } from '../utils/constants'
import { formatCurrency } from '../utils/formatters'

function ChartTooltip({ active, payload, label, currency }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-[#E8E3DA] rounded-xl shadow-[0_8px_24px_rgba(28,34,30,0.08)] px-3.5 py-2.5 text-xs">
      <p className="font-medium text-[#1C221E] mb-1.5">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4">
          <span className="text-[#6A6B62]">{entry.name}</span>
          <span className="font-medium text-[#1C221E] tabular-nums">
            {formatCurrency(entry.value, currency)}
          </span>
        </div>
      ))}
    </div>
  )
}

export default function Analytics() {
  const { transactions, summary, user } = useFinance()
  const [rangeDays, setRangeDays] = useState(30)

  const scopedExpenses = useMemo(() => {
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - rangeDays)
    const cutoffISO = cutoff.toISOString().split('T')[0]
    return transactions.filter((t) => t.type === 'expense' && t.date >= cutoffISO)
  }, [transactions, rangeDays])

  const totalScopedExpense = scopedExpenses.reduce((s, t) => s + Number(t.amount || 0), 0)
  const avgDailySpend = Math.round(totalScopedExpense / Math.max(rangeDays, 1))

  const categoryData = useMemo(() => {
    const map = {}
    scopedExpenses.forEach((t) => {
      map[t.category] = (map[t.category] || 0) + Number(t.amount || 0)
    })
    return Object.entries(map)
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount)
  }, [scopedExpenses])

  const topCategory = categoryData[0]

  const monthlySeries = useMemo(() => {
    const currentMonth = new Date().toLocaleDateString('en-IN', { month: 'short' })
    return [
      ...MONTHLY_COMPARISON_HISTORY,
      { month: currentMonth, income: summary.totalIncome, expense: summary.totalExpenses },
    ]
  }, [summary.totalIncome, summary.totalExpenses])

  const weekdayData = useMemo(() => {
    const labels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const totals = [0, 0, 0, 0, 0, 0, 0]
    scopedExpenses.forEach((t) => {
      const day = new Date(t.date + 'T00:00:00').getDay()
      totals[day] += Number(t.amount || 0)
    })
    return labels.map((label, idx) => ({ label, expense: totals[idx] }))
  }, [scopedExpenses])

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
            Analytics
          </h1>
          <p className="text-[15px] text-[#77786F] mt-1.5">
            Longer-term patterns across categories, weeks, and monthly cash flow.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-full bg-white border border-[#E8E3DA] self-start sm:self-auto">
          {[
            { days: 7, label: '7 days' },
            { days: 14, label: '14 days' },
            { days: 30, label: '30 days' },
          ].map((opt) => (
            <button
              key={opt.days}
              type="button"
              onClick={() => setRangeDays(opt.days)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                rangeDays === opt.days
                  ? 'bg-[#3A5A40] text-white'
                  : 'text-[#6A6B62] hover:text-[#1C221E]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Key metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="card-surface p-6">
          <p className="text-xs font-medium text-[#77786F]">Highest spending category</p>
          <p className="font-display text-2xl font-medium text-[#1C221E] mt-2">
            {topCategory ? topCategory.name : '—'}
          </p>
          <p className="text-sm text-[#C86D51] mt-1 tabular-nums">
            {topCategory ? formatCurrency(topCategory.amount, user.currency) : '₹0'} in last{' '}
            {rangeDays}d
          </p>
        </div>

        <div className="card-surface p-6">
          <p className="text-xs font-medium text-[#77786F]">Average daily spending</p>
          <p className="font-display text-2xl font-medium text-[#1C221E] mt-2 tabular-nums">
            {formatCurrency(avgDailySpend, user.currency)}
          </p>
          <p className="text-sm text-[#6A6B62] mt-1 tabular-nums">
            Total {formatCurrency(totalScopedExpense, user.currency)} over {rangeDays} days
          </p>
        </div>

        <div className="rounded-[20px] bg-[#FAF8F5] border border-[#E8E3DA] p-6">
          <p className="text-xs font-medium text-[#77786F]">Current savings rate</p>
          <p className="font-display text-2xl font-medium text-[#3A5A40] mt-2 tabular-nums">
            {summary.savingsRate}%
          </p>
          <p className="text-sm text-[#6A6B62] mt-1 tabular-nums">
            Net retained: {formatCurrency(Math.max(0, summary.totalIncome - summary.totalExpenses), user.currency)}
          </p>
        </div>
      </div>

      {/* Monthly trends & MoM comparison */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 card-surface p-6 sm:p-7">
          <h2 className="font-display text-[22px] text-[#1C221E]">
            Income vs. expenses (6 months)
          </h2>
          <p className="text-sm text-[#77786F] mt-1 mb-6">
            Month-over-month cash flow balance
          </p>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={monthlySeries} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 4" vertical={false} stroke="#EFECE4" />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#8A8B82', fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#8A8B82', fontSize: 11 }}
                tickFormatter={(v) => formatCurrency(v, user.currency, { compact: true })}
              />
              <Tooltip
                cursor={{ fill: '#F7F4EF', radius: 6 }}
                content={<ChartTooltip currency={user.currency} />}
              />
              <Bar dataKey="income" name="Income" fill="#3A5A40" radius={[6, 6, 0, 0]} maxBarSize={24} />
              <Bar dataKey="expense" name="Expenses" fill="#C86D51" radius={[6, 6, 0, 0]} maxBarSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="xl:col-span-5 card-surface p-6 sm:p-7">
          <h2 className="font-display text-[22px] text-[#1C221E]">Monthly spending trend</h2>
          <p className="text-sm text-[#77786F] mt-1 mb-6">
            How total monthly outflows have shifted
          </p>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={monthlySeries} margin={{ top: 4, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 4" vertical={false} stroke="#EFECE4" />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#8A8B82', fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#8A8B82', fontSize: 11 }}
                tickFormatter={(v) => formatCurrency(v, user.currency, { compact: true })}
              />
              <Tooltip content={<ChartTooltip currency={user.currency} />} />
              <Line
                type="monotone"
                dataKey="expense"
                name="Expenses"
                stroke="#C86D51"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#C86D51', stroke: '#fff', strokeWidth: 2 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category breakdown + Weekday pattern */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-6 card-surface p-6 sm:p-7">
          <h2 className="font-display text-[22px] text-[#1C221E]">Category breakdown</h2>
          <p className="text-sm text-[#77786F] mt-1 mb-6">
            Spending by category for the past {rangeDays} days
          </p>
          <ResponsiveContainer width="100%" height={290}>
            <BarChart
              data={categoryData}
              layout="vertical"
              margin={{ top: 0, right: 20, left: 20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 4" horizontal={false} stroke="#EFECE4" />
              <XAxis
                type="number"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#8A8B82', fontSize: 11 }}
                tickFormatter={(v) => formatCurrency(v, user.currency, { compact: true })}
              />
              <YAxis
                type="category"
                dataKey="name"
                axisLine={false}
                tickLine={false}
                width={108}
                tick={{ fill: '#4E5048', fontSize: 12 }}
              />
              <Tooltip
                cursor={{ fill: '#F7F4EF' }}
                content={<ChartTooltip currency={user.currency} />}
              />
              <Bar dataKey="amount" name="Spent" radius={[0, 6, 6, 0]} maxBarSize={22}>
                {categoryData.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={(CATEGORY_META[entry.name] || CATEGORY_META.Others).color}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="xl:col-span-6 card-surface p-6 sm:p-7">
          <h2 className="font-display text-[22px] text-[#1C221E]">Weekly spending pattern</h2>
          <p className="text-sm text-[#77786F] mt-1 mb-6">
            Which days of the week carry the highest outflows
          </p>
          <ResponsiveContainer width="100%" height={290}>
            <BarChart data={weekdayData} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 4" vertical={false} stroke="#EFECE4" />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#8A8B82', fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#8A8B82', fontSize: 11 }}
                tickFormatter={(v) => formatCurrency(v, user.currency, { compact: true })}
              />
              <Tooltip
                cursor={{ fill: '#F7F4EF' }}
                content={<ChartTooltip currency={user.currency} />}
              />
              <Bar
                dataKey="expense"
                name="Spent"
                fill="#789078"
                radius={[6, 6, 0, 0]}
                maxBarSize={32}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  )
}
