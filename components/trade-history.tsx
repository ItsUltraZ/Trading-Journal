'use client'

import { useMemo, useRef, useState } from 'react'
import { UploadCloud, FileText, ChevronLeft, ChevronRight, Trash2, RotateCcw } from 'lucide-react'
import { useStore } from '@/lib/store'
import { parseTradesCsv } from '@/lib/csv-parser'
import type { Trade, TradeOutcome } from '@/lib/types'
import { currency, signedCurrency } from '@/lib/format'
import { cn } from '@/lib/utils'
import { OutcomeBadge } from './outcome-badge'

const PAGE_SIZE = 12
type Filter = 'ALL' | TradeOutcome

export function TradeHistory() {
  const { trades, addTrades, clearTrades, resetAll } = useStore()
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [status, setStatus] = useState<string | null>(null)
  const [filter, setFilter] = useState<Filter>('ALL')
  const [page, setPage] = useState(0)

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return
    const file = files[0]
    setStatus('Parsing...')
    try {
      const parsed = await parseTradesCsv(file)
      addTrades(parsed)
      setStatus(`Imported ${parsed.length} trades from ${file.name}`)
      setPage(0)
    } catch {
      setStatus('Failed to parse file. Check the CSV format.')
    }
  }

  const filtered = useMemo(() => {
    const sorted = trades
      .slice()
      .sort((a, b) => b.openTime.localeCompare(a.openTime))
    if (filter === 'ALL') return sorted
    return sorted.filter((t) => t.outcome === filter)
  }, [trades, filter])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount - 1)
  const rows = filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE)

  const filters: Filter[] = ['ALL', 'WIN', 'LOSS', 'TIE']

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Trade History</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Upload your broker CSV to import trades
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              clearTrades()
              setStatus('Cleared all trades')
            }}
            className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <Trash2 className="size-4" /> Clear
          </button>
          <button
            type="button"
            onClick={() => {
              resetAll()
              setStatus('Reset to sample data — reload to reseed')
            }}
            className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <RotateCcw className="size-4" /> Reset
          </button>
        </div>
      </header>

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          handleFiles(e.dataTransfer.files)
        }}
        onClick={() => inputRef.current?.click()}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8 text-center transition-colors',
          dragging
            ? 'border-primary bg-primary/10'
            : 'border-border bg-card hover:border-primary/50 hover:bg-secondary/40',
        )}
      >
        <div className="flex size-12 items-center justify-center rounded-full bg-primary/15 text-primary">
          <UploadCloud className="size-6" />
        </div>
        <div>
          <p className="text-sm font-medium">Drop CSV here or click to browse</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Expects columns: Info, Profit, ID, Open time, Type, Amount, Income
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {status ? (
        <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm text-muted-foreground">
          <FileText className="size-4 text-primary" />
          {status}
        </div>
      ) : null}

      <div className="flex items-center gap-2">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => {
              setFilter(f)
              setPage(0)
            }}
            className={cn(
              'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
              filter === f
                ? 'bg-primary text-primary-foreground'
                : 'border border-border text-muted-foreground hover:bg-secondary',
            )}
          >
            {f === 'ALL' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
          </button>
        ))}
        <span className="ml-auto text-xs text-muted-foreground">
          {filtered.length} trades
        </span>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="px-4 py-3 font-medium">Asset</th>
                <th className="px-3 py-3 font-medium">Execution Time</th>
                <th className="px-3 py-3 font-medium">Dir</th>
                <th className="px-3 py-3 font-medium">Payout</th>
                <th className="px-3 py-3 text-right font-medium">Risk</th>
                <th className="px-3 py-3 text-right font-medium">Return</th>
                <th className="px-3 py-3 text-right font-medium">Net</th>
                <th className="px-4 py-3 text-right font-medium">Result</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-sm text-muted-foreground">
                    No trades to display.
                  </td>
                </tr>
              ) : (
                rows.map((t: Trade) => (
                  <tr key={t.id} className="border-b border-border/60 last:border-0 hover:bg-secondary/30">
                    <td className="px-4 py-3 font-medium">{t.asset}</td>
                    <td className="px-3 py-3 font-mono text-xs text-muted-foreground">
                      {t.openTime}
                    </td>
                    <td className="px-3 py-3 text-xs text-muted-foreground">{t.direction}</td>
                    <td className="px-3 py-3 text-xs text-muted-foreground">{t.payout}</td>
                    <td className="px-3 py-3 text-right font-mono">{currency(t.amount)}</td>
                    <td className="px-3 py-3 text-right font-mono text-muted-foreground">
                      {currency(t.income)}
                    </td>
                    <td
                      className={cn(
                        'px-3 py-3 text-right font-mono font-medium',
                        t.net > 0 ? 'text-primary' : t.net < 0 ? 'text-destructive' : 'text-muted-foreground',
                      )}
                    >
                      {signedCurrency(t.net)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <OutcomeBadge outcome={t.outcome} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {pageCount > 1 ? (
          <div className="flex items-center justify-between border-t border-border px-4 py-3">
            <span className="text-xs text-muted-foreground">
              Page {safePage + 1} of {pageCount}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="flex size-8 items-center justify-center rounded-md border border-border text-muted-foreground disabled:opacity-40 enabled:hover:bg-secondary enabled:hover:text-foreground"
                aria-label="Previous page"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                type="button"
                disabled={safePage >= pageCount - 1}
                onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
                className="flex size-8 items-center justify-center rounded-md border border-border text-muted-foreground disabled:opacity-40 enabled:hover:bg-secondary enabled:hover:text-foreground"
                aria-label="Next page"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
