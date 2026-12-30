import {
  Briefcase,
  Car,
  Film,
  GraduationCap,
  HeartPulse,
  Laptop,
  MoreHorizontal,
  Receipt,
  RotateCcw,
  ShoppingBag,
  TrendingUp,
  Utensils,
  Wallet,
} from 'lucide-react'
import { CATEGORY_META } from '../../utils/constants'

const ICONS = {
  Utensils,
  Car,
  ShoppingBag,
  Receipt,
  Film,
  HeartPulse,
  GraduationCap,
  MoreHorizontal,
  Briefcase,
  Laptop,
  TrendingUp,
  RotateCcw,
  Wallet,
}

export function CategoryIcon({ category, size = 17, className = '', showBadge = true }) {
  const meta = CATEGORY_META[category] || CATEGORY_META.Others
  const IconComponent = ICONS[meta.icon] || MoreHorizontal

  if (!showBadge) {
    return <IconComponent size={size} style={{ color: meta.color }} className={className} />
  }

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 rounded-xl ${className}`}
      style={{
        backgroundColor: meta.bg,
        color: meta.text,
        width: size * 2.15,
        height: size * 2.15,
      }}
      aria-hidden="true"
    >
      <IconComponent size={size} strokeWidth={1.9} />
    </span>
  )
}
