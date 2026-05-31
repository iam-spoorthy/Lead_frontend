import { useMemo, useCallback, useRef } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { Edit2, Trash2, Eye, ChevronUp, ChevronDown, UserPlus } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Avatar } from '@/components/ui/Avatar'
import { EmptyState } from '@/components/ui/EmptyState'
import type { Lead } from '@/types'
import type { FilterState } from '@/lib/urlFilters'

const ROW_HEIGHT = 80

interface Props {
  leads: Lead[]
  filters: FilterState
  selected: string[]
  onSelect: (ids: string[]) => void
  onEdit: (lead: Lead) => void
  onDelete: (lead: Lead) => void
  onView: (lead: Lead) => void
  onSortChange: (sortBy: string, order: 'asc' | 'desc') => void
  onCreateClick?: () => void
  onPageChange?: (page: number) => void
  onLimitChange?: (limit: number) => void
}

export function LeadsTable({
  leads,
  filters,
  selected,
  onSelect,
  onEdit,
  onDelete,
  onView,
  onSortChange,
  onCreateClick,
  onPageChange,
  onLimitChange,
}: Props) {
  const parentRef = useRef<HTMLDivElement>(null)
  const sort = { field: filters.sortBy, order: filters.order }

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

    result.sort((a, b) => {
      const av = String((a as unknown as Record<string, unknown>)[sort.field] ?? '')
      const bv = String((b as unknown as Record<string, unknown>)[sort.field] ?? '')
      
      // Support numeric ID sorting
      if (sort.field === 'id') {
        const aNum = Number(a.id)
        const bNum = Number(b.id)
        if (!isNaN(aNum) && !isNaN(bNum)) {
          return sort.order === 'asc' ? aNum - bNum : bNum - aNum
        }
      }
      
      return sort.order === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av)
    })

    return result
  }, [leads, filters, sort])

  // Pagination parameters
  const totalLeads = filtered.length
  const totalPages = Math.ceil(totalLeads / filters.limit)
  
  // Keep page within bounds
  const currentPage = Math.max(1, Math.min(filters.page, totalPages || 1))

  const paginatedLeads = useMemo(() => {
    const startIndex = (currentPage - 1) * filters.limit
    const endIndex = startIndex + filters.limit
    return filtered.slice(startIndex, endIndex)
  }, [filtered, currentPage, filters.limit])

  const virtualizer = useVirtualizer({
    count: paginatedLeads.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 8,
  })

  const toggleAll = useCallback(() => {
    if (selected.length === paginatedLeads.length) onSelect([])
    else onSelect(paginatedLeads.map((l) => l.id))
  }, [selected, paginatedLeads, onSelect])

  const toggleOne = useCallback(
    (id: string) => {
      onSelect(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id])
    },
    [selected, onSelect]
  )

  const toggleSort = (field: string) => {
    const order = sort.field === field ? (sort.order === 'asc' ? 'desc' : 'asc') : 'desc'
    onSortChange(field, order)
  }

  const SortIcon = ({ field }: { field: string }) => {
    if (sort.field !== field) return <ChevronDown size={12} className="opacity-30" />
    return sort.order === 'asc' ? <ChevronUp size={12} style={{ color: 'var(--accent)' }} /> : <ChevronDown size={12} style={{ color: 'var(--accent)' }} />
  }

  const thClass =
    'text-left text-[11px] uppercase tracking-widest font-display font-semibold select-none cursor-pointer transition-colors hover:text-[var(--text-secondary)]'

  const getPageNumbers = () => {
    const pages: (number | string)[] = []
    const range = 1 // Number of pages to show around current page
    
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i)
    } else {
      pages.push(1)
      if (currentPage > range + 2) {
        pages.push('...')
      }
      const start = Math.max(2, currentPage - range)
      const end = Math.min(totalPages - 1, currentPage + range)
      for (let i = start; i <= end; i++) {
        pages.push(i)
      }
      if (currentPage < totalPages - range - 1) {
        pages.push('...')
      }
      pages.push(totalPages)
    }
    return pages
  }

  if (filtered.length === 0) {
    return (
      <EmptyState
        title="No leads found"
        description={
          filters.search || filters.statuses.length
            ? 'Try adjusting your search or filters'
            : 'Create your first lead to get started'
        }
        action={
          onCreateClick && !filters.search && filters.statuses.length === 0 ? (
            <button type="button" onClick={onCreateClick} className="btn btn-primary">
              <UserPlus size={16} />
              Create Lead
            </button>
          ) : undefined
        }
      />
    )
  }

  return (
    <div className="table-wrap">
      <div ref={parentRef} className="overflow-auto table-scroll">
        <table className="w-full border-collapse leads-table">
          <colgroup>
            <col className="col-check" />
            <col className="col-lead" />
            <col className="col-email" />
            <col className="col-status" />
            <col className="col-source" />
            <col className="col-updated" />
            <col className="col-id" />
            <col className="col-actions" />
          </colgroup>
          <thead>
            <tr>
              <th>
                <input
                  type="checkbox"
                  checked={selected.length > 0 && selected.length === paginatedLeads.length}
                  ref={(el) => {
                    if (el) el.indeterminate = selected.length > 0 && selected.length < paginatedLeads.length
                  }}
                  onChange={toggleAll}
                  className="w-4 h-4 cursor-pointer rounded accent-[var(--accent)]"
                  aria-label="Select all"
                />
              </th>
              <th className={thClass} style={{ color: 'var(--muted)' }} onClick={() => toggleSort('name')}>
                <span className="flex items-center gap-2">Lead <SortIcon field="name" /></span>
              </th>
              <th className={thClass} style={{ color: 'var(--muted)' }} onClick={() => toggleSort('email')}>
                <span className="flex items-center gap-2">Email <SortIcon field="email" /></span>
              </th>
              <th className={thClass} style={{ color: 'var(--muted)' }}>Status</th>
              <th className={thClass} style={{ color: 'var(--muted)' }}>Source</th>
              <th className={thClass} style={{ color: 'var(--muted)' }} onClick={() => toggleSort('updated_at')}>
                <span className="flex items-center gap-2">Updated <SortIcon field="updated_at" /></span>
              </th>
              <th className={thClass} style={{ color: 'var(--muted)' }} onClick={() => toggleSort('id')}>
                <span className="flex items-center gap-2">ID <SortIcon field="id" /></span>
              </th>
              <th className={thClass} style={{ color: 'var(--muted)' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ height: virtualizer.getVirtualItems()[0]?.start ?? 0 }}>
              <td colSpan={8} />
            </tr>
            {virtualizer.getVirtualItems().map((vRow) => {
              const lead = paginatedLeads[vRow.index]
              if (!lead) return null
              const isSelected = selected.includes(lead.id)
              return (
                <tr
                  key={lead.id}
                  data-index={vRow.index}
                  ref={virtualizer.measureElement}
                  className={isSelected ? 'row-selected' : ''}
                >
                  <td>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleOne(lead.id)}
                      className="w-4 h-4 cursor-pointer rounded accent-[var(--accent)]"
                      aria-label={`Select ${lead.name}`}
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      onClick={() => onView(lead)}
                      className="flex items-center gap-4 text-left w-full min-w-0 group py-1"
                    >
                      <Avatar name={lead.name} size="sm" />
                      <span className="font-display font-semibold text-[15px] truncate group-hover:text-[var(--accent)] transition-colors" style={{ color: 'var(--text)' }}>
                        {lead.name}
                      </span>
                    </button>
                  </td>
                  <td>
                    <span className="font-mono text-[13px] truncate block" style={{ color: 'var(--text-secondary)' }}>
                      {lead.email}
                    </span>
                  </td>
                  <td>
                    <StatusBadge status={lead.status} size="sm" />
                  </td>
                  <td>
                    <span className="text-[13px] capitalize" style={{ color: 'var(--muted)' }}>
                      {lead.source?.replace('-', ' ') ?? '—'}
                    </span>
                  </td>
                  <td>
                    <span className="text-[13px] whitespace-nowrap" style={{ color: 'var(--muted)' }}>
                      {formatDistanceToNow(new Date(lead.updated_at), { addSuffix: true })}
                    </span>
                  </td>
                  <td>
                    <span className="font-mono text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                      {lead.id}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => onView(lead)} className="action-icon" title="View">
                        <Eye size={15} />
                      </button>
                      <button type="button" onClick={() => onEdit(lead)} className="action-icon" title="Edit">
                        <Edit2 size={15} />
                      </button>
                      <button type="button" onClick={() => onDelete(lead)} className="action-icon danger" title="Delete">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
            <tr style={{ height: virtualizer.getTotalSize() - (virtualizer.getVirtualItems().at(-1)?.end ?? 0) }}>
              <td colSpan={8} />
            </tr>
          </tbody>
        </table>
      </div>
      
      {/* Spacious Custom Pagination Bar */}
      <div className="table-footer flex flex-col sm:flex-row items-center justify-between gap-4 py-4 px-6 border-t border-white/5 bg-[#0a0a14]/40">
        {/* Left Side: Count summary */}
        <div className="text-xs text-[var(--muted)] flex items-center gap-2">
          <span>{totalLeads} lead{totalLeads !== 1 ? 's' : ''} total</span>
          {selected.length > 0 && (
            <>
              <span className="opacity-50">·</span>
              <span style={{ color: 'var(--accent)' }} className="font-semibold">{selected.length} selected</span>
            </>
          )}
        </div>

        {/* Center: Pagination controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => currentPage > 1 && onPageChange?.(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-white rounded-md hover:bg-white/[0.03] disabled:opacity-30 disabled:cursor-not-allowed transition-all select-none"
          >
            Previous
          </button>
          
          {getPageNumbers().map((pageNum, idx) => {
            if (pageNum === '...') {
              return (
                <span key={`ellipsis-${idx}`} className="px-2 text-xs text-[var(--muted)] select-none">
                  ...
                </span>
              )
            }
            const isActive = pageNum === currentPage
            return (
              <button
                key={`page-${pageNum}`}
                type="button"
                onClick={() => onPageChange?.(Number(pageNum))}
                className={`w-7 h-7 text-xs font-semibold rounded-md flex items-center justify-center transition-all select-none ${
                  isActive
                    ? 'bg-white/[0.06] text-white border border-white/10 shadow-sm font-bold'
                    : 'text-[var(--text-secondary)] hover:text-white hover:bg-white/[0.03]'
                }`}
              >
                {pageNum}
              </button>
            )
          })}

          <button
            type="button"
            onClick={() => currentPage < totalPages && onPageChange?.(currentPage + 1)}
            disabled={currentPage === totalPages || totalPages === 0}
            className="px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-white rounded-md hover:bg-white/[0.03] disabled:opacity-30 disabled:cursor-not-allowed transition-all select-none"
          >
            Next
          </button>
        </div>

        {/* Right Side: Page size dropdown selector */}
        <div className="flex items-center gap-4 text-xs text-[var(--muted)]">
          <div className="relative flex items-center">
            <select
              value={filters.limit}
              onChange={(e) => onLimitChange?.(Number(e.target.value))}
              className="appearance-none bg-[#0c0c16] pl-3 pr-8 py-1.5 rounded-md border border-white/5 text-[12px] text-white font-semibold cursor-pointer focus:outline-none focus:border-[var(--accent)] hover:border-white/10 transition-colors"
            >
              <option value="10">10 per page</option>
              <option value="20">20 per page</option>
              <option value="30">30 per page</option>
              <option value="50">50 per page</option>
            </select>
            <ChevronDown size={11} className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--muted)]" />
          </div>
        </div>
      </div>
    </div>
  )
}
