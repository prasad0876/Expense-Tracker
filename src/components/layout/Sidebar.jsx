import { NavLink } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useFinance } from '../../context/FinanceContext'
import { MOTION_EASE } from '../../utils/constants'

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/transactions', label: 'Transactions' },
  { to: '/analytics', label: 'Analytics' },
  { to: '/budgets', label: 'Budgets' },
  { to: '/bills-savings', label: 'Bills & Savings' },
  { to: '/import', label: 'Import Statements' },
  { to: '/receipt-scanner', label: 'Receipt Scanner' },
  { to: '/settings', label: 'Settings' },
]

export function Sidebar({ isMobileOpen, onCloseMobile }) {
  const { user } = useFinance()

  return (
    <AnimatePresence>
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onCloseMobile}
            className="fixed inset-0 bg-[#05070F]/80"
          />
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ duration: 0.35, ease: MOTION_EASE }}
            className="relative w-[290px] max-w-[85vw] h-full bg-[#07070A] border-r border-[#F8F6F31A] p-7 flex flex-col justify-between z-10"
          >
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-[#F8F6F31A]">
                <span className="font-display text-xl tracking-[0.06em] uppercase text-[#F8F6F3]">
                  Expense Tracker
                </span>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  className="p-2 rounded-full border border-[#F8F6F338] text-[#F8F6F3] cursor-pointer"
                  aria-label="Close navigation"
                >
                  <X size={16} />
                </button>
              </div>

              <nav className="mt-6 space-y-1">
                {NAV_ITEMS.map(({ to, label, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={onCloseMobile}
                    className={({ isActive }) =>
                      `block py-3 px-4 rounded-full text-[13px] tracking-[0.1em] transition-colors ${
                        isActive
                          ? 'bg-[#202023] text-[#F8F6F3]'
                          : 'text-[#F8F6F385] hover:text-[#F8F6F3]'
                      }`
                    }
                  >
                    {label}
                  </NavLink>
                ))}
              </nav>
            </div>

            <div className="pt-5 border-t border-[#F8F6F31A]">
              <p className="text-sm text-[#F8F6F3]">{user.name}</p>
              <p className="text-xs text-[#F8F6F385] mt-1">{user.email}</p>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
