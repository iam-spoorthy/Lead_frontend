import type { LeadStatus } from '@/types'

export const STATUSES: LeadStatus[] = ['NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED', 'LOST']

export const VALID_TRANSITIONS: Record<LeadStatus, LeadStatus[]> = {
  NEW: ['CONTACTED', 'LOST'],
  CONTACTED: ['QUALIFIED', 'LOST'],
  QUALIFIED: ['CONVERTED', 'LOST'],
  CONVERTED: [],
  LOST: [],
}

export const isTerminal = (status: LeadStatus) =>
  status === 'CONVERTED' || status === 'LOST'

export const getValidTransitions = (status: LeadStatus): LeadStatus[] =>
  VALID_TRANSITIONS[status] ?? []

export const isValidTransition = (from: LeadStatus, to: LeadStatus): boolean =>
  VALID_TRANSITIONS[from]?.includes(to) ?? false

// For bulk: only show transitions valid for ALL selected leads
export const getCommonValidTransitions = (statuses: LeadStatus[]): LeadStatus[] => {
  if (statuses.length === 0) return []
  const sets = statuses.map((s) => new Set(getValidTransitions(s)))
  return STATUSES.filter((s) => sets.every((set) => set.has(s)))
}

export const STATUS_META: Record<LeadStatus, { label: string; color: string; bg: string; dot: string }> = {
  NEW: { label: 'New', color: '#60a5fa', bg: 'rgba(59,130,246,0.12)', dot: '#3b82f6' },
  CONTACTED: { label: 'Contacted', color: '#a78bfa', bg: 'rgba(168,85,247,0.12)', dot: '#a855f7' },
  QUALIFIED: { label: 'Qualified', color: '#34d399', bg: 'rgba(52,211,153,0.12)', dot: '#10b981' },
  CONVERTED: { label: 'Converted', color: '#4ade80', bg: 'rgba(34,197,94,0.12)', dot: '#22c55e' },
  LOST: { label: 'Lost', color: '#f87171', bg: 'rgba(239,68,68,0.12)', dot: '#ef4444' },
}
