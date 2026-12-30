import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { useFinance } from '../../context/FinanceContext'
import { formatCurrency } from '../../utils/formatters'

const PAPER_SHADES = [
  '#F8F6F3',
  '#F8F6F3D9',
  '#F8F6F3A8',
  '#F8F6F385',
  '#F8F6F36B',
  '#F5F2EE52',
  '#F8F6F338',
  '#F8F6F31A',
]

function DonutTooltip({ active, payload, currency }) {
  if (!active || !payload?.length) return null
  const item = payload[0].payload
  return (
    <div className="bg-[#202023] border border-[#F8F6F338] rounded-xl px-3 py-2 text-xs">
      <p className="text-[#F8F6F3] font-medium">{item.name}</p>
      <p className="text-[#F8F6F385] mt-0.5 tabular-nums">
        {formatCurrency(item.amount, currency)} · {item.percentage}%
      </p>
    </div>
  )
}

export function CategoryDonut() {
  const { summary, user } = useFinance()
  const data = summary.categoryBreakdown

  return (
    <div className="bg-[#202023] rounded-[36px] p-8 sm:p-10 h-full flex flex-col border border-[#F8F6F31A]">
      <div className="mb-4">
        <h2 className="font-display text-3xl text-[#F8F6F3]">Categories</h2>
        <p className="text-[13px] text-[#F8F6F385] mt-1">Allocation across spending</p>
      </div>

      <div className="relative h-[196px] w-full flex items-center justify-center">
        <ResponsiveContainer width="100%" height={196}>
          <PieChart>
            <Pie
              data={data}
              dataKey="amount"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={84}
              paddingAngle={2.5}
              stroke="#202023"
              strokeWidth={1.5}
            >
              {data.map((entry, idx) => (
                <Cell key={entry.name} fill={PAPER_SHADES[idx % PAPER_SHADES.length]} />
              ))}
            </Pie>
            <Tooltip content={<DonutTooltip currency={user.currency} />} />
          </PieChart>
        </ResponsiveContainer>

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-[10px] uppercase tracking-[0.14em] text-[#F8F6F385]">Total</span>
          <span className="font-display text-2xl text-[#F8F6F3] tabular-nums">
            {formatCurrency(summary.totalExpenses, user.currency, { compact: true })}
          </span>
        </div>
      </div>

      <div className="mt-4 flex flex-col max-h-[245px] overflow-y-auto pr-1">
        {data.map((item) => (
          <div key={item.name} className="spec-row">
            <span className="spec-row-label truncate pr-3">{item.name}</span>
            <span className="spec-row-value">
              {formatCurrency(item.amount, user.currency)} · {item.percentage}%
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
