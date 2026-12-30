import { NavLink } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { useFinance } from '../../context/FinanceContext'
import { formatCurrency } from '../../utils/formatters'

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/transactions', label: 'Transactions' },
  { to: '/analytics', label: 'Analytics' },
  { to: '/budgets', label: 'Budgets' },
  { to: '/bills-savings', label: 'Bills' },
  { to: '/import', label: 'Import' },
  { to: '/receipt-scanner', label: 'Scanner' },
  { to: '/settings', label: 'Settings' },
]

export function TopNav({ onOpenMobileMenu }) {
  const { openAddTransactionModal, summary, user } = useFinance()

  return (
    <header className="absolute top-0 left-0 right-0 z-30 h-[88px] flex items-center">
      <div className="w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 flex items-center justify-between gap-4">
        {/* Wordmark: 7px dot + Instrument Serif 21px */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-full border border-[#F5F2EE6B] text-[#F8F6F3] cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu size={17} />
          </button>
          <NavLink to="/" className="flex items-center gap-[10px]">
            <span
              className="w-[7px] h-[7px] rounded-full shrink-0"
              style={{ backgroundColor: '#F5F2EE', opacity: 0.85 }}
            />
            <span className="font-display text-[21px] leading-[26px] tracking-[0.06em] uppercase text-[#F8F6F3]">
              Expense Tracker
            </span>
          </NavLink>
        </div>

        {/* Center menu: sentence case Inter 400 13px/16px */}
        <nav className="hidden lg:flex items-center gap-[28px] xl:gap-[36px]" aria-label="Primary Navigation">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `text-[13px] leading-[16px] tracking-[0.1em] transition-colors whitespace-nowrap ${
                  isActive ? 'text-[#F8F6F3] font-medium' : 'text-[#F8F6F3D9] hover:text-[#F8F6F3]'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Glass Add Pill */}
        <button
          type="button"
          onClick={() => openAddTransactionModal(null)}
          className="inline-flex items-center gap-[10px] rounded-full px-[22px] py-[11px] bg-[#0A0E1438] border border-[#F5F2EE6B] cursor-pointer hover:border-[#F8F6F3D9] transition-colors shrink-0"
        >
          <span className="text-[12px] leading-[16px] font-medium tracking-[0.1em] uppercase text-[#F8F6F3]">
            Add
          </span>
          <span className="w-[1px] h-[12px] bg-[#F5F2EE52]" aria-hidden="true" />
          <span className="text-[12px] leading-[16px] font-normal tracking-[0.1em] text-[#F8F6F3D1] tabular-nums">
            {formatCurrency(summary.safeToSpendDaily, user.currency)}
          </span>
        </button>
      </div>
    </header>
  )
}
