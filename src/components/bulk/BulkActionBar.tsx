import { useState } from 'react'
import { Trash2, ArrowRight, X } from 'lucide-react'
import { getCommonValidTransitions } from '@/lib/status'
import { useBulkDelete, useBulkStatusChange } from '@/hooks/useLeads'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { BulkResultModal } from './BulkResultModal'
import type { Lead, LeadStatus, BulkActionResult } from '@/types'

interface Props {
  selected: string[]
  leads: Lead[]
  onClear: () => void
}

export function BulkActionBar({ selected, leads, onClear }: Props) {
  const bulkDelete = useBulkDelete()
  const bulkStatus = useBulkStatusChange()
  const [result, setResult] = useState<{ data: BulkActionResult; label: string } | null>(null)

  const selectedLeads = leads.filter((l) => selected.includes(l.id))
  const statuses = selectedLeads.map((l) => l.status)
  const commonTransitions = getCommonValidTransitions(statuses)
  const hasTerminal = selectedLeads.some((l) => l.status === 'CONVERTED' || l.status === 'LOST')
  const mixedStatuses = new Set(statuses).size > 1 && commonTransitions.length === 0 && !hasTerminal

  const handleDelete = async () => {
    const data = await bulkDelete.mutateAsync(selected)
    onClear()
    if (data.failed > 0) setResult({ data, label: 'Delete' })
  }

  const handleStatus = async (status: LeadStatus) => {
    const data = await bulkStatus.mutateAsync({ ids: selected, status })
    onClear()
    if (data.failed > 0) setResult({ data, label: 'Status Change' })
  }

  if (selected.length === 0) return null

  return (
    <>
      <div
        className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40 flex items-center gap-4 px-6 py-3.5 rounded-2xl animate-slide-up glass-strong"
        style={{ boxShadow: 'var(--shadow-md), 0 0 48px rgba(139, 124, 247, 0.2)' }}
      >
        <span
          className="text-sm font-display font-bold tabular-nums px-2.5 py-1 rounded-lg"
          style={{ background: 'var(--accent-dim)', color: 'var(--accent)' }}
        >
          {selected.length} selected
        </span>

        <div className="w-px h-6" style={{ background: 'var(--border)' }} />

        {commonTransitions.length > 0 && (
          <div className="flex items-center gap-2">
            <ArrowRight size={14} style={{ color: 'var(--muted)' }} />
            {commonTransitions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handleStatus(s as LeadStatus)}
                disabled={bulkStatus.isPending}
                className="disabled:opacity-50 transition-transform hover:scale-105"
              >
                <StatusBadge status={s as LeadStatus} size="sm" />
              </button>
            ))}
          </div>
        )}

        {commonTransitions.length === 0 && hasTerminal && (
          <span className="text-xs max-w-[200px]" style={{ color: 'var(--muted)' }}>
            Terminal leads in selection
          </span>
        )}

        {mixedStatuses && (
          <span className="text-xs max-w-[200px]" style={{ color: 'var(--muted)' }}>
            No common transition
          </span>
        )}

        <div className="w-px h-6" style={{ background: 'var(--border)' }} />

        <button
          type="button"
          onClick={handleDelete}
          disabled={bulkDelete.isPending}
          className="btn btn-danger text-xs"
        >
          <Trash2 size={14} />
          Delete
        </button>

        <button type="button" onClick={onClear} className="btn-ghost" aria-label="Clear selection">
          <X size={16} />
        </button>
      </div>

      <BulkResultModal
        result={result?.data ?? null}
        actionLabel={result?.label ?? ''}
        onClose={() => setResult(null)}
      />
    </>
  )
}
