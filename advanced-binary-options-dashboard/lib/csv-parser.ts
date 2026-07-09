import Papa from 'papaparse'
import type { Trade, TradeOutcome } from './types'

interface RawRow {
  Info?: string
  Profit?: string
  ID?: string
  'Open time'?: string
  'Open Price'?: string
  'Close Time'?: string
  'Close Price'?: string
  Type?: string
  Amount?: string
  Income?: string
}

function toNumber(value: string | undefined): number {
  if (value == null) return 0
  const n = Number.parseFloat(String(value).replace(/[^0-9.\-]/g, ''))
  return Number.isFinite(n) ? n : 0
}

/**
 * Determine trade outcome per spec:
 * - Income > Amount  => WIN
 * - Income === 0     => LOSS
 * - 0 < Income <= Amount => TIE (partial refund / break-even)
 */
export function classifyOutcome(amount: number, income: number): TradeOutcome {
  if (income > amount) return 'WIN'
  if (income === 0) return 'LOSS'
  return 'TIE'
}

export function rowToTrade(row: RawRow, index: number): Trade | null {
  const openTime = (row['Open time'] ?? '').trim()
  const amount = toNumber(row.Amount)
  const income = toNumber(row.Income)
  const asset = (row.Info ?? '').trim()

  // A valid row needs at least an open time and an asset.
  if (!openTime || !asset) return null

  const net = income - amount

  return {
    id: (row.ID ?? '').trim() || `${openTime}-${index}`,
    asset,
    direction: (row.Type ?? '').trim() || '—',
    openTime,
    closeTime: (row['Close Time'] ?? '').trim(),
    openPrice: toNumber(row['Open Price']),
    closePrice: toNumber(row['Close Price']),
    payout: (row.Profit ?? '').trim(),
    amount,
    income,
    net,
    outcome: classifyOutcome(amount, income),
  }
}

export function parseTradesCsv(file: File): Promise<Trade[]> {
  return new Promise((resolve, reject) => {
    Papa.parse<RawRow>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const trades = results.data
          .map((row, i) => rowToTrade(row, i))
          .filter((t): t is Trade => t !== null)
        resolve(trades)
      },
      error: (err) => reject(err),
    })
  })
}

/** Parse a raw CSV string (used for seeding mock data). */
export function parseTradesString(csv: string): Trade[] {
  const results = Papa.parse<RawRow>(csv, {
    header: true,
    skipEmptyLines: true,
  })
  return results.data
    .map((row, i) => rowToTrade(row, i))
    .filter((t): t is Trade => t !== null)
}
