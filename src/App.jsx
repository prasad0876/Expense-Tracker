import { Route, Routes } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AppLayout } from './components/layout/AppLayout'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Analytics from './pages/Analytics'
import Budgets from './pages/Budgets'
import BillsSavings from './pages/BillsSavings'
import ImportStatements from './pages/ImportStatements'
import ReceiptScanner from './pages/ReceiptScanner'
import Settings from './pages/Settings'

export default function App() {
  return (
    <>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/budgets" element={<Budgets />} />
          <Route path="/bills-savings" element={<BillsSavings />} />
          <Route path="/import" element={<ImportStatements />} />
          <Route path="/receipt-scanner" element={<ReceiptScanner />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Dashboard />} />
        </Route>
      </Routes>

      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3200,
          style: {
            background: '#1C221E',
            color: '#FAF8F5',
            borderRadius: '14px',
            fontSize: '13px',
            padding: '11px 16px',
            boxShadow: '0 10px 28px rgba(28,34,30,0.2)',
          },
          success: {
            iconTheme: { primary: '#789078', secondary: '#FAF8F5' },
          },
          error: {
            iconTheme: { primary: '#C86D51', secondary: '#FAF8F5' },
          },
        }}
      />
    </>
  )
}
