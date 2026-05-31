import { STATUS_META } from '@/lib/status'
import type { LeadStatus } from '@/types'
import { cn } from '@/lib/utils'

interface Props {
  status: LeadStatus
  size?: 'sm' | 'md'
}

export function StatusBadge({ status, size = 'md' }: Props) {
  const meta = STATUS_META[status]
  if (!meta) return null
  return (
    <span
      className={cn(
        'status-badge inline-flex items-center gap-1.5 rounded-full font-display font-bold uppercase',
        size === 'sm' ? 'px-2 py-0.5 text-[9px] tracking-wider' : 'px-2.5 py-1 text-[10px] tracking-widest'
      )}
      style={{
        color: meta.color,
        background: `linear-gradient(135deg, ${meta.bg} 0%, transparent 120%)`,
        border: `1px solid ${meta.color}50`,
        boxShadow: `0 0 16px ${meta.color}25, inset 0 1px 0 rgba(255,255,255,0.08)`,
      }}
    >
      <span
        className="rounded-full shrink-0 animate-pulse"
        style={{
          width: size === 'sm' ? 5 : 6,
          height: size === 'sm' ? 5 : 6,
          background: meta.dot,
          boxShadow: `0 0 8px ${meta.dot}`,
        }}
      />
      {meta.label}
    </span>
  )
}
