'use client'

import { useState } from 'react'
import { StoreProvider } from '@/lib/store'
import { Sidebar, type TabId } from '@/components/sidebar'
import { Dashboard } from '@/components/dashboard'
import { TradingCalendar } from '@/components/trading-calendar'
import { Ledger } from '@/components/ledger'
import { Journal } from '@/components/journal'
import { TradeHistory } from '@/components/trade-history'

export default function Page() {
  const [tab, setTab] = useState<TabId>('dashboard')

  return (
    <StoreProvider>
      <div className="flex min-h-dvh flex-col md:flex-row">
        <Sidebar active={tab} onChange={setTab} />
        <main className="flex-1 overflow-x-hidden px-4 py-6 md:px-8 md:py-8">
          <div className="mx-auto max-w-6xl">
            {tab === 'dashboard' && <Dashboard />}
            {tab === 'calendar' && <TradingCalendar />}
            {tab === 'ledger' && <Ledger />}
            {tab === 'journal' && <Journal />}
            {tab === 'history' && <TradeHistory />}
          </div>
        </main>
      </div>
    </StoreProvider>
  )
}
