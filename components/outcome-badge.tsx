import type { TradeOutcome } from '@/lib/types'
import { cn } from '@/lib/utils'

export function OutcomeBadge({ outcome }: { outcome: TradeOutcome }) {
  const styles: Record<TradeOutcome, string> = {
    WIN: 'bg-primary/15 text-primary',
    LOSS: 'bg-destructive/15 text-destructive',
    TIE: 'bg-tie/15 text-tie',
  }
  const label: Record<TradeOutcome, string> = {
    WIN: 'Win',
    LOSS: 'Loss',
    TIE: 'Tie',
  }
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold',
        styles[outcome],
      )}
    >
      {label[outcome]}
    </span>
  )
}
