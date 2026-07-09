'use client'

import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { EquityPoint } from '@/lib/types'
import { currency, signedCurrency } from '@/lib/format'

interface ChartRow {
  index: number
  balance: number
  label: string
  kind: EquityPoint['kind']
  delta: number
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: any[] }) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload as ChartRow
  const kindLabel =
    row.kind === 'trade' ? 'Trade' : row.kind === 'deposit' ? 'Deposit' : 'Withdrawal'
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-lg">
      <p className="font-mono text-muted-foreground">{row.label}</p>
      <p className="mt-1 font-mono text-sm font-semibold text-foreground">
        {currency(row.balance)}
      </p>
      <p className="mt-0.5 text-muted-foreground">
        {kindLabel}:{' '}
        <span className={row.delta >= 0 ? 'text-primary' : 'text-destructive'}>
          {signedCurrency(row.delta)}
        </span>
      </p>
    </div>
  )
}

export function EquityChart({ data }: { data: EquityPoint[] }) {
  const rows: ChartRow[] = data.map((p, i) => ({
    index: i,
    balance: p.balance,
    label: p.label,
    kind: p.kind,
    delta: p.delta,
  }))

  const ledgerPoints = rows.filter((r) => r.kind !== 'trade')

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={rows} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="equityFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
          <XAxis
            dataKey="index"
            tick={false}
            axisLine={{ stroke: 'var(--color-border)' }}
            tickLine={false}
            height={8}
          />
          <YAxis
            width={56}
            tick={{ fill: 'var(--color-muted-foreground)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => currency(Number(v), 0)}
            domain={['auto', 'auto']}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="balance"
            stroke="var(--color-primary)"
            strokeWidth={2}
            fill="url(#equityFill)"
            dot={false}
            activeDot={{ r: 4, fill: 'var(--color-primary)' }}
            isAnimationActive={false}
          />
          {ledgerPoints.map((p) => (
            <ReferenceDot
              key={`${p.index}-${p.kind}`}
              x={p.index}
              y={p.balance}
              r={4}
              fill={p.kind === 'deposit' ? 'var(--color-chart-4)' : 'var(--color-tie)'}
              stroke="var(--color-background)"
              strokeWidth={1.5}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
