import { useState, useCallback, useMemo, useEffect } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import {
  Plus,
  Search,
  LayoutList,
  Columns,
  X,
  Zap,
  TrendingUp,
  AlertCircle,
} from 'lucide-react'
import { useLeads } from '@/hooks/useLeads'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { useUrlFilters } from '@/lib/urlFilters'
import { STATUSES, STATUS_META } from '@/lib/status'
import { LeadsTable } from '@/components/leads/LeadsTable'
import { LeadForm } from '@/components/leads/LeadForm'
import { DeleteConfirm } from '@/components/leads/DeleteConfirm'
import { LeadDetailModal } from '@/components/leads/LeadDetailModal'
import { KanbanBoard } from '@/components/kanban/KanbanBoard'
import { BulkActionBar } from '@/components/bulk/BulkActionBar'
import { Modal } from '@/components/ui/Modal'
import { LoadingState } from '@/components/ui/LoadingState'
import { AuroraBackground } from '@/components/ui/AuroraBackground'
import { PipelineFlow } from '@/components/dashboard/PipelineFlow'
import type { Lead, LeadStatus } from '@/types'

export default function LeadsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { data: leads = [], isLoading, isError, error } = useLeads()
  const { filters, setFilters, basePath } = useUrlFilters()
  const debouncedSearch = useDebouncedValue(filters.search, 300)

  const filtersForList = useMemo(
    () => ({ ...filters, search: debouncedSearch }),
    [filters, debouncedSearch]
  )

  const [selected, setSelected] = useState<string[]>([])
  const [editLead, setEditLead] = useState<Lead | null>(null)
  const [deleteLead, setDeleteLead] = useState<Lead | null>(null)
  const [viewLead, setViewLead] = useState<Lead | null>(null)
  const [showCreate, setShowCreate] = useState(false)

  const qs = location.search

  const goToList = useCallback(() => {
    navigate(`${basePath}${qs}`, { replace: true })
  }, [navigate, basePath, qs])

  useEffect(() => {
    if (!id || isLoading) return
    const lead = leads.find((l) => l.id === id)
    if (!lead) return

    if (location.pathname.endsWith('/edit')) {
      setEditLead(lead)
      setViewLead(null)
    } else if (location.pathname.includes('/leads/')) {
      setViewLead(lead)
      setEditLead(null)
    }
  }, [id, leads, isLoading, location.pathname])

  const openView = useCallback(
    (lead: Lead) => {
      navigate(`/leads/${lead.id}${qs}`)
      setViewLead(lead)
    },
    [navigate, qs]
  )

  const openEdit = useCallback(
    (lead: Lead) => {
      navigate(`/leads/${lead.id}/edit${qs}`)
      setEditLead(lead)
    },
    [navigate, qs]
  )

  const closeView = useCallback(() => {
    setViewLead(null)
    if (id) goToList()
  }, [id, goToList])

  const closeEdit = useCallback(() => {
    setEditLead(null)
    if (id) goToList()
  }, [id, goToList])

  const handleSelect = useCallback((ids: string[]) => setSelected(ids), [])
  const clearSelected = useCallback(() => setSelected([]), [])

  const stats = useMemo(() => {
    const map: Record<LeadStatus, number> = { NEW: 0, CONTACTED: 0, QUALIFIED: 0, CONVERTED: 0, LOST: 0 }
    leads.forEach((l) => map[l.status]++)
    return map
  }, [leads])

  const convertedRate = leads.length ? Math.round((stats.CONVERTED / leads.length) * 100) : 0
  const activeCount = stats.NEW + stats.CONTACTED + stats.QUALIFIED

  const toggleStatus = (s: LeadStatus) => {
    const cur = filters.statuses
    setFilters({
      statuses: cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s],
    })
  }

  return (
    <div className="app-shell min-h-screen">
      <AuroraBackground />

      <header className="glass sticky top-0 z-30 border-b border-white/5">
        <div className="page-container py-5">
          <div className="flex items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="logo-mark">
                <Zap size={20} className="text-white" strokeWidth={2.5} />
              </div>
              <div>
                <span className="text-[10px] font-display font-bold uppercase tracking-[0.2em] text-gradient-warm">
                  Superleap
                </span>
                <h1 className="font-display text-xl font-bold leading-tight mt-0.5" style={{ color: 'var(--text)' }}>
                  Lead CRM
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="view-toggle">
                {(['list', 'board'] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setFilters({ view: v })}
                    className={filters.view === v ? 'active' : ''}
                    aria-label={v === 'list' ? 'List view' : 'Board view'}
                  >
                    {v === 'list' ? <LayoutList size={16} /> : <Columns size={16} />}
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => setShowCreate(true)} className="btn btn-primary">
                <Plus size={16} />
                New Lead
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="page-container page-main">
        {/* Hero — pipeline + summary only (no duplicate stat grid) */}
        <section className="section-block animate-in">
          <div className="flex flex-col gap-3 max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-gradient leading-tight">
              Your pipeline
            </h2>
            <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {activeCount} active leads · {convertedRate}% conversion rate
            </p>
          </div>

          <div className="hero-bento">
            <div className="neon-card hero-bento-pipeline">
              <PipelineFlow
                stats={stats}
                total={leads.length}
                activeFilter={filters.statuses}
                onStageClick={toggleStatus}
              />
            </div>

            <div className="bento-total flex flex-col justify-between gap-8">
              <div className="relative z-10 space-y-2">
                <p className="text-xs font-display font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
                  Total leads
                </p>
                <p className="font-display text-5xl font-extrabold tabular-nums text-gradient leading-none">
                  {leads.length}
                </p>
              </div>
              <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-3 text-sm" style={{ color: 'var(--text-secondary)' }}>
                  <TrendingUp size={18} style={{ color: 'var(--green)' }} />
                  <span>{stats.CONVERTED} converted</span>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                  Click a pipeline stage above to filter the list below.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Single spacious toolbar — search + status filters */}
        <section className="glass toolbar-panel animate-in">
          <div className="search-box w-full md:flex-1 md:max-w-md">
            <Search size={18} style={{ color: 'var(--accent)', flexShrink: 0 }} />
            <input
              value={filters.search}
              onChange={(e) => setFilters({ search: e.target.value })}
              placeholder="Search by name or email..."
              aria-label="Search leads"
            />
            {filters.search && (
              <button type="button" onClick={() => setFilters({ search: '' })} className="btn-ghost p-1" aria-label="Clear">
                <X size={14} />
              </button>
            )}
          </div>

          <div className="filter-chips-row md:ml-auto">
            {STATUSES.map((s) => {
              const active = filters.statuses.includes(s)
              const meta = STATUS_META[s]
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleStatus(s)}
                  className={`filter-chip ${active ? 'active' : ''}`}
                  style={{ '--chip-color': meta.color } as React.CSSProperties}
                >
                  {meta.label}
                  <span className="tabular-nums opacity-80">{stats[s]}</span>
                </button>
              )
            })}
            {filters.statuses.length > 0 && (
              <button type="button" onClick={() => setFilters({ statuses: [] })} className="btn-ghost text-sm px-3">
                Clear
              </button>
            )}
          </div>
        </section>

        {/* Content */}
        <section className="section-block animate-in">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-display text-lg font-bold" style={{ color: 'var(--text)' }}>
              {filters.view === 'list' ? 'All leads' : 'Board'}
            </h3>
            {!isLoading && !isError && (
              <p className="text-sm" style={{ color: 'var(--muted)' }}>
                {filters.view === 'list' ? 'Click a row to view details' : 'Drag cards between stages'}
              </p>
            )}
          </div>

          {isLoading && <LoadingState />}

          {isError && (
            <div className="neon-card p-12 flex flex-col items-center gap-5 text-center">
              <div className="empty-state-icon">
                <AlertCircle size={28} style={{ color: 'var(--red)' }} />
              </div>
              <p className="font-display text-xl font-bold" style={{ color: 'var(--red)' }}>
                Connection lost
              </p>
              <p className="text-sm max-w-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                {(error as Error)?.message ?? 'Start the mock API with npm run dev'}
              </p>
            </div>
          )}

          {!isLoading && !isError && filters.view === 'list' && (
            <LeadsTable
              leads={leads}
              filters={filtersForList}
              selected={selected}
              onSelect={handleSelect}
              onEdit={openEdit}
              onDelete={setDeleteLead}
              onView={openView}
              onSortChange={(sortBy, order) => setFilters({ sortBy, order })}
              onCreateClick={() => setShowCreate(true)}
              onPageChange={(page) => setFilters({ page })}
              onLimitChange={(limit) => setFilters({ limit })}
            />
          )}

          {!isLoading && !isError && filters.view === 'board' && (
            <KanbanBoard leads={leads} filters={filtersForList} />
          )}
        </section>
      </main>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create lead" subtitle="Add someone new to your pipeline">
        <LeadForm onClose={() => setShowCreate(false)} />
      </Modal>

      <Modal open={!!editLead} onClose={closeEdit} title="Edit lead" subtitle={editLead?.email}>
        {editLead && <LeadForm lead={editLead} onClose={closeEdit} />}
      </Modal>

      <DeleteConfirm lead={deleteLead} onClose={() => setDeleteLead(null)} />
      <LeadDetailModal lead={viewLead} onClose={closeView} onEdit={(l) => { closeView(); openEdit(l) }} />
      <BulkActionBar selected={selected} leads={leads} onClear={clearSelected} />
    </div>
  )
}
