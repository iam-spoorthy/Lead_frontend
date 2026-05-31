import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { leadsApi } from '@/lib/api'
import type { Lead, LeadFormData, LeadStatus, BulkActionResult } from '@/types'

function parseBulkResults(
  ids: string[],
  results: PromiseSettledResult<unknown>[]
): BulkActionResult {
  const parsed = ids.map((id, i) => {
    const r = results[i]
    if (r.status === 'fulfilled') return { id, success: true as const }
    const reason = r.reason as { response?: { data?: { error?: string } }; message?: string }
    return {
      id,
      success: false as const,
      error: reason?.response?.data?.error ?? reason?.message ?? 'Unknown error',
    }
  })
  const successful = parsed.filter((r) => r.success).length
  return {
    total: ids.length,
    successful,
    failed: ids.length - successful,
    results: parsed,
  }
}

export const LEADS_KEY = ['leads'] as const

export function useLeads() {
  return useQuery({
    queryKey: LEADS_KEY,
    queryFn: () => leadsApi.list(),
    staleTime: 30_000,
  })
}

export function useCreateLead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: LeadFormData) => leadsApi.create(data),
    onSuccess: (lead) => {
      qc.setQueryData<Lead[]>(LEADS_KEY, (old = []) => [lead, ...old])
      toast.success(`Lead "${lead.name}" created`)
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.error ?? 'Failed to create lead')
    },
  })
}

export function useUpdateLead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      data,
      currentLead,
    }: {
      id: string
      data: Partial<LeadFormData>
      currentLead?: Lead
    }) => leadsApi.update(id, data, currentLead),
    onSuccess: (lead) => {
      qc.setQueryData<Lead[]>(LEADS_KEY, (old = []) =>
        old.map((l) => (l.id === lead.id ? lead : l))
      )
      toast.success(`Lead "${lead.name}" updated`)
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.error ?? 'Failed to update lead')
    },
  })
}

export function useDeleteLead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => leadsApi.delete(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: LEADS_KEY })
      const prev = qc.getQueryData<Lead[]>(LEADS_KEY)
      qc.setQueryData<Lead[]>(LEADS_KEY, (old = []) => old.filter((l) => l.id !== id))
      return { prev }
    },
    onError: (_err, _id, ctx) => {
      if (ctx?.prev) qc.setQueryData(LEADS_KEY, ctx.prev)
      toast.error('Failed to delete lead')
    },
    onSuccess: () => toast.success('Lead deleted'),
  })
}

export function useTransitionStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: LeadStatus }) =>
      leadsApi.updateStatus(id, status),
    onMutate: async ({ id, status }) => {
      await qc.cancelQueries({ queryKey: LEADS_KEY })
      const prev = qc.getQueryData<Lead[]>(LEADS_KEY)
      qc.setQueryData<Lead[]>(LEADS_KEY, (old = []) =>
        old.map((l) => (l.id === id ? { ...l, status } : l))
      )
      return { prev }
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(LEADS_KEY, ctx.prev)
      toast.error('Failed to update status')
    },
    onSuccess: (lead) => toast.success(`Status → ${lead.status}`),
  })
}

export function useBulkDelete() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (ids: string[]) => {
      const results = await Promise.allSettled(ids.map((id) => leadsApi.delete(id)))
      return parseBulkResults(ids, results)
    },
    onSuccess: (summary) => {
      const succeeded = summary.results.filter((r) => r.success).map((r) => r.id)
      qc.setQueryData<Lead[]>(LEADS_KEY, (old = []) =>
        old.filter((l) => !succeeded.includes(l.id))
      )
      if (summary.failed === 0) {
        toast.success(`Deleted ${summary.successful} leads`)
      }
    },
    onError: () => toast.error('Bulk delete failed'),
  })
}

export function useBulkStatusChange() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ ids, status }: { ids: string[]; status: LeadStatus }) => {
      const results = await Promise.allSettled(
        ids.map((id) => leadsApi.updateStatus(id, status))
      )
      return { status, ...parseBulkResults(ids, results) }
    },
    onSuccess: (summary) => {
      const succeeded = summary.results.filter((r) => r.success).map((r) => r.id)
      qc.setQueryData<Lead[]>(LEADS_KEY, (old = []) =>
        old.map((l) => (succeeded.includes(l.id) ? { ...l, status: summary.status } : l))
      )
      if (summary.failed === 0) {
        toast.success(`Updated ${summary.successful} leads to ${summary.status}`)
      }
    },
    onError: () => toast.error('Bulk status change failed'),
  })
}
