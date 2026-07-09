'use client'

import {
  LayoutDashboard,
  CalendarDays,
  ArrowLeftRight,
  NotebookPen,
  History,
  TrendingUp,
} from 'lucide-react'
import { cn } from '@/lib/utils'

export type TabId = 'dashboard' | 'calendar' | 'ledger' | 'journal' | 'history'

const NAV: { id: TabId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'calendar', label: 'Trading Calendar', icon: CalendarDays },
  { id: 'ledger', label: 'Ledger', icon: ArrowLeftRight },
  { id: 'journal', label: 'Daily Goals & Notes', icon: NotebookPen },
  { id: 'history', label: 'Trade History', icon: History },
]

export function Sidebar({
  active,
  onChange,
}: {
  active: TabId
  onChange: (t: TabId) => void
}) {
  return (
    <aside className="flex shrink-0 flex-col gap-2 border-b border-sidebar-border bg-sidebar px-3 py-4 md:h-dvh md:w-64 md:border-r md:border-b-0 md:py-6">
      <div className="mb-4 flex items-center gap-3 px-2">
        <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <TrendingUp className="size-5" />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-semibold tracking-tight">Trading Journal</p>
          <p className="text-xs text-muted-foreground">Binary Options</p>
        </div>
      </div>

      <nav className="flex flex-row gap-1 overflow-x-auto md:flex-col">
        {NAV.map(({ id, label, icon: Icon }) => {
          const isActive = active === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground',
              )}
            >
              <Icon className={cn('size-4 shrink-0', isActive && 'text-primary')} />
              {label}
            </button>
          )
        })}
      </nav>

      <div className="mt-auto hidden px-2 md:block">
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          Data is stored locally in your browser.
        </p>
      </div>
    </aside>
  )
}
