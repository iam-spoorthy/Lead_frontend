import { useState, useMemo, useCallback } from 'react'
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core'
import { useDroppable, useDraggable } from '@dnd-kit/core'
import { toast } from 'sonner'
import { Lock, GripVertical } from 'lucide-react'
import { STATUSES, STATUS_META, isTerminal, isValidTransition } from '@/lib/status'
import { useTransitionStatus } from '@/hooks/useLeads'
import { Avatar } from '@/components/ui/Avatar'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatDistanceToNow } from 'date-fns'
import { useNavigate, useLocation } from 'react-router-dom'
import type { Lead, LeadStatus } from '@/types'
import type { FilterState } from '@/lib/urlFilters'

interface Props {
  leads: Lead[]
  filters: FilterState
}

function DraggableCard({ lead }: { lead: Lead }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: lead.id,
    disabled: isTerminal(lead.status),
  })
  const meta = STATUS_META[lead.status]
  if (!meta) return null
  const locked = isTerminal(lead.status)

  const handleClick = () => {
    navigate(`/leads/${lead.id}${location.search}`)
  }

  return (
    <div
      ref={setNodeRef}
      {...(!locked ? { ...attributes, ...listeners } : {})}
      onClick={handleClick}
      className={`kanban-card cursor-pointer ${locked ? '' : 'active:cursor-grabbing'}`}
      style={{
        opacity: isDragging ? 0.35 : 1,
        touchAction: 'none',
        '--card-accent': meta.color,
      } as React.CSSProperties}
    >
      <div className="flex items-start gap-2">
        {!locked && <GripVertical size={14} className="kanban-grip" />}
        <Avatar name={lead.name} size="sm" />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-1">
            <p className="font-display font-bold text-sm leading-tight truncate">{lead.name}</p>
            {locked && <Lock size={12} className="shrink-0 opacity-50" />}
          </div>
          <p className="font-mono text-[11px] truncate mt-0.5 opacity-60">{lead.email}</p>
        </div>
      </div>
      {lead.source && (
        <span className="kanban-tag capitalize">{lead.source.replace('-', ' ')}</span>
      )}
      <p className="text-[10px] opacity-50">{formatDistanceToNow(new Date(lead.updated_at), { addSuffix: true })}</p>
    </div>
  )
}

function KanbanColumn({
  status,
  leads,
  isOver,
  canDrop,
}: {
  status: LeadStatus
  leads: Lead[]
  isOver: boolean
  canDrop: boolean
}) {
  const { setNodeRef } = useDroppable({ id: status })
  const meta = STATUS_META[status]

  return (
    <div
      className="kanban-column flex flex-col gap-4 flex-shrink-0"
      style={{ '--col-color': meta.color } as React.CSSProperties}
    >
      <div className="kanban-column-header">
        <span className="kanban-column-dot" style={{ background: meta.dot, boxShadow: `0 0 12px ${meta.dot}` }} />
        <span className="font-display font-bold text-sm uppercase tracking-wider" style={{ color: meta.color }}>
          {meta.label}
        </span>
        <span className="kanban-column-count">{leads.length}</span>
      </div>

      <div
        ref={setNodeRef}
        className={`kanban-drop-zone ${isOver && canDrop ? 'kanban-drop-valid' : ''} ${isOver && !canDrop ? 'kanban-drop-invalid' : ''}`}
      >
        {leads.map((lead) => (
          <DraggableCard key={lead.id} lead={lead} />
        ))}
        {leads.length === 0 && (
          <p className="text-xs text-center py-10 opacity-40">Drop here</p>
        )}
      </div>
    </div>
  )
}

export function KanbanBoard({ leads, filters }: Props) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const [overId, setOverId] = useState<string | null>(null)
  const transition = useTransitionStatus()

  const mouseSensor = useSensor(MouseSensor, {
    activationConstraint: {
      distance: 5,
    },
  })
  const touchSensor = useSensor(TouchSensor, {
    activationConstraint: {
      delay: 250,
      tolerance: 5,
    },
  })
  const sensors = useSensors(mouseSensor, touchSensor)

  const filtered = useMemo(() => {
    let result = [...leads]
    if (filters.search) {
      const q = filters.search.toLowerCase()
      result = result.filter(
        (l) => l.name.toLowerCase().includes(q) || l.email.toLowerCase().includes(q)
      )
    }
    if (filters.statuses.length > 0) {
      result = result.filter((l) => filters.statuses.includes(l.status))
    }
    return result
  }, [leads, filters])

  const byStatus = useMemo(() => {
    const map: Record<LeadStatus, Lead[]> = {
      NEW: [], CONTACTED: [], QUALIFIED: [], CONVERTED: [], LOST: [],
    }
    filtered.forEach((l) => map[l.status].push(l))
    return map
  }, [filtered])

  const activeLead = activeId ? leads.find((l) => l.id === activeId) : null

  const getStatusFromId = useCallback(
    (id: string): LeadStatus | null => {
      if (STATUSES.includes(id as LeadStatus)) {
        return id as LeadStatus
      }
      const lead = leads.find((l) => l.id === id)
      return lead ? lead.status : null
    },
    [leads]
  )

  const canDropOnStatus = (targetStatus: string) => {
    if (!activeLead) return false
    return isValidTransition(activeLead.status, targetStatus as LeadStatus)
  }

  const handleDragEnd = (e: DragEndEvent) => {
    const { over } = e
    setActiveId(null)
    setOverId(null)
    if (!over || !activeLead) return

    const targetStatus = getStatusFromId(String(over.id))
    if (!targetStatus) return
    if (targetStatus === activeLead.status) return

    if (!isValidTransition(activeLead.status, targetStatus)) {
      toast.error(`Can't move ${activeLead.status} → ${targetStatus}`)
      return
    }
    transition.mutate({ id: activeLead.id, status: targetStatus })
  }

  if (filtered.length === 0 && (filters.search || filters.statuses.length)) {
    return <EmptyState title="Board is empty" description="Try different filters" />
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={(e) => setActiveId(String(e.active.id))}
      onDragOver={(e) => {
        const targetStatus = e.over ? getStatusFromId(String(e.over.id)) : null
        setOverId(targetStatus)
      }}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-5 overflow-x-auto pb-6 px-1 kanban-board-scroll">
        {STATUSES.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            leads={byStatus[status]}
            isOver={overId === status}
            canDrop={canDropOnStatus(status)}
          />
        ))}
      </div>

      <DragOverlay>
        {activeLead && (
          <div className="kanban-card kanban-card-dragging">
            <div className="flex items-center gap-3">
              <Avatar name={activeLead.name} size="md" />
              <div>
                <p className="font-display font-bold">{activeLead.name}</p>
                <p className="font-mono text-xs opacity-60">{activeLead.email}</p>
              </div>
            </div>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}
