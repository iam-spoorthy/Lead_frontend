import { format } from 'date-fns'
import { Pencil } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Avatar } from '@/components/ui/Avatar'
import { StatusTransition } from './StatusTransition'
import type { Lead } from '@/types'

interface Props {
  lead: Lead | null
  onClose: () => void
  onEdit: (lead: Lead) => void
}

export function LeadDetailModal({ lead, onClose, onEdit }: Props) {
  if (!lead) return null

  const fields = [
    { label: 'Phone', value: lead.phone ?? '—' },
    { label: 'Source', value: lead.source?.replace('-', ' ') ?? '—' },
    { label: 'Created', value: format(new Date(lead.created_at), 'MMM d, yyyy · h:mm a') },
    { label: 'Updated', value: format(new Date(lead.updated_at), 'MMM d, yyyy · h:mm a') },
  ]

  return (
    <Modal open onClose={onClose} title="" hideHeader size="md">
      <div className="flex flex-col gap-6">
        {/* Header Title */}
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold tracking-tight text-white">
            Lead <span className="text-[#22d3ee]">profile</span>
          </h2>
        </div>

        {/* Profile Card Header */}
        <div className="flex items-center gap-5 mt-2">
          <Avatar
            name={lead.name}
            size="lg"
            style={{
              border: '2px solid #22d3ee',
              boxShadow: '0 0 16px rgba(34, 211, 238, 0.4)',
              color: '#22d3ee',
              background: 'rgba(34, 211, 238, 0.08)',
            }}
          />
          <div className="flex-1 min-w-0">
            <h3 className="font-display text-3xl font-extrabold tracking-tight text-white truncate leading-tight">
              {lead.name}
            </h3>
            <p className="text-sm font-medium mt-0.5 truncate text-[#a8a8c8]">
              {lead.email}
            </p>
            <div className="mt-2.5">
              <StatusBadge status={lead.status} />
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-white/5 my-1" />

        {/* Grid Fields */}
        <div className="grid grid-cols-2 gap-6">
          {fields.map(({ label, value }) => (
            <div
              key={label}
              className="rounded-[20px] p-5 flex flex-col justify-center min-h-[84px]"
              style={{
                background: 'rgba(14, 14, 24, 0.65)',
                border: '1px solid rgba(255, 255, 255, 0.05)',
              }}
            >
              <p className="text-[10px] uppercase tracking-widest font-display font-bold mb-1.5 text-[#5c5c78]">
                {label}
              </p>
              <p className="text-[15px] font-semibold text-white capitalize leading-relaxed">
                {value}
              </p>
            </div>
          ))}
        </div>

        {/* Pipeline Action Pill Banner */}
        <div
          className="flex items-center justify-between gap-4 pl-6 pr-2 py-2 rounded-full mt-2"
          style={{
            background: 'rgba(167, 139, 250, 0.04)',
            border: '1px solid rgba(167, 139, 250, 0.15)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.02)',
          }}
        >
          <div className="flex flex-col">
            <p className="text-[9px] font-display font-bold uppercase tracking-widest text-[#5c5c78] mb-0.5">
              Pipeline action
            </p>
            <StatusTransition lead={lead} />
          </div>
          <button
            type="button"
            onClick={() => onEdit(lead)}
            className="flex items-center gap-2 rounded-full px-6 py-2.5 font-display font-bold text-sm text-white transition-all shadow-lg hover:scale-[1.02]"
            style={{
              background: 'linear-gradient(135deg, #a78bfa 0%, #7c3aed 50%, #6366f1 100%)',
              boxShadow: '0 4px 16px rgba(124, 58, 237, 0.4), 0 0 12px rgba(167, 139, 250, 0.1)',
            }}
          >
            <Pencil size={14} className="stroke-[2.5]" />
            Edit
          </button>
        </div>
      </div>
    </Modal>
  )
}
