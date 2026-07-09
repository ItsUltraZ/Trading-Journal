'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Check } from 'lucide-react'
import { useStore } from '@/lib/store'
import { monthLabel } from '@/lib/format'
import { cn } from '@/lib/utils'

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

function todayKey(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function Journal() {
  const { journal, setJournal } = useStore()
  const [selected, setSelected] = useState(todayKey())
  const [draft, setDraft] = useState('')
  const [saved, setSaved] = useState(false)
  const [view, setView] = useState(() => {
    const t = todayKey()
    return { year: Number(t.slice(0, 4)), month: Number(t.slice(5, 7)) - 1 }
  })
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Load draft when the selected date changes.
  useEffect(() => {
    setDraft(journal[selected]?.content ?? '')
    setSaved(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected])

  // Autosave with debounce.
  useEffect(() => {
    if (timer.current) clearTimeout(timer.current)
    const current = journal[selected]?.content ?? ''
    if (draft === current) return
    timer.current = setTimeout(() => {
      setJournal(selected, draft)
      setSaved(true)
      setTimeout(() => setSaved(false), 1500)
    }, 600)
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft])

  const firstDay = new Date(view.year, view.month, 1).getDay()
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate()
  const cells: (string | null)[] = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(
      `${view.year}-${String(view.month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
    )
  }

  function shift(delta: number) {
    setView((v) => {
      const m = v.month + delta
      return { year: v.year + Math.floor(m / 12), month: ((m % 12) + 12) % 12 }
    })
  }

  const entryCount = useMemo(
    () => Object.values(journal).filter((e) => e.content.trim()).length,
    [journal],
  )

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Daily Goals & Notes</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {entryCount} {entryCount === 1 ? 'entry' : 'entries'} · autosaves as you type
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4 lg:col-span-1">
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => shift(-1)}
              className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"
              aria-label="Previous month"
            >
              <ChevronLeft className="size-4" />
            </button>
            <span className="text-sm font-medium">{monthLabel(view.year, view.month)}</span>
            <button
              type="button"
              onClick={() => shift(1)}
              className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"
              aria-label="Next month"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {WEEKDAYS.map((d, i) => (
              <div key={i} className="py-1 text-center text-[11px] font-medium text-muted-foreground">
                {d}
              </div>
            ))}
            {cells.map((key, i) => {
              if (!key) return <div key={`e-${i}`} />
              const hasEntry = !!journal[key]?.content.trim()
              const isSelected = key === selected
              const isToday = key === todayKey()
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelected(key)}
                  className={cn(
                    'relative flex aspect-square items-center justify-center rounded-md text-xs font-medium transition-colors',
                    isSelected
                      ? 'bg-primary text-primary-foreground'
                      : 'text-foreground hover:bg-secondary',
                    isToday && !isSelected && 'ring-1 ring-inset ring-primary/50',
                  )}
                >
                  {Number(key.slice(8, 10))}
                  {hasEntry && !isSelected ? (
                    <span className="absolute bottom-1 size-1 rounded-full bg-primary" />
                  ) : null}
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-col rounded-xl border border-border bg-card p-5 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold">{selected}</h2>
              <p className="text-xs text-muted-foreground">Rules, targets & psychology</p>
            </div>
            <span
              className={cn(
                'flex items-center gap-1.5 text-xs font-medium transition-opacity',
                saved ? 'text-primary opacity-100' : 'opacity-0',
              )}
            >
              <Check className="size-3.5" /> Saved
            </span>
          </div>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={'Target: $10\nStop Loss: $6\nMax trades: 5\nNotes on mindset...'}
            className="min-h-72 flex-1 resize-none rounded-lg border border-input bg-background p-4 font-mono text-sm leading-relaxed outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>
    </div>
  )
}
