/**
 * API Service Layer
 * -----------------
 * Prepares the frontend for integration with the Python FastAPI backend
 * (PostgreSQL, Pandas, Scikit-learn, OpenCV, Tesseract OCR, Gemini API).
 *
 * Currently, all methods fall back to local demo services unless
 * VITE_USE_REAL_API=true is enabled and the backend is running.
 * Never store Gemini API keys or secrets in frontend code.
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
const USE_REAL_API = import.meta.env.VITE_USE_REAL_API === 'true'

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`
  const headers = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...options.headers,
  }

  const token = localStorage.getItem('expense_tracker_auth_token')
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(url, { ...options, headers })
  if (!response.ok) {
    const message = await response.text().catch(() => 'Request failed')
    throw new Error(message || `HTTP ${response.status}`)
  }
  return response.json()
}

export const api = {
  baseUrl: API_BASE_URL,
  isMockMode: !USE_REAL_API,

  // Authentication
  auth: {
    login: (credentials) =>
      USE_REAL_API
        ? request('/api/auth/login', { method: 'POST', body: JSON.stringify(credentials) })
        : Promise.resolve({ mode: 'mock', message: 'Signed in locally (demo mode).' }),
    logout: () =>
      USE_REAL_API
        ? request('/api/auth/logout', { method: 'POST' })
        : Promise.resolve({ mode: 'mock' }),
    me: () =>
      USE_REAL_API
        ? request('/api/auth/me')
        : Promise.resolve({ mode: 'mock' }),
  },

  // Transactions
  transactions: {
    list: (params = {}) => {
      const qs = new URLSearchParams(params).toString()
      return USE_REAL_API
        ? request(`/api/transactions${qs ? `?${qs}` : ''}`)
        : Promise.resolve({ mode: 'mock' })
    },
    create: (payload) =>
      USE_REAL_API
        ? request('/api/transactions', { method: 'POST', body: JSON.stringify(payload) })
        : Promise.resolve({ mode: 'mock', data: payload }),
    update: (id, payload) =>
      USE_REAL_API
        ? request(`/api/transactions/${id}`, { method: 'PUT', body: JSON.stringify(payload) })
        : Promise.resolve({ mode: 'mock', data: payload }),
    remove: (id) =>
      USE_REAL_API
        ? request(`/api/transactions/${id}`, { method: 'DELETE' })
        : Promise.resolve({ mode: 'mock', deleted: id }),
  },

  // Dashboard Summaries
  dashboard: {
    getSummary: (range = 'month') =>
      USE_REAL_API
        ? request(`/api/dashboard/summary?range=${encodeURIComponent(range)}`)
        : Promise.resolve({ mode: 'mock' }),
  },

  // Statement Uploads (FastAPI + Pandas pipeline)
  statements: {
    upload: (file) => {
      const formData = new FormData()
      formData.append('file', file)
      return USE_REAL_API
        ? request('/api/statements/upload', { method: 'POST', body: formData })
        : Promise.resolve({ mode: 'mock', fileName: file.name })
    },
  },

  // Receipt Scanner (OpenCV + Tesseract OCR)
  receipts: {
    scan: (imageFile) => {
      const formData = new FormData()
      formData.append('image', imageFile)
      return USE_REAL_API
        ? request('/api/receipts/scan', { method: 'POST', body: formData })
        : Promise.resolve({ mode: 'mock', fileName: imageFile.name })
    },
  },

  // Expense Categorization (Scikit-learn classifier)
  categorize: {
    suggest: (description) =>
      USE_REAL_API
        ? request('/api/ml/categorize', { method: 'POST', body: JSON.stringify({ description }) })
        : Promise.resolve({ mode: 'mock' }),
  },

  // Budgets
  budgets: {
    list: () => (USE_REAL_API ? request('/api/budgets') : Promise.resolve({ mode: 'mock' })),
    upsert: (payload) =>
      USE_REAL_API
        ? request('/api/budgets', { method: 'POST', body: JSON.stringify(payload) })
        : Promise.resolve({ mode: 'mock', data: payload }),
    remove: (id) =>
      USE_REAL_API
        ? request(`/api/budgets/${id}`, { method: 'DELETE' })
        : Promise.resolve({ mode: 'mock', deleted: id }),
  },

  // Bills
  bills: {
    list: () => (USE_REAL_API ? request('/api/bills') : Promise.resolve({ mode: 'mock' })),
    create: (payload) =>
      USE_REAL_API
        ? request('/api/bills', { method: 'POST', body: JSON.stringify(payload) })
        : Promise.resolve({ mode: 'mock', data: payload }),
    update: (id, payload) =>
      USE_REAL_API
        ? request(`/api/bills/${id}`, { method: 'PUT', body: JSON.stringify(payload) })
        : Promise.resolve({ mode: 'mock', data: payload }),
    remove: (id) =>
      USE_REAL_API
        ? request(`/api/bills/${id}`, { method: 'DELETE' })
        : Promise.resolve({ mode: 'mock', deleted: id }),
  },

  // Savings Goals
  savings: {
    list: () => (USE_REAL_API ? request('/api/savings') : Promise.resolve({ mode: 'mock' })),
    create: (payload) =>
      USE_REAL_API
        ? request('/api/savings', { method: 'POST', body: JSON.stringify(payload) })
        : Promise.resolve({ mode: 'mock', data: payload }),
    update: (id, payload) =>
      USE_REAL_API
        ? request(`/api/savings/${id}`, { method: 'PUT', body: JSON.stringify(payload) })
        : Promise.resolve({ mode: 'mock', data: payload }),
    remove: (id) =>
      USE_REAL_API
        ? request(`/api/savings/${id}`, { method: 'DELETE' })
        : Promise.resolve({ mode: 'mock', deleted: id }),
  },

  // Analytics & AI Spending Insights (Gemini API via backend)
  analytics: {
    getOverview: (params = {}) => {
      const qs = new URLSearchParams(params).toString()
      return USE_REAL_API
        ? request(`/api/analytics${qs ? `?${qs}` : ''}`)
        : Promise.resolve({ mode: 'mock' })
    },
    getInsights: () =>
      USE_REAL_API ? request('/api/insights') : Promise.resolve({ mode: 'mock' }),
  },
}

export default api
