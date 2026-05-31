export type LeadStatus = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'CONVERTED' | 'LOST'

export interface Lead {
  id: string
  name: string
  email: string
  phone?: string
  status: LeadStatus
  source?: string
  created_at: string
  updated_at: string
}

export interface LeadFormData {
  name: string
  email: string
  phone?: string
  source?: string
}

export interface BulkActionResult {
  total: number
  successful: number
  failed: number
  results: Array<{ id: string; success: boolean; error?: string }>
}

export type ViewMode = 'list' | 'board'
