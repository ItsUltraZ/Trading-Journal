'use client'

import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useStore, dateKey } from '@/lib/store'
import type { Trade } from '@/lib/types'
import { monthLabel, signedCurrency } from '@/lib/format'
import { cn } from '@/lib/utils'
import { DayModal } from './day-modal'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function TradingCalendar() {
  const { trades } = useStore()

  const byDate = useMemo(() => {
    const map = new Map<string, Trade[]>()
    for (const t of trades) {
      const key = dateKey(t.openTime)
      const arr = map.get(key) ?? []
      arr.push(t)
      map.set(key, arr)
    }
    return map
  }, [trades])

  // Default to the most recent month that has trades.
  const initial = useMemo(() => {
    if (trades.length === 0) {
      const now = new Date()
      return { year: now.getFullYear(), month: now.getMonth() }
    }
    const latest = trades.reduce(
      (max, t) => (t.openTime > max ? t.openTime : max),
      trades[0].openTime,
    )
    return { year: Number(latest.slice(0, 4)), month: Number(latest.slice(5, 7)) - 1 }
  }, [trades])

  const [view, setView] = useState(initial)
  const [selected, setSelected] = useState<string | null>(null)

  const firstDay = new Date(view.year, view.month, 1).getDay()
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate()

  const cells: (string | null)[] = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${view.year}-${String(view.month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    cells.push(key)
  }

  function shift(delta: number) {
    setView((v) => {
      const m = v.month + delta
      const year = v.year + Math.floor(m / 12)
      const month = ((m % 12) + 12) % 12
      return { year, month }
    })
  }

  const monthNet = cells.reduce((sum, key) => {
    if (!key) return sum
    const dayTrades = byDate.get(key) ?? []
    return sum + dayTrades.reduce((s, t) => s + t.net, 0)
  }, 0)

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Trading Calendar</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Daily P/L heatmap · click a day for details
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'mr-2 font-mono text-sm font-semibold',
              monthNet >= 0 ? 'text-primary' : 'text-destructive',
            )}
          >
            {signedCurrency(monthNet)}
          </span>
          <button
            type="button"
            onClick={() => shift(-1)}
            className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-secondary hover:text-foreground"
            aria-label="Previous month"
          >
            <ChevronLeft className="size-4" />
          </button>
          <span className="min-w-36 text-center text-sm font-medium">
            {monthLabel(view.year, view.month)}
          </span>
          <button
            type="button"
            onClick={() => shift(1)}
            className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-secondary hover:text-foreground"
            aria-label="Next month"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </header>

      <div className="rounded-xl border border-border bg-card p-4">
        <div className="mb-2 grid grid-cols-7 gap-2">
          {WEEKDAYS.map((d) => (
            <div key={d} className="py-1 text-center text-xs font-medium text-muted-foreground">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-2">
          {cells.map((key, i) => {
            if (!key) return <div key={`empty-${i}`} className="aspect-square" />
            const dayTrades = byDate.get(key) ?? []
            const net = dayTrades.reduce((s, t) => s + t.net, 0)
            const has = dayTrades.length > 0
            const dayNum = Number(key.slice(8, 10))
            return (
              <button
                key={key}
                type="button"
                disabled={!has}
                onClick={() => has && setSelected(key)}
                className={cn(
                  'flex aspect-square flex-col justify-between rounded-lg border p-2 text-left transition-colors',
                  !has && 'border-border/50 bg-secondary/30 text-muted-foreground',
                  has &&
                    net > 0 &&
                    'border-primary/30 bg-primary/15 text-foreground hover:bg-primary/25',
                  has &&
                    net < 0 &&
                    'border-destructive/30 bg-destructive/15 text-foreground hover:bg-destructive/25',
                  has &&
                    net === 0 &&
                    'border-border bg-secondary text-foreground hover:bg-secondary/70',
                )}
              >
                <span className="text-xs font-medium">{dayNum}</span>
                {has ? (
                  <span className="space-y-0.5">
                    <span
                      className={cn(
                        'block font-mono text-xs font-semibold',
                        net > 0 ? 'text-primary' : net < 0 ? 'text-destructive' : 'text-muted-foreground',
                      )}
                    >
                      {signedCurrency(net, 0)}
                    </span>
                    <span className="block text-[10px] text-muted-foreground">
                      {dayTrades.length} {dayTrades.length === 1 ? 'trade' : 'trades'}
                    </span>
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>
      </div>

      {selected ? (
        <DayModal
          date={selected}
          trades={(byDate.get(selected) ?? []).slice().sort((a, b) => a.openTime.localeCompare(b.openTime))}
          onClose={() => setSelected(null)}
        />
      ) : null}
    </div>
  )
}
