'use client'

import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = 'neutral',
  sub,
}: {
  label: string
  value: string
  icon: LucideIcon
  tone?: 'neutral' | 'profit' | 'loss' | 'accent'
  sub?: string
}) {
  const toneClasses = {
    neutral: 'text-foreground',
    profit: 'text-primary',
    loss: 'text-destructive',
    accent: 'text-foreground',
  }[tone]

  const iconWrap = {
    neutral: 'bg-secondary text-muted-foreground',
    profit: 'bg-primary/15 text-primary',
    loss: 'bg-destructive/15 text-destructive',
    accent: 'bg-secondary text-foreground',
  }[tone]

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-muted-foreground">{label}</p>
          <p className={cn('mt-2 font-mono text-2xl font-semibold tracking-tight', toneClasses)}>
            {value}
          </p>
          {sub ? <p className="mt-1 text-xs text-muted-foreground">{sub}</p> : null}
        </div>
        <div className={cn('flex size-9 shrink-0 items-center justify-center rounded-lg', iconWrap)}>
          <Icon className="size-4" />
        </div>
      </div>
    </div>
  )
}
