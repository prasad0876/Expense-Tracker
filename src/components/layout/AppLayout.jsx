import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { TopNav } from './TopNav'
import { TransactionModal } from '../forms/TransactionModal'
import { useFinance } from '../../context/FinanceContext'

export function AppLayout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { pathname } = useLocation()
  const { user } = useFinance()
  const isHome = pathname === '/'

  return (
    <div className="min-h-screen flex flex-col bg-[#07070A] text-[#F8F6F3] relative">
      <TopNav onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />
      <Sidebar
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <main
        className={`flex-1 w-full ${
          isHome ? '' : 'max-w-[1240px] mx-auto px-6 sm:px-10 pt-[124px] pb-20'
        }`}
      >
        <Outlet />
      </main>

      <footer className="bg-[#05070F] border-t border-[#F8F6F31A] px-6 sm:px-10 lg:px-16 py-10">
        <div className="max-w-[1240px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[12px] tracking-[0.08em] text-[#F8F6F385]">
          <span className="font-display text-[17px] tracking-[0.06em] uppercase text-[#F8F6F3]">
            Expense Tracker
          </span>
          <span>
            {user.name} · {user.email} · {user.phone}
          </span>
        </div>
      </footer>

      <TransactionModal />
    </div>
  )
}
