'use client'

import { useEffect } from 'react'
import { X } from 'lucide-react'
import type { Trade } from '@/lib/types'
import { currency, signedCurrency, timeOnly } from '@/lib/format'
import { OutcomeBadge } from './outcome-badge'

export function DayModal({
  date,
  trades,
  onClose,
}: {
  date: string
  trades: Trade[]
  onClose: () => void
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const net = trades.reduce((s, t) => s + t.net, 0)
  const volume = trades.reduce((s, t) => s + t.amount, 0)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Trades on ${date}`}
    >
      <div
        className="flex max-h-[85dvh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-border bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h3 className="text-sm font-semibold">{date}</h3>
            <p className="text-xs text-muted-foreground">
              {trades.length} trades · Volume {currency(volume)}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`font-mono text-sm font-semibold ${
                net >= 0 ? 'text-primary' : 'text-destructive'
              }`}
            >
              {signedCurrency(net)}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"
              aria-label="Close"
            >
              <X className="size-4" />
            </button>
          </div>
        </header>

        <div className="overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-card">
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="px-5 py-2.5 font-medium">Time</th>
                <th className="px-3 py-2.5 font-medium">Asset</th>
                <th className="px-3 py-2.5 font-medium">Dir</th>
                <th className="px-3 py-2.5 text-right font-medium">Risk</th>
                <th className="px-3 py-2.5 text-right font-medium">Net</th>
                <th className="px-5 py-2.5 text-right font-medium">Result</th>
              </tr>
            </thead>
            <tbody>
              {trades.map((t) => (
                <tr key={t.id} className="border-b border-border/60 last:border-0">
                  <td className="px-5 py-2.5 font-mono text-xs text-muted-foreground">
                    {timeOnly(t.openTime)}
                  </td>
                  <td className="px-3 py-2.5 font-medium">{t.asset}</td>
                  <td className="px-3 py-2.5 text-xs text-muted-foreground">{t.direction}</td>
                  <td className="px-3 py-2.5 text-right font-mono">{currency(t.amount)}</td>
                  <td
                    className={`px-3 py-2.5 text-right font-mono ${
                      t.net > 0 ? 'text-primary' : t.net < 0 ? 'text-destructive' : 'text-muted-foreground'
                    }`}
                  >
                    {signedCurrency(t.net)}
                  </td>
                  <td className="px-5 py-2.5 text-right">
                    <OutcomeBadge outcome={t.outcome} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
