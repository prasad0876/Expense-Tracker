import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { MOTION_EASE } from '../../utils/constants'

export function Modal({ isOpen, onClose, title, subtitle, children, maxWidth = 'max-w-lg' }) {
  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose])

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#05070F]/80"
          />
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.32, ease: MOTION_EASE }}
            role="dialog"
            aria-modal="true"
            className={`relative w-full ${maxWidth} bg-[#202023] border border-[#F8F6F31A] rounded-[36px] overflow-hidden max-h-[90vh] flex flex-col`}
          >
            <div className="flex items-start justify-between gap-4 px-8 pt-8 pb-5 border-b border-[#F8F6F31A]">
              <div>
                <h2 className="font-display text-3xl text-[#F8F6F3] leading-tight">{title}</h2>
                {subtitle && <p className="text-[13px] text-[#F8F6F385] mt-1.5">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-full border border-[#F8F6F338] text-[#F8F6F3] hover:border-[#F8F6F3A8] transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>
            <div className="p-8 overflow-y-auto">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
