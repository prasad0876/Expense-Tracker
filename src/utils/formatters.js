export function formatCurrency(amount, currency = 'INR', options = {}) {
  const num = Number(amount) || 0
  const { showDecimals = false, compact = false } = options

  if (compact && Math.abs(num) >= 100000) {
    return `₹${(num / 100000).toFixed(1)}L`
  }
  if (compact && Math.abs(num) >= 1000) {
    return `₹${(num / 1000).toFixed(num % 1000 === 0 ? 0 : 1)}k`
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(num)
}

export function formatShortDate(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString + (dateString.length === 10 ? 'T00:00:00' : ''))
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  })
}

export function formatFullDate(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString + (dateString.length === 10 ? 'T00:00:00' : ''))
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatLongHeaderDate(date = new Date()) {
  return date.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function getGreeting(name = 'Prasad') {
  const hour = new Date().getHours()
  if (hour < 12) return `Good morning, ${name}.`
  if (hour < 17) return `Good afternoon, ${name}.`
  return `Good evening, ${name}.`
}

export function formatFileSize(bytes) {
  if (!bytes) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

export function getTodayISO() {
  return new Date().toISOString().split('T')[0]
}

export function getDaysRemainingInMonth(refDate = new Date()) {
  const year = refDate.getFullYear()
  const month = refDate.getMonth()
  const lastDay = new Date(year, month + 1, 0).getDate()
  return Math.max(1, lastDay - refDate.getDate() + 1)
}
