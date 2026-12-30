import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  Info,
  ScanLine,
  Upload,
  X,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useFinance } from '../context/FinanceContext'
import { SIMULATED_STATEMENT_ROWS } from '../services/mockData'
import { CATEGORIES, INCOME_CATEGORIES, MOTION_EASE } from '../utils/constants'
import { formatCurrency, formatFileSize, formatShortDate } from '../utils/formatters'

export default function ImportStatements() {
  const navigate = useNavigate()
  const { addTransactionsBulk, user } = useFinance()
  const fileInputRef = useRef(null)

  const [isDragging, setIsDragging] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState('idle') // idle | uploading | processing | ready | imported
  const [previewRows, setPreviewRows] = useState([])

  const startSimulatedUpload = (file) => {
    const allowed = ['.csv', '.xls', '.xlsx', '.pdf']
    const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase()
    if (!allowed.includes(ext)) {
      toast.error('Please upload a CSV, Excel (.xls/.xlsx), or PDF bank statement.')
      return
    }

    setSelectedFile(file)
    setStatus('uploading')
    setProgress(10)

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer)
          setStatus('processing')
          setTimeout(() => {
            setPreviewRows(SIMULATED_STATEMENT_ROWS.map((r) => ({ ...r, selected: true })))
            setStatus('ready')
          }, 900)
          return 100
        }
        return prev + 22
      })
    }, 180)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) startSimulatedUpload(file)
  }

  const handleFilePick = (e) => {
    const file = e.target.files?.[0]
    if (file) startSimulatedUpload(file)
  }

  const toggleRow = (id) => {
    setPreviewRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, selected: !row.selected } : row))
    )
  }

  const updateRowCategory = (id, category) => {
    setPreviewRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, suggestedCategory: category } : row))
    )
  }

  const handleConfirmImport = () => {
    const chosen = previewRows.filter((r) => r.selected)
    if (chosen.length === 0) {
      toast.error('Select at least one transaction to import.')
      return
    }
    addTransactionsBulk(
      chosen.map((r) => ({
        title: r.title,
        category: r.suggestedCategory,
        type: r.type,
        amount: r.amount,
        date: r.date,
        paymentMethod: r.paymentMethod,
        description: `Imported from ${selectedFile?.name || 'statement'} (simulated preview)`,
      }))
    )
    setStatus('imported')
  }

  const resetUpload = () => {
    setSelectedFile(null)
    setProgress(0)
    setStatus('idle')
    setPreviewRows([])
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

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
            Import statements
          </h1>
          <p className="text-[15px] text-[#77786F] mt-1.5">
            Upload CSV, Excel, or PDF bank statements and review entries before adding them.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/receipt-scanner')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-[#E8E3DA] hover:bg-[#FAF8F5] text-sm font-medium text-[#1C221E] transition-colors self-start sm:self-auto cursor-pointer"
        >
          <ScanLine size={16} className="text-[#3A5A40]" />
          Scan a receipt instead
        </button>
      </div>

      {/* Simulation disclaimer */}
      <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#FAF2E8] border border-[#EAD7BE] text-sm text-[#6E5435]">
        <Info size={17} className="shrink-0 mt-0.5 text-[#B47D44]" />
        <div>
          <p className="font-medium text-[#523E26]">Simulated frontend parsing preview</p>
          <p className="text-xs mt-1 leading-relaxed">
            Actual bank statement extraction will run on the FastAPI + Pandas backend. Any file
            you select here demonstrates the upload progress, category review, and import flow
            using sample rows. Always review extracted transactions before importing.
          </p>
        </div>
      </div>

      {/* Upload Dropzone */}
      <div className="card-surface p-6 sm:p-8">
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`relative rounded-[20px] border-2 border-dashed transition-colors p-10 text-center ${
            isDragging
              ? 'border-[#3A5A40] bg-[#E9EFE9]/50'
              : 'border-[#DDD6C8] bg-[#FAF8F5] hover:border-[#789078]'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xls,.xlsx,.pdf"
            onChange={handleFilePick}
            className="hidden"
          />

          <div className="w-14 h-14 mx-auto rounded-2xl bg-white border border-[#E8E3DA] shadow-sm flex items-center justify-center text-[#3A5A40] mb-4">
            <Upload size={24} strokeWidth={1.8} />
          </div>
          <h2 className="font-display text-xl text-[#1C221E]">
            Drop your bank statement here
          </h2>
          <p className="text-sm text-[#77786F] mt-1.5 max-w-md mx-auto">
            Supports CSV, Excel (.xls, .xlsx), and PDF bank statements up to 10 MB.
          </p>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-5 px-5 py-2.5 rounded-full bg-[#3A5A40] hover:bg-[#2D4732] text-[#FAF8F5] text-sm font-medium transition-colors cursor-pointer"
          >
            Browse files
          </button>

          <div className="flex items-center justify-center gap-5 mt-6 text-xs text-[#8A8B82]">
            <span className="inline-flex items-center gap-1.5">
              <FileSpreadsheet size={14} /> CSV / Excel
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FileText size={14} /> PDF Statement
            </span>
          </div>
        </div>

        {/* File Status Card */}
        {selectedFile && (
          <div className="mt-6 p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8E3DA]">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-white border border-[#E8E3DA] flex items-center justify-center text-[#3A5A40] shrink-0">
                  <FileText size={18} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#1C221E] truncate">
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-[#77786F]">
                    {formatFileSize(selectedFile.size)} ·{' '}
                    {status === 'uploading' && 'Uploading...'}
                    {status === 'processing' && 'Simulated parsing in progress...'}
                    {status === 'ready' && 'Ready for review'}
                    {status === 'imported' && 'Imported successfully'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={resetUpload}
                className="p-2 rounded-full text-[#77786F] hover:text-[#1C221E] hover:bg-[#EFECE4] cursor-pointer"
                aria-label="Remove file"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mt-3.5 h-2 rounded-full bg-[#EAE4D9] overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, progress)}%` }}
                transition={{ duration: 0.25 }}
                className="h-full rounded-full bg-[#3A5A40]"
              />
            </div>
          </div>
        )}
      </div>

      {/* Preview Table */}
      {status === 'ready' && previewRows.length > 0 && (
        <div className="card-surface p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-medium text-[#1C221E]">
                Preview extracted transactions
              </h2>
              <p className="text-sm text-[#77786F] mt-1">
                Review each demo row and adjust its suggested category before importing.
              </p>
            </div>
            <button
              type="button"
              onClick={handleConfirmImport}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#3A5A40] hover:bg-[#2D4732] text-[#FAF8F5] text-sm font-medium transition-colors self-start sm:self-auto cursor-pointer"
            >
              <CheckCircle2 size={16} />
              Import {previewRows.filter((r) => r.selected).length} selected
            </button>
          </div>

          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full min-w-[680px] border-collapse">
              <thead>
                <tr className="border-b border-[#EFECE4] text-left text-[11px] font-medium uppercase tracking-wider text-[#8A8B82]">
                  <th className="py-3 pr-3 w-10"></th>
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Suggested Category</th>
                  <th className="py-3 pl-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3EFE8]">
                {previewRows.map((row) => {
                  const cats = row.type === 'income' ? INCOME_CATEGORIES : CATEGORIES
                  return (
                    <tr key={row.id} className="hover:bg-[#FAF8F5]">
                      <td className="py-3 pr-3">
                        <input
                          type="checkbox"
                          checked={row.selected}
                          onChange={() => toggleRow(row.id)}
                          className="w-4 h-4 accent-[#3A5A40] rounded cursor-pointer"
                        />
                      </td>
                      <td className="py-3 pr-4 text-sm text-[#6A6B62] whitespace-nowrap">
                        {formatShortDate(row.date)}
                      </td>
                      <td className="py-3 px-4 text-sm font-medium text-[#1C221E]">
                        {row.title}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={row.suggestedCategory}
                          onChange={(e) => updateRowCategory(row.id, e.target.value)}
                          className="editorial-input px-3 py-1.5 text-xs"
                        >
                          {cats.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td
                        className={`py-3 pl-4 text-right text-sm font-medium tabular-nums whitespace-nowrap ${
                          row.type === 'income' ? 'text-[#3A5A40]' : 'text-[#1C221E]'
                        }`}
                      >
                        {row.type === 'income' ? '+' : '−'}
                        {formatCurrency(row.amount, user.currency)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {status === 'imported' && (
        <div className="card-surface p-8 text-center">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#E9EFE9] text-[#3A5A40] flex items-center justify-center mb-3">
            <CheckCircle2 size={24} />
          </div>
          <h3 className="font-display text-2xl text-[#1C221E]">Transactions imported</h3>
          <p className="text-sm text-[#77786F] mt-1.5">
            Your selected statement entries are now reflected in your dashboard totals.
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={resetUpload}
              className="px-4 py-2 rounded-full bg-[#FAF8F5] border border-[#E8E3DA] text-sm font-medium text-[#1C221E] hover:bg-[#F2EFE8] cursor-pointer"
            >
              Upload another
            </button>
            <button
              type="button"
              onClick={() => navigate('/transactions')}
              className="px-4 py-2 rounded-full bg-[#3A5A40] text-white text-sm font-medium hover:bg-[#2D4732] cursor-pointer"
            >
              View transactions
            </button>
          </div>
        </div>
      )}
    </motion.div>
  )
}
