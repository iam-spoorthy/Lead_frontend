import { Modal } from '@/components/ui/Modal'
import { CheckCircle2, XCircle } from 'lucide-react'
import type { BulkActionResult } from '@/types'

interface Props {
  result: BulkActionResult | null
  actionLabel: string
  onClose: () => void
}

export function BulkResultModal({ result, actionLabel, onClose }: Props) {
  if (!result) return null

  const failures = result.results.filter((r) => !r.success)

  return (
    <Modal open title={`Bulk ${actionLabel}`} subtitle="Operation summary" onClose={onClose} size="md">
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-2 gap-3">
          <div
            className="rounded-xl p-5 text-center"
            style={{ background: 'rgba(52, 211, 153, 0.1)', border: '1px solid rgba(52, 211, 153, 0.25)' }}
          >
            <p className="font-display text-3xl font-bold" style={{ color: 'var(--green)' }}>
              {result.successful}
            </p>
            <p className="text-xs mt-1 font-display font-semibold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
              Succeeded
            </p>
          </div>
          <div
            className="rounded-xl p-5 text-center"
            style={{ background: 'rgba(248, 113, 113, 0.1)', border: '1px solid rgba(248, 113, 113, 0.25)' }}
          >
            <p className="font-display text-3xl font-bold" style={{ color: 'var(--red)' }}>
              {result.failed}
            </p>
            <p className="text-xs mt-1 font-display font-semibold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
              Failed
            </p>
          </div>
        </div>

        {failures.length > 0 && (
          <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
            <p className="text-xs font-display font-semibold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
              Failed items
            </p>
            {failures.map((r) => (
              <div
                key={r.id}
                className="flex items-start gap-2.5 text-sm p-3 rounded-lg"
                style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}
              >
                <XCircle size={16} style={{ color: 'var(--red)', flexShrink: 0 }} />
                <div>
                  <span className="font-mono text-xs" style={{ color: 'var(--text)' }}>#{r.id}</span>
                  {r.error && <p className="mt-0.5 text-xs" style={{ color: 'var(--muted)' }}>{r.error}</p>}
                </div>
              </div>
            ))}
          </div>
        )}

        {result.failed === 0 && (
          <div className="flex items-center gap-2 justify-center py-3 rounded-xl" style={{ background: 'rgba(52, 211, 153, 0.08)' }}>
            <CheckCircle2 size={18} style={{ color: 'var(--green)' }} />
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              All {result.total} leads processed successfully
            </span>
          </div>
        )}

        <button type="button" onClick={onClose} className="btn btn-primary w-full">
          Done
        </button>
      </div>
    </Modal>
  )
}
