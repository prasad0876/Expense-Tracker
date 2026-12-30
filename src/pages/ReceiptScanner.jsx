import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Camera,
  CheckCircle2,
  ImageUp,
  Info,
  Loader2,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useFinance } from '../context/FinanceContext'
import { SIMULATED_OCR_RESULT } from '../services/mockData'
import { CATEGORIES, MOTION_EASE, PAYMENT_METHODS } from '../utils/constants'

export default function ReceiptScanner() {
  const navigate = useNavigate()
  const { addTransaction } = useFinance()
  const fileInputRef = useRef(null)
  const cameraInputRef = useRef(null)

  const [previewUrl, setPreviewUrl] = useState('')
  const [fileName, setFileName] = useState('')
  const [status, setStatus] = useState('idle') // idle | scanning | ready | saved
  const [fields, setFields] = useState({
    merchantName: '',
    date: '',
    totalAmount: '',
    suggestedCategory: 'Food & Dining',
    paymentMethod: 'UPI',
    description: '',
  })

  const processReceiptFile = (file) => {
    if (!file || !file.type.startsWith('image/')) {
      toast.error('Please select a valid image file (JPG, PNG, or WEBP).')
      return
    }
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    setFileName(file.name)
    setStatus('scanning')

    setTimeout(() => {
      setFields({
        merchantName: SIMULATED_OCR_RESULT.merchantName,
        date: SIMULATED_OCR_RESULT.date,
        totalAmount: String(SIMULATED_OCR_RESULT.totalAmount),
        suggestedCategory: SIMULATED_OCR_RESULT.suggestedCategory,
        paymentMethod: SIMULATED_OCR_RESULT.paymentMethod,
        description: SIMULATED_OCR_RESULT.description,
      })
      setStatus('ready')
    }, 1500)
  }

  const handleSave = (e) => {
    e.preventDefault()
    if (!fields.merchantName.trim() || !Number(fields.totalAmount)) {
      toast.error('Please enter a merchant name and valid amount.')
      return
    }
    addTransaction({
      title: fields.merchantName.trim(),
      amount: Number(fields.totalAmount),
      type: 'expense',
      category: fields.suggestedCategory,
      date: fields.date,
      paymentMethod: fields.paymentMethod,
      description: fields.description,
    })
    setStatus('saved')
  }

  const handleReset = () => {
    setPreviewUrl('')
    setFileName('')
    setStatus('idle')
    if (fileInputRef.current) fileInputRef.current.value = ''
    if (cameraInputRef.current) cameraInputRef.current.value = ''
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: MOTION_EASE }}
      className="space-y-6"
    >
      <div>
        <h1 className="font-display text-3xl sm:text-[36px] font-medium text-[#1C221E] tracking-[-0.02em] leading-tight">
          Receipt scanner
        </h1>
        <p className="text-[15px] text-[#77786F] mt-1.5">
          Upload or photograph a receipt to preview extracted fields before saving.
        </p>
      </div>

      {/* Clear simulated OCR note */}
      <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#FAF2E8] border border-[#EAD7BE] text-sm text-[#6E5435]">
        <Info size={17} className="shrink-0 mt-0.5 text-[#B47D44]" />
        <div>
          <p className="font-medium text-[#523E26]">Simulated OCR mode</p>
          <p className="text-xs mt-1 leading-relaxed">
            Real text extraction using OpenCV and Tesseract OCR will run on your FastAPI backend.
            Uploading any receipt image here shows a realistic simulated preview that you can edit
            and save to your ledger.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Upload & Preview */}
        <div className="lg:col-span-5 card-surface p-6 flex flex-col">
          <h2 className="font-display text-xl text-[#1C221E] mb-4">Receipt image</h2>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => processReceiptFile(e.target.files?.[0])}
            className="hidden"
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => processReceiptFile(e.target.files?.[0])}
            className="hidden"
          />

          {!previewUrl ? (
            <div className="flex-1 min-h-[300px] rounded-[20px] border-2 border-dashed border-[#DDD6C8] bg-[#FAF8F5] flex flex-col items-center justify-center p-6 text-center">
              <div className="w-14 h-14 rounded-2xl bg-white border border-[#E8E3DA] flex items-center justify-center text-[#3A5A40] mb-4">
                <ImageUp size={24} />
              </div>
              <p className="text-sm font-medium text-[#1C221E]">
                Upload a photo of your receipt
              </p>
              <p className="text-xs text-[#77786F] mt-1 max-w-xs">
                Clear lighting and flat framing improve OCR accuracy on the real backend.
              </p>
              <div className="flex items-center gap-2.5 mt-5 flex-wrap justify-center">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#3A5A40] hover:bg-[#2D4732] text-white text-sm font-medium transition-colors cursor-pointer"
                >
                  <ImageUp size={15} />
                  Upload image
                </button>
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-[#E8E3DA] hover:bg-[#F2EFE8] text-[#1C221E] text-sm font-medium transition-colors cursor-pointer"
                >
                  <Camera size={15} />
                  Use camera
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative rounded-[18px] overflow-hidden border border-[#E8E3DA] bg-[#FAF8F5]">
                <img
                  src={previewUrl}
                  alt="Uploaded receipt preview"
                  className="w-full max-h-[380px] object-contain"
                />
                {status === 'scanning' && (
                  <div className="absolute inset-0 bg-[#1C221E]/45 backdrop-blur-[2px] flex flex-col items-center justify-center text-white p-4">
                    <Loader2 size={28} className="animate-spin mb-2.5" />
                    <p className="text-sm font-medium">Running simulated OCR...</p>
                    <p className="text-xs text-white/75 mt-1">Extracting merchant & total</p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between text-xs text-[#6A6B62]">
                <span className="truncate max-w-[200px]">{fileName}</span>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 text-[#3A5A40] font-medium hover:underline cursor-pointer"
                >
                  <RotateCcw size={13} />
                  Replace image
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Extracted Fields */}
        <div className="lg:col-span-7 card-surface p-6 sm:p-7">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="font-display text-xl text-[#1C221E]">Extracted details</h2>
              <p className="text-xs text-[#77786F] mt-1">
                Verify and edit every field before saving to your transactions.
              </p>
            </div>
            {status === 'ready' && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#E9EFE9] text-[#3A5A40]">
                <Sparkles size={12} />
                Demo OCR · {SIMULATED_OCR_RESULT.confidence}%
              </span>
            )}
          </div>

          {status === 'idle' && (
            <div className="py-16 text-center text-sm text-[#8A8B82] border border-dashed border-[#E8E3DA] rounded-2xl bg-[#FAF8F5]">
              Upload or capture a receipt on the left to populate the preview form.
            </div>
          )}

          {status === 'scanning' && (
            <div className="space-y-4 py-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-11 rounded-xl bg-[#F3EFE8] animate-pulse" />
              ))}
            </div>
          )}

          {status === 'ready' && (
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#5A5B53] mb-1.5">
                  Merchant name
                </label>
                <input
                  type="text"
                  value={fields.merchantName}
                  onChange={(e) => setFields((p) => ({ ...p, merchantName: e.target.value }))}
                  className="editorial-input w-full px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#5A5B53] mb-1.5">
                    Transaction date
                  </label>
                  <input
                    type="date"
                    value={fields.date}
                    onChange={(e) => setFields((p) => ({ ...p, date: e.target.value }))}
                    className="editorial-input w-full px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5A5B53] mb-1.5">
                    Total amount (INR)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={fields.totalAmount}
                    onChange={(e) => setFields((p) => ({ ...p, totalAmount: e.target.value }))}
                    className="editorial-input w-full px-3.5 py-2.5 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#5A5B53] mb-1.5">
                    Suggested category
                  </label>
                  <select
                    value={fields.suggestedCategory}
                    onChange={(e) =>
                      setFields((p) => ({ ...p, suggestedCategory: e.target.value }))
                    }
                    className="editorial-input w-full px-3.5 py-2.5 text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5A5B53] mb-1.5">
                    Payment method
                  </label>
                  <select
                    value={fields.paymentMethod}
                    onChange={(e) =>
                      setFields((p) => ({ ...p, paymentMethod: e.target.value }))
                    }
                    className="editorial-input w-full px-3.5 py-2.5 text-sm"
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5A5B53] mb-1.5">
                  Notes
                </label>
                <textarea
                  rows={2}
                  value={fields.description}
                  onChange={(e) => setFields((p) => ({ ...p, description: e.target.value }))}
                  className="editorial-input w-full px-3.5 py-2.5 text-sm resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#6A6B62] hover:bg-[#F7F4EF] cursor-pointer"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#3A5A40] hover:bg-[#2D4732] text-white text-sm font-medium cursor-pointer"
                >
                  <CheckCircle2 size={16} />
                  Save expense
                </button>
              </div>
            </form>
          )}

          {status === 'saved' && (
            <div className="py-12 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#E9EFE9] text-[#3A5A40] flex items-center justify-center">
                <CheckCircle2 size={24} />
              </div>
              <h3 className="font-display text-2xl text-[#1C221E]">Expense saved</h3>
              <p className="text-sm text-[#77786F]">
                The scanned receipt has been added to your transactions and dashboard totals.
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2 rounded-full bg-[#FAF8F5] border border-[#E8E3DA] text-sm font-medium text-[#1C221E] cursor-pointer"
                >
                  Scan another
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/transactions')}
                  className="px-4 py-2 rounded-full bg-[#3A5A40] text-white text-sm font-medium cursor-pointer"
                >
                  View ledger
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}
