export const CATEGORIES = [
  'Food & Dining',
  'Transportation',
  'Shopping',
  'Bills & Utilities',
  'Entertainment',
  'Healthcare',
  'Education',
  'Others',
]

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Investments',
  'Refunds',
  'Other Income',
]

export const PAYMENT_METHODS = [
  'UPI',
  'Cash',
  'Debit Card',
  'Credit Card',
  'Bank Transfer',
]

export const CATEGORY_META = {
  'Food & Dining': {
    color: '#C86D51',
    bg: '#F9ECE7',
    text: '#A24F37',
    icon: 'Utensils',
    keywords: ['swiggy', 'zomato', 'cafe', 'coffee', 'restaurant', 'dining', 'starbucks', 'blinkit', 'zepto', 'bigbasket', 'grocery', 'groceries', 'bakery', 'lunch', 'dinner', 'breakfast', 'biryani', 'tea', 'third wave'],
  },
  Transportation: {
    color: '#3A5A40',
    bg: '#E9EFE9',
    text: '#2D4732',
    icon: 'Car',
    keywords: ['uber', 'ola', 'rapido', 'metro', 'fuel', 'petrol', 'diesel', 'hpcl', 'bpcl', 'shell', 'fastag', 'irctc', 'flight', 'indigo', 'cab', 'auto', 'parking', 'train'],
  },
  Shopping: {
    color: '#D4A373',
    bg: '#FAF2E8',
    text: '#9B6B3B',
    icon: 'ShoppingBag',
    keywords: ['amazon', 'flipkart', 'myntra', 'ajio', 'zara', 'uniqlo', 'ikea', 'nykaa', 'mall', 'store', 'decathlon', 'croma', 'apple', 'shoes', 'clothes'],
  },
  'Bills & Utilities': {
    color: '#5C6F68',
    bg: '#EBF0EE',
    text: '#3E4F49',
    icon: 'Receipt',
    keywords: ['electricity', 'bescom', 'airtel', 'jio', 'broadband', 'wifi', 'rent', 'gas', 'water', 'recharge', 'bill', 'insurance', 'act fibernet', 'maintenance', 'society'],
  },
  Entertainment: {
    color: '#B57B6B',
    bg: '#F5ECE9',
    text: '#885143',
    icon: 'Film',
    keywords: ['netflix', 'spotify', 'bookmyshow', 'movie', 'cinema', 'pvr', 'hotstar', 'prime', 'concert', 'game', 'youtube', 'theatre', 'weekend', 'club'],
  },
  Healthcare: {
    color: '#789078',
    bg: '#ECF1EC',
    text: '#4D654D',
    icon: 'HeartPulse',
    keywords: ['apollo', 'pharmacy', 'medplus', 'hospital', 'doctor', 'clinic', '1mg', 'health', 'checkup', 'lab', 'dentist', 'medicine', 'cult', 'gym'],
  },
  Education: {
    color: '#8C7A5B',
    bg: '#F2EFE8',
    text: '#61533B',
    icon: 'GraduationCap',
    keywords: ['coursera', 'udemy', 'book', 'crossword', 'tuition', 'course', 'workshop', 'kindle', 'notion', 'fee', 'college', 'seminar', 'oreilly'],
  },
  Others: {
    color: '#9A9B91',
    bg: '#F2F1ED',
    text: '#5E5F57',
    icon: 'MoreHorizontal',
    keywords: [],
  },
  Salary: {
    color: '#3A5A40',
    bg: '#E9EFE9',
    text: '#2D4732',
    icon: 'Briefcase',
    keywords: ['salary', 'payroll', 'stipend'],
  },
  Freelance: {
    color: '#789078',
    bg: '#ECF1EC',
    text: '#4D654D',
    icon: 'Laptop',
    keywords: ['freelance', 'consulting', 'invoice', 'retainer'],
  },
  Investments: {
    color: '#D4A373',
    bg: '#FAF2E8',
    text: '#9B6B3B',
    icon: 'TrendingUp',
    keywords: ['dividend', 'interest', 'mutual fund', 'zerodha', 'groww', 'returns'],
  },
  Refunds: {
    color: '#5C6F68',
    bg: '#EBF0EE',
    text: '#3E4F49',
    icon: 'RotateCcw',
    keywords: ['refund', 'cashback', 'reversal'],
  },
  'Other Income': {
    color: '#9A9B91',
    bg: '#F2F1ED',
    text: '#5E5F57',
    icon: 'Wallet',
    keywords: [],
  },
}

export function suggestCategory(title = '', type = 'expense') {
  const lower = title.toLowerCase().trim()
  if (!lower) return type === 'income' ? 'Salary' : 'Food & Dining'

  const pool = type === 'income' ? INCOME_CATEGORIES : CATEGORIES
  for (const cat of pool) {
    const meta = CATEGORY_META[cat]
    if (meta?.keywords?.some((kw) => lower.includes(kw))) {
      return cat
    }
  }
  return type === 'income' ? 'Other Income' : 'Others'
}

export const MOTION_EASE = [0.22, 1, 0.36, 1]
