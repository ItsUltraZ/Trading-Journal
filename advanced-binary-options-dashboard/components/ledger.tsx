'use client'

import { useState } from 'react'
import { ArrowDownToLine, ArrowUpFromLine, Trash2, Plus } from 'lucide-react'
import { useStore } from '@/lib/store'
import type { LedgerType } from '@/lib/types'
import { currency } from '@/lib/format'
import { cn } from '@/lib/utils'

function nowLocalInput(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function Ledger() {
  const { ledger, addLedger, removeLedger, stats } = useStore()
  const [type, setType] = useState<LedgerType>('Deposit')
  const [amount, setAmount] = useState('')
  const [when, setWhen] = useState(nowLocalInput())
  const [note, setNote] = useState('')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const value = Number.parseFloat(amount)
    if (!Number.isFinite(value) || value <= 0) return
    const date = when.replace('T', ' ') + ':00'
    addLedger({ type, amount: value, date, note: note.trim() || undefined })
    setAmount('')
    setNote('')
    setWhen(nowLocalInput())
  }

  const sorted = ledger.slice().sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Ledger</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manual deposits & withdrawals affecting your balance
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <form
          onSubmit={submit}
          className="space-y-4 rounded-xl border border-border bg-card p-5 lg:col-span-1"
        >
          <div className="grid grid-cols-2 gap-2">
            {(['Deposit', 'Withdrawal'] as LedgerType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={cn(
                  'flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors',
                  type === t
                    ? t === 'Deposit'
                      ? 'border-primary/40 bg-primary/15 text-primary'
                      : 'border-destructive/40 bg-destructive/15 text-destructive'
                    : 'border-border text-muted-foreground hover:bg-secondary',
                )}
              >
                {t === 'Deposit' ? (
                  <ArrowDownToLine className="size-4" />
                ) : (
                  <ArrowUpFromLine className="size-4" />
                )}
                {t}
              </button>
            ))}
          </div>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Amount ($)</span>
            <input
              type="number"
              step="0.01"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              required
              className="w-full rounded-lg border border-input bg-background px-3 py-2 font-mono text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Date & Time</span>
            <input
              type="datetime-local"
              value={when}
              onChange={(e) => setWhen(e.target.value)}
              required
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Note (optional)</span>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Profit withdrawal"
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </label>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Plus className="size-4" />
            Add {type}
          </button>
        </form>

        <div className="lg:col-span-2">
          <div className="mb-4 grid grid-cols-2 gap-4">
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-xs font-medium text-muted-foreground">Total Deposits</p>
              <p className="mt-1 font-mono text-xl font-semibold text-primary">
                {currency(stats.totalDeposits)}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-xs font-medium text-muted-foreground">Total Withdrawals</p>
              <p className="mt-1 font-mono text-xl font-semibold text-destructive">
                {currency(stats.totalWithdrawals)}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-border bg-card">
            {sorted.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-muted-foreground">
                No ledger entries yet.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {sorted.map((entry) => (
                  <li key={entry.id} className="flex items-center gap-3 px-4 py-3">
                    <div
                      className={cn(
                        'flex size-9 shrink-0 items-center justify-center rounded-lg',
                        entry.type === 'Deposit'
                          ? 'bg-primary/15 text-primary'
                          : 'bg-destructive/15 text-destructive',
                      )}
                    >
                      {entry.type === 'Deposit' ? (
                        <ArrowDownToLine className="size-4" />
                      ) : (
                        <ArrowUpFromLine className="size-4" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">
                        {entry.type}
                        {entry.note ? (
                          <span className="text-muted-foreground"> · {entry.note}</span>
                        ) : null}
                      </p>
                      <p className="font-mono text-xs text-muted-foreground">{entry.date}</p>
                    </div>
                    <span
                      className={cn(
                        'shrink-0 font-mono text-sm font-semibold',
                        entry.type === 'Deposit' ? 'text-primary' : 'text-destructive',
                      )}
                    >
                      {entry.type === 'Deposit' ? '+' : '-'}
                      {currency(entry.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeLedger(entry.id)}
                      className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/15 hover:text-destructive"
                      aria-label="Delete entry"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
