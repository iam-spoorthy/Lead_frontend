import axios from 'axios'
import type { Lead, LeadFormData, LeadStatus } from '@/types'

const api = axios.create({ baseURL: '/api' })

export const leadsApi = {
  list: async (params?: { status?: string; source?: string }) => {
    const res = await api.get<Lead[]>('/leads', { params })
    return res.data
  },

  get: async (id: string) => {
    const res = await api.get<Lead>(`/leads/${id}`)
    return res.data
  },

  create: async (data: LeadFormData) => {
    const now = new Date().toISOString()
    const res = await api.post<Lead>('/leads', {
      ...data,
      status: 'NEW',
      created_at: now,
      updated_at: now,
    })
    return res.data
  },

  update: async (id: string, data: Partial<LeadFormData>, currentLead?: Lead) => {
    const res = await api.put<Lead>(`/leads/${id}`, {
      ...currentLead,
      ...data,
      id,
      updated_at: new Date().toISOString(),
    })
    return res.data
  },

  updateStatus: async (id: string, status: LeadStatus) => {
    const res = await api.patch<Lead>(`/leads/${id}`, {
      status,
      updated_at: new Date().toISOString(),
    })
    return res.data
  },

  delete: async (id: string) => {
    await api.delete(`/leads/${id}`)
  },
}

export default api
