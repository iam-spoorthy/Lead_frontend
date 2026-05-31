import { useSearchParams, useLocation, useNavigate } from 'react-router-dom'
import { useCallback, useMemo } from 'react'
import type { LeadStatus, ViewMode } from '@/types'

export interface FilterState {
  search: string
  statuses: LeadStatus[]
  view: ViewMode
  sortBy: string
  order: 'asc' | 'desc'
  page: number
  limit: number
}

export function useUrlFilters() {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()

  const view: ViewMode = useMemo(
    () => (location.pathname.startsWith('/board') ? 'board' : 'list'),
    [location.pathname]
  )

  const page = Number(params.get('page') ?? '1')
  const limit = Number(params.get('limit') ?? '10')

  const filters: FilterState = {
    search: params.get('q') ?? '',
    statuses: (params.get('status')?.split(',').filter(Boolean) ?? []) as LeadStatus[],
    view,
    sortBy: params.get('sortBy') ?? 'updated_at',
    order: (params.get('order') ?? 'desc') as 'asc' | 'desc',
    page,
    limit,
  }

  const searchString = params.toString()

  const setFilters = useCallback(
    (updates: Partial<FilterState>) => {
      if (updates.view !== undefined) {
        const target = updates.view === 'board' ? '/board' : '/leads'
        const qs = searchString ? `?${searchString}` : ''
        navigate(`${target}${qs}`, { replace: true })
        return
      }

      setParams((prev) => {
        const next = new URLSearchParams(prev)
        if (updates.search !== undefined) {
          updates.search ? next.set('q', updates.search) : next.delete('q')
          next.set('page', '1')
        }
        if (updates.statuses !== undefined) {
          updates.statuses.length ? next.set('status', updates.statuses.join(',')) : next.delete('status')
          next.set('page', '1')
        }
        if (updates.sortBy !== undefined) {
          next.set('sortBy', updates.sortBy)
        }
        if (updates.order !== undefined) {
          next.set('order', updates.order)
        }
        if (updates.page !== undefined) {
          next.set('page', String(updates.page))
        }
        if (updates.limit !== undefined) {
          next.set('limit', String(updates.limit))
          next.set('page', '1')
        }
        return next
      })
    },
    [setParams, navigate, location.pathname, searchString]
  )

  const basePath = view === 'board' ? '/board' : '/leads'

  return { filters, setFilters, basePath }
}
