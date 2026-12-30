import { useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useFinance } from '../../context/FinanceContext'
import { MONTHLY_COMPARISON_HISTORY } from '../../services/mockData'
import { formatCurrency } from '../../utils/formatters'

function CustomTooltip({ active, payload, label, currency }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[#202023] border border-[#F8F6F338] rounded-2xl px-4 py-3 text-xs">
      <p className="text-[#F8F6F385] mb-2">{label}</p>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-5">
            <span className="text-[#F8F6F3A8]">{entry.name}</span>
            <span className="font-medium text-[#F8F6F3] tabular-nums">
              {formatCurrency(entry.value, currency)}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function SpendingChart() {
  const { transactions, summary, user } = useFinance()
  const [range, setRange] = useState('daily')

  const chartData = useMemo(() => {
    const today = new Date()

    if (range === 'daily') {
      const days = []
      for (let i = 13; i >= 0; i--) {
        const d = new Date(today)
        d.setDate(today.getDate() - i)
        const iso = d.toISOString().split('T')[0]
        const label = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
        const expense = transactions
          .filter((t) => t.type === 'expense' && t.date === iso)
          .reduce((s, t) => s + Number(t.amount || 0), 0)
        const income = transactions
          .filter((t) => t.type === 'income' && t.date === iso)
          .reduce((s, t) => s + Number(t.amount || 0), 0)
        days.push({ label, expense, income })
      }
      return days
    }

    if (range === 'weekly') {
      return [3, 2, 1, 0].map((w) => {
        const start = new Date(today)
        start.setDate(today.getDate() - (w * 7 + 6))
        const end = new Date(today)
        end.setDate(today.getDate() - w * 7)
        const startISO = start.toISOString().split('T')[0]
        const endISO = end.toISOString().split('T')[0]
        const expense = transactions
          .filter((t) => t.type === 'expense' && t.date >= startISO && t.date <= endISO)
          .reduce((s, t) => s + Number(t.amount || 0), 0)
        const income = transactions
          .filter((t) => t.type === 'income' && t.date >= startISO && t.date <= endISO)
          .reduce((s, t) => s + Number(t.amount || 0), 0)
        return {
          label: w === 0 ? 'This wk' : w === 1 ? 'Last wk' : `${w + 1} wks ago`,
          expense,
          income,
        }
      })
    }

    const currentMonthName = today.toLocaleDateString('en-IN', { month: 'short' })
    return [
      ...MONTHLY_COMPARISON_HISTORY,
      {
        month: currentMonthName,
        income: summary.totalIncome,
        expense: summary.totalExpenses,
      },
    ].map((row) => ({ label: row.month, income: row.income, expense: row.expense }))
  }, [range, transactions, summary.totalIncome, summary.totalExpenses])

  return (
    <div className="bg-[#202023] rounded-[36px] p-8 sm:p-10 h-full flex flex-col border border-[#F8F6F31A]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-3xl text-[#F8F6F3]">Spending overview</h2>
          <p className="text-[13px] text-[#F8F6F385] mt-1">
            {range === 'daily'
              ? 'Income and expenses over 14 days'
              : range === 'weekly'
              ? 'Week-by-week cash flow'
              : 'Six-month comparison'}
          </p>
        </div>

        <div className="inline-flex p-1 rounded-full bg-[#0E0F12] border border-[#F8F6F31A] self-start sm:self-auto">
          {[
            { id: 'daily', label: 'Daily' },
            { id: 'weekly', label: 'Weekly' },
            { id: 'monthly', label: 'Monthly' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRange(tab.id)}
              className={`px-4 py-1.5 rounded-full text-[12px] tracking-[0.08em] uppercase transition-colors cursor-pointer ${
                range === tab.id
                  ? 'bg-[#F8F6F3] text-[#0E0F12] font-medium'
                  : 'text-[#F8F6F385] hover:text-[#F8F6F3]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-6 text-[12px] text-[#F8F6F3A8] mb-5">
        <span className="inline-flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#F8F6F3]" />
          Income
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#F8F6F36B]" />
          Expenses
        </span>
      </div>

      <div className="flex-1 min-h-[260px] w-full">
        <ResponsiveContainer width="100%" height={280}>
          {range === 'daily' ? (
            <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 4" vertical={false} stroke="#F8F6F31A" />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#F8F6F385', fontSize: 11 }}
                dy={8}
                interval="preserveStartEnd"
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#F8F6F385', fontSize: 11 }}
                tickFormatter={(v) => formatCurrency(v, user.currency, { compact: true })}
              />
              <Tooltip content={<CustomTooltip currency={user.currency} />} />
              <Area
                type="monotone"
                dataKey="income"
                name="Income"
                stroke="#F8F6F3"
                strokeWidth={2}
                fill="#F8F6F31A"
                activeDot={{ r: 4, fill: '#F8F6F3' }}
              />
              <Area
                type="monotone"
                dataKey="expense"
                name="Expenses"
                stroke="#F8F6F385"
                strokeWidth={2}
                fill="#0A0E1438"
                activeDot={{ r: 4, fill: '#F8F6F385' }}
              />
            </AreaChart>
          ) : (
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }} barGap={6}>
              <CartesianGrid strokeDasharray="3 4" vertical={false} stroke="#F8F6F31A" />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#F8F6F385', fontSize: 11 }}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#F8F6F385', fontSize: 11 }}
                tickFormatter={(v) => formatCurrency(v, user.currency, { compact: true })}
              />
              <Tooltip
                cursor={{ fill: '#F8F6F31A' }}
                content={<CustomTooltip currency={user.currency} />}
              />
              <Bar dataKey="income" name="Income" fill="#F8F6F3" radius={[8, 8, 0, 0]} maxBarSize={28} />
              <Bar dataKey="expense" name="Expenses" fill="#F8F6F36B" radius={[8, 8, 0, 0]} maxBarSize={28} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  )
}
