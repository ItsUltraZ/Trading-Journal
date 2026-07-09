export function currency(value: number, digits = 2): string {
  const sign = value < 0 ? '-' : ''
  return `${sign}$${Math.abs(value).toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`
}

export function signedCurrency(value: number, digits = 2): string {
  const sign = value > 0 ? '+' : value < 0 ? '-' : ''
  return `${sign}$${Math.abs(value).toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`
}

export function percent(value: number, digits = 1): string {
  return `${value.toFixed(digits)}%`
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

export function monthLabel(year: number, month: number): string {
  return `${MONTHS[month]} ${year}`
}

export function shortDate(dateTime: string): string {
  const d = dateTime.slice(0, 10)
  return d
}

export function timeOnly(dateTime: string): string {
  return dateTime.slice(11, 19) || '—'
}
