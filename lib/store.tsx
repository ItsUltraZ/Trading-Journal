'use client'

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { EquityPoint, JournalEntry, LedgerEntry, Trade } from './types'
import { parseTradesString } from './csv-parser'
import { DEFAULT_LEDGER_CSV, MOCK_TRADES_CSV } from './mock-data'

const KEYS = {
  trades: 'tj:trades',
  ledger: 'tj:ledger',
  journal: 'tj:journal',
  seed: 'tj:seed',
  seeded: 'tj:seeded',
}

function load<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function save<T>(key: string, value: T) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* ignore quota errors */
  }
}

export function dateKey(dateTime: string): string {
  return (dateTime || '').slice(0, 10)
}

function toEpoch(dateTime: string): number {
  const iso = (dateTime || '').replace(' ', 'T')
  const t = Date.parse(iso)
  return Number.isFinite(t) ? t : 0
}

export interface Stats {
  currentBalance: number
  netProfit: number
  turnover: number
  totalDeposits: number
  totalWithdrawals: number
  winRate: number
  winCount: number
  lossCount: number
  tieCount: number
  tradeCount: number
}

interface StoreValue {
  trades: Trade[]
  ledger: LedgerEntry[]
  journal: Record<string, JournalEntry>
  initialSeed: number
  stats: Stats
  equityCurve: EquityPoint[]
  setInitialSeed: (v: number) => void
  setTrades: (t: Trade[]) => void
  addTrades: (t: Trade[]) => void
  clearTrades: () => void
  addLedger: (entry: Omit<LedgerEntry, 'id'>) => void
  removeLedger: (id: string) => void
  setJournal: (date: string, content: string) => void
  resetAll: () => void
}

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false)
  const [trades, setTradesState] = useState<Trade[]>([])
  const [ledger, setLedger] = useState<LedgerEntry[]>([])
  const [journal, setJournalState] = useState<Record<string, JournalEntry>>({})
  const [initialSeed, setSeed] = useState(23)

  // Hydrate from localStorage; seed with mock data on first run.
  useEffect(() => {
    const alreadySeeded = load(KEYS.seeded, false)
    if (alreadySeeded) {
      setTradesState(load<Trade[]>(KEYS.trades, []))
      setLedger(load<LedgerEntry[]>(KEYS.ledger, []))
      setJournalState(load<Record<string, JournalEntry>>(KEYS.journal, {}))
      setSeed(load<number>(KEYS.seed, 23))
    } else {
      const mockTrades = parseTradesString(MOCK_TRADES_CSV)
      const mockLedger: LedgerEntry[] = DEFAULT_LEDGER_CSV.map((l, i) => ({
        id: `seed-${i}`,
        type: l.type as LedgerEntry['type'],
        amount: l.amount,
        date: l.date,
        note: l.note,
      }))
      setTradesState(mockTrades)
      setLedger(mockLedger)
      setSeed(23)
      save(KEYS.trades, mockTrades)
      save(KEYS.ledger, mockLedger)
      save(KEYS.seed, 23)
      save(KEYS.seeded, true)
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (hydrated) save(KEYS.trades, trades)
  }, [trades, hydrated])
  useEffect(() => {
    if (hydrated) save(KEYS.ledger, ledger)
  }, [ledger, hydrated])
  useEffect(() => {
    if (hydrated) save(KEYS.journal, journal)
  }, [journal, hydrated])
  useEffect(() => {
    if (hydrated) save(KEYS.seed, initialSeed)
  }, [initialSeed, hydrated])

  const stats = useMemo<Stats>(() => {
    const netProfit = trades.reduce((s, t) => s + t.net, 0)
    const turnover = trades.reduce((s, t) => s + t.amount, 0)
    const totalDeposits = ledger
      .filter((l) => l.type === 'Deposit')
      .reduce((s, l) => s + l.amount, 0)
    const totalWithdrawals = ledger
      .filter((l) => l.type === 'Withdrawal')
      .reduce((s, l) => s + l.amount, 0)
    const winCount = trades.filter((t) => t.outcome === 'WIN').length
    const lossCount = trades.filter((t) => t.outcome === 'LOSS').length
    const tieCount = trades.filter((t) => t.outcome === 'TIE').length
    const decided = winCount + lossCount
    const winRate = decided > 0 ? (winCount / decided) * 100 : 0
    const currentBalance = initialSeed + netProfit + totalDeposits - totalWithdrawals
    return {
      currentBalance,
      netProfit,
      turnover,
      totalDeposits,
      totalWithdrawals,
      winRate,
      winCount,
      lossCount,
      tieCount,
      tradeCount: trades.length,
    }
  }, [trades, ledger, initialSeed])

  const equityCurve = useMemo<EquityPoint[]>(() => {
    const events: EquityPoint[] = []
    for (const t of trades) {
      events.push({
        time: toEpoch(t.closeTime || t.openTime),
        label: t.closeTime || t.openTime,
        balance: 0,
        kind: 'trade',
        delta: t.net,
      })
    }
    for (const l of ledger) {
      events.push({
        time: toEpoch(l.date),
        label: l.date,
        balance: 0,
        kind: l.type === 'Deposit' ? 'deposit' : 'withdrawal',
        delta: l.type === 'Deposit' ? l.amount : -l.amount,
      })
    }
    events.sort((a, b) => a.time - b.time)
    let running = initialSeed
    const points: EquityPoint[] = [
      {
        time: events.length ? events[0].time - 1 : Date.now(),
        label: 'Seed',
        balance: initialSeed,
        kind: 'deposit',
        delta: initialSeed,
      },
    ]
    for (const e of events) {
      running += e.delta
      points.push({ ...e, balance: Number(running.toFixed(2)) })
    }
    return points
  }, [trades, ledger, initialSeed])

  const value: StoreValue = {
    trades,
    ledger,
    journal,
    initialSeed,
    stats,
    equityCurve,
    setInitialSeed: setSeed,
    setTrades: setTradesState,
    addTrades: (incoming) =>
      setTradesState((prev) => {
        const seen = new Set(prev.map((t) => t.id))
        const merged = [...prev]
        for (const t of incoming) if (!seen.has(t.id)) merged.push(t)
        return merged
      }),
    clearTrades: () => setTradesState([]),
    addLedger: (entry) =>
      setLedger((prev) => [
        ...prev,
        { ...entry, id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}` },
      ]),
    removeLedger: (id) => setLedger((prev) => prev.filter((l) => l.id !== id)),
    setJournal: (date, content) =>
      setJournalState((prev) => ({
        ...prev,
        [date]: { date, content, updatedAt: new Date().toISOString() },
      })),
    resetAll: () => {
      setTradesState([])
      setLedger([])
      setJournalState({})
      setSeed(23)
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(KEYS.seeded)
      }
    },
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}
