import { useState, useRef, useEffect } from 'react'
import { ChevronDown, Lock, ArrowRight } from 'lucide-react'
import { getValidTransitions, isTerminal, STATUS_META } from '@/lib/status'
import { useTransitionStatus } from '@/hooks/useLeads'
import type { Lead, LeadStatus } from '@/types'

interface Props {
  lead: Lead
}

export function StatusTransition({ lead }: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const transition = useTransitionStatus()
  const validNext = getValidTransitions(lead.status)
  const terminal = isTerminal(lead.status)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  if (terminal) {
    return (
      <div
        className="inline-flex items-center gap-1.5 text-xs font-semibold mt-0.5"
        style={{ color: 'var(--muted)' }}
      >
        <Lock size={12} className="stroke-[2.5]" />
        Closed
      </div>
    )
  }

  return (
    <div className="relative mt-0.5" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full transition-all"
        style={{
          border: '1px solid rgba(167, 139, 250, 0.3)',
          color: 'var(--accent)',
          background: open ? 'var(--accent-dim)' : 'rgba(167, 139, 250, 0.05)',
          borderColor: open ? 'var(--accent)' : undefined,
        }}
      >
        <ArrowRight size={11} className="stroke-[2.5]" />
        Move
        <ChevronDown size={11} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-1.5 z-20 rounded-xl overflow-hidden min-w-[160px] py-1"
          style={{
            background: 'var(--surface-solid)',
            border: '1px solid var(--border-bright)',
            boxShadow: 'var(--shadow-md)',
          }}
        >
          {validNext.map((status) => {
            const meta = STATUS_META[status as LeadStatus]
            return (
              <button
                key={status}
                type="button"
                onClick={() => {
                  transition.mutate({ id: lead.id, status: status as LeadStatus })
                  setOpen(false)
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-left transition-colors hover:bg-[var(--surface-hover)]"
                style={{ color: meta.color }}
              >
                <span className="w-2 h-2 rounded-full" style={{ background: meta.dot }} />
                {meta.label}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
