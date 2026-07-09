export type TradeOutcome = 'WIN' | 'LOSS' | 'TIE'

export interface Trade {
  id: string
  asset: string
  direction: 'Up' | 'Down' | string
  openTime: string // "YYYY-MM-DD HH:MM:SS"
  closeTime: string
  openPrice: number
  closePrice: number
  payout: string // e.g. "83%"
  amount: number // risk / stake
  income: number // payout returned (0 on loss)
  net: number // income - amount
  outcome: TradeOutcome
}

export type LedgerType = 'Deposit' | 'Withdrawal'

export interface LedgerEntry {
  id: string
  type: LedgerType
  amount: number
  date: string // ISO-ish "YYYY-MM-DD HH:MM:SS"
  note?: string
}

export interface JournalEntry {
  date: string // "YYYY-MM-DD"
  content: string
  updatedAt: string
}

export interface EquityPoint {
  time: number // epoch ms
  label: string
  balance: number
  kind: 'trade' | 'deposit' | 'withdrawal'
  delta: number
}
