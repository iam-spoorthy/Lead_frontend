import { AlertTriangle } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { useDeleteLead } from '@/hooks/useLeads'
import type { Lead } from '@/types'

interface Props {
  lead: Lead | null
  onClose: () => void
}

export function DeleteConfirm({ lead, onClose }: Props) {
  const del = useDeleteLead()

  if (!lead) return null

  const handleDelete = async () => {
    await del.mutateAsync(lead.id)
    onClose()
  }

  return (
    <Modal open onClose={onClose} title="Delete lead?" size="sm">
      <div className="flex flex-col gap-5">
        <div
          className="flex gap-3 p-4 rounded-xl"
          style={{ background: 'rgba(248, 113, 113, 0.08)', border: '1px solid rgba(248, 113, 113, 0.2)' }}
        >
          <AlertTriangle size={20} style={{ color: 'var(--red)', flexShrink: 0 }} />
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            <strong style={{ color: 'var(--text)' }}>{lead.name}</strong> will be permanently removed. This cannot be undone.
          </p>
        </div>
        <div className="flex gap-3">
          <button type="button" onClick={onClose} className="btn btn-secondary flex-1">
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={del.isPending}
            className="btn btn-danger flex-1 font-display"
          >
            {del.isPending ? 'Deleting...' : 'Delete lead'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
