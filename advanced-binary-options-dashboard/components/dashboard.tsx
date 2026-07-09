'use client'

import { useMemo, useState } from 'react'
import {
  Wallet,
  TrendingUp,
  Activity,
  ArrowDownToLine,
  ArrowUpFromLine,
  Target,
  Trophy,
  XCircle,
  Pencil,
  Check,
} from 'lucide-react'
import { useStore, dateKey } from '@/lib/store'
import { currency, signedCurrency, percent } from '@/lib/format'
import { StatCard } from './stat-card'
import { EquityChart } from './equity-chart'

export function Dashboard() {
  const { stats, equityCurve, initialSeed, setInitialSeed, trades } = useStore()
  const [editingSeed, setEditingSeed] = useState(false)
  const [seedDraft, setSeedDraft] = useState(String(initialSeed))

  const assetRows = useMemo(() => {
    const map = new Map<string, { net: number; count: number; wins: number }>()
    for (const t of trades) {
      const cur = map.get(t.asset) ?? { net: 0, count: 0, wins: 0 }
      cur.net += t.net
      cur.count += 1
      if (t.outcome === 'WIN') cur.wins += 1
      map.set(t.asset, cur)
    }
    return [...map.entries()]
      .map(([asset, v]) => ({ asset, ...v }))
      .sort((a, b) => b.net - a.net)
      .slice(0, 6)
  }, [trades])

  const lastTradeDay = trades.length
    ? dateKey(
        trades.reduce((latest, t) => (t.openTime > latest ? t.openTime : latest), trades[0].openTime),
      )
    : null

  function commitSeed() {
    const v = Number.parseFloat(seedDraft)
    setInitialSeed(Number.isFinite(v) ? v : 0)
    setEditingSeed(false)
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-balance">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {stats.tradeCount} trades tracked{lastTradeDay ? ` · last activity ${lastTradeDay}` : ''}
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2">
          <span className="text-xs font-medium text-muted-foreground">Initial Seed</span>
          {editingSeed ? (
            <>
              <span className="text-sm text-muted-foreground">$</span>
              <input
                type="number"
                value={seedDraft}
                onChange={(e) => setSeedDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing) commitSeed()
                }}
                className="w-20 rounded-md border border-input bg-background px-2 py-1 font-mono text-sm outline-none focus:ring-2 focus:ring-ring"
                autoFocus
              />
              <button
                type="button"
                onClick={commitSeed}
                className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground"
                aria-label="Save seed"
              >
                <Check className="size-4" />
              </button>
            </>
          ) : (
            <>
              <span className="font-mono text-sm font-semibold">{currency(initialSeed)}</span>
              <button
                type="button"
                onClick={() => {
                  setSeedDraft(String(initialSeed))
                  setEditingSeed(true)
                }}
                className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"
                aria-label="Edit seed"
              >
                <Pencil className="size-3.5" />
              </button>
            </>
          )}
        </div>
      </header>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Current Balance"
          value={currency(stats.currentBalance)}
          icon={Wallet}
          tone="accent"
          sub={`Seed ${currency(initialSeed)}`}
        />
        <StatCard
          label="Net Profit / Loss"
          value={signedCurrency(stats.netProfit)}
          icon={TrendingUp}
          tone={stats.netProfit >= 0 ? 'profit' : 'loss'}
        />
        <StatCard
          label="Total Turnover"
          value={currency(stats.turnover)}
          icon={Activity}
          sub="Volume traded"
        />
        <StatCard
          label="Win Rate"
          value={percent(stats.winRate)}
          icon={Target}
          tone={stats.winRate >= 50 ? 'profit' : 'loss'}
          sub={`${stats.winCount}W / ${stats.lossCount}L`}
        />
        <StatCard
          label="Total Deposits"
          value={currency(stats.totalDeposits)}
          icon={ArrowDownToLine}
        />
        <StatCard
          label="Total Withdrawals"
          value={currency(stats.totalWithdrawals)}
          icon={ArrowUpFromLine}
        />
        <StatCard
          label="Win Count"
          value={String(stats.winCount)}
          icon={Trophy}
          tone="profit"
        />
        <StatCard
          label="Loss Count"
          value={String(stats.lossCount)}
          icon={XCircle}
          tone="loss"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <section className="rounded-xl border border-border bg-card p-5 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold">Account Equity Curve</h2>
              <p className="text-xs text-muted-foreground">
                Trades and ledger events combined chronologically
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-primary" /> Balance
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-chart-4" /> Deposit
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-tie" /> Withdrawal
              </span>
            </div>
          </div>
          <EquityChart data={equityCurve} />
        </section>

        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold">Top Assets by Net</h2>
          <p className="text-xs text-muted-foreground">Performance breakdown</p>
          <ul className="mt-4 space-y-3">
            {assetRows.length === 0 ? (
              <li className="text-sm text-muted-foreground">No trades yet.</li>
            ) : (
              assetRows.map((row) => (
                <li key={row.asset} className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{row.asset}</p>
                    <p className="text-xs text-muted-foreground">
                      {row.count} trades · {percent(row.count ? (row.wins / row.count) * 100 : 0, 0)} win
                    </p>
                  </div>
                  <span
                    className={`shrink-0 font-mono text-sm font-semibold ${
                      row.net >= 0 ? 'text-primary' : 'text-destructive'
                    }`}
                  >
                    {signedCurrency(row.net)}
                  </span>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>
    </div>
  )
}
