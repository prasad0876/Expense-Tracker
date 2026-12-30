import { useState } from 'react'
import { motion } from 'framer-motion'
import { RotateCcw, Server } from 'lucide-react'
import { useFinance } from '../context/FinanceContext'
import api from '../services/api'
import { MOTION_EASE } from '../utils/constants'

export default function Settings() {
  const { user, updateUser, resetDemoData } = useFinance()
  const [form, setForm] = useState({
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    location: user.location || '',
    currency: user.currency || 'INR',
    monthlyIncome: String(user.monthlyIncome || 0),
    openingBalance: String(user.openingBalance || 0),
    monthlySavingsTarget: String(user.monthlySavingsTarget || 0),
    theme: user.theme || 'tectonic-stone',
  })

  const handleSaveProfile = (e) => {
    e.preventDefault()
    updateUser({
      name: form.name.trim() || user.name,
      email: form.email.trim(),
      phone: form.phone.trim(),
      location: form.location.trim(),
      currency: form.currency,
      monthlyIncome: Number(form.monthlyIncome) || 0,
      openingBalance: Number(form.openingBalance) || 0,
      monthlySavingsTarget: Number(form.monthlySavingsTarget) || 0,
      theme: form.theme,
    })
  }

  const toggleNotification = (key) => {
    updateUser({
      notifications: {
        ...user.notifications,
        [key]: !user.notifications?.[key],
      },
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: MOTION_EASE }}
      className="space-y-6 max-w-4xl"
    >
      <div>
        <h1 className="font-display text-3xl sm:text-[36px] font-medium text-[#1C221E] tracking-[-0.02em] leading-tight">
          Settings
        </h1>
        <p className="text-[15px] text-[#77786F] mt-1.5">
          Manage your profile, financial baseline, and notification preferences.
        </p>
      </div>

      {/* Personal Profile & Financial Baseline */}
      <form onSubmit={handleSaveProfile} className="card-surface p-6 sm:p-7 space-y-6">
        <div>
          <h2 className="font-display text-2xl text-[#1C221E]">Personal profile</h2>
          <p className="text-sm text-[#77786F] mt-1">
            Used for greetings, currency formatting, and safe-to-spend calculations.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#5A5B53] mb-1.5">Full name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="editorial-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5A5B53] mb-1.5">
              Email address
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              className="editorial-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5A5B53] mb-1.5">Phone</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              className="editorial-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5A5B53] mb-1.5">Location</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
              className="editorial-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#F0ECE4] grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#5A5B53] mb-1.5">
              Currency preference
            </label>
            <select
              value={form.currency}
              onChange={(e) => setForm((p) => ({ ...p, currency: e.target.value }))}
              className="editorial-input w-full px-3.5 py-2.5 text-sm"
            >
              <option value="INR">Indian Rupee (₹ INR)</option>
              <option value="USD">US Dollar ($ USD)</option>
              <option value="EUR">Euro (€ EUR)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5A5B53] mb-1.5">
              Theme preference
            </label>
            <select
              value={form.theme}
              onChange={(e) => setForm((p) => ({ ...p, theme: e.target.value }))}
              className="editorial-input w-full px-3.5 py-2.5 text-sm"
            >
              <option value="tectonic-stone">Tectonic Stone (Obsidian)</option>
              <option value="basalt-minimal">Basalt Minimal</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5A5B53] mb-1.5">
              Expected monthly income
            </label>
            <input
              type="number"
              min="0"
              value={form.monthlyIncome}
              onChange={(e) => setForm((p) => ({ ...p, monthlyIncome: e.target.value }))}
              className="editorial-input w-full px-3.5 py-2.5 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5A5B53] mb-1.5">
              Planned monthly savings
            </label>
            <input
              type="number"
              min="0"
              value={form.monthlySavingsTarget}
              onChange={(e) =>
                setForm((p) => ({ ...p, monthlySavingsTarget: e.target.value }))
              }
              className="editorial-input w-full px-3.5 py-2.5 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5A5B53] mb-1.5">
              Opening account balance
            </label>
            <input
              type="number"
              value={form.openingBalance}
              onChange={(e) => setForm((p) => ({ ...p, openingBalance: e.target.value }))}
              className="editorial-input w-full px-3.5 py-2.5 text-sm tabular-nums"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-full bg-[#3A5A40] hover:bg-[#2D4732] text-white text-sm font-medium transition-colors cursor-pointer"
          >
            Save changes
          </button>
        </div>
      </form>

      {/* Notification preferences */}
      <div className="card-surface p-6 sm:p-7 space-y-4">
        <h2 className="font-display text-2xl text-[#1C221E]">Notifications</h2>
        <div className="divide-y divide-[#F3EFE8]">
          {[
            {
              key: 'budgetAlerts',
              title: 'Budget pacing alerts',
              desc: 'Get reminded when a category reaches 75% of its monthly cap.',
            },
            {
              key: 'billReminders',
              title: 'Upcoming bill reminders',
              desc: 'Gentle notice before recurring bills are due.',
            },
            {
              key: 'weeklySummary',
              title: 'Weekly spending digest',
              desc: 'A short recap of inflows, expenses, and savings progress.',
            },
            {
              key: 'unusualSpend',
              title: 'Unusual spend alerts',
              desc: 'Flag transactions that sit well above your usual pattern.',
            },
          ].map((item) => {
            const active = Boolean(user.notifications?.[item.key])
            return (
              <div
                key={item.key}
                className="py-3.5 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-medium text-[#1C221E]">{item.title}</p>
                  <p className="text-xs text-[#77786F] mt-0.5">{item.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={active}
                  onClick={() => toggleNotification(item.key)}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer ${active ? 'bg-[#3A5A40]' : 'bg-[#D8D2C6]'
                    }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${active ? 'translate-x-5' : 'translate-x-0'
                      }`}
                  />
                </button>
              </div>
            )
          })}
        </div>
      </div>

      {/* API readiness & Account */}
      <div className="card-surface p-6 sm:p-7 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#FAF8F5] border border-[#E8E3DA] flex items-center justify-center text-[#3A5A40] shrink-0">
            <Server size={17} />
          </div>
          <div className="flex-1">
            <h2 className="font-display text-xl text-[#1C221E]">Account & data</h2>
            <p className="text-xs text-[#77786F] mt-1">
              Backend URL: <code className="text-[#1C221E]">{api.baseUrl}</code> · Mode:{' '}
              <strong className="text-[#3A5A40]">
                {api.isMockMode ? 'LocalStorage demo persistence' : 'Connected API'}
              </strong>
            </p>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between flex-wrap gap-3">
          <p className="text-xs text-[#77786F]">
            Restore the original sample transactions, budgets, bills, and savings goals.
          </p>
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F9ECE7] text-[#A24F37] hover:bg-[#F3DDD5] text-xs font-medium transition-colors cursor-pointer"
          >
            <RotateCcw size={13} />
            Reset demo data
          </button>
        </div>
      </div>
    </motion.div>
  )
}
