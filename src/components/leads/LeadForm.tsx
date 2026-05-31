import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import type { Lead, LeadFormData } from '@/types'
import { useCreateLead, useUpdateLead } from '@/hooks/useLeads'

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  phone: z.string().nullable().optional(),
  source: z.string().nullable().optional(),
})

type FormValues = z.infer<typeof schema>

interface Props {
  lead?: Lead
  onClose: () => void
}

export function LeadForm({ lead, onClose }: Props) {
  const create = useCreateLead()
  const update = useUpdateLead()
  const isEdit = !!lead

  const {
    register,
    handleSubmit,
    formState: { errors, isValid, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: lead
      ? {
          name: lead.name,
          email: lead.email,
          phone: lead.phone ?? '',
          source: lead.source ?? '',
        }
      : {
          name: '',
          email: '',
          phone: '',
          source: '',
        },
    mode: 'onChange',
  })

  const onSubmit = async (data: FormValues) => {
    const formattedData: LeadFormData = {
      name: data.name,
      email: data.email,
      phone: data.phone || undefined,
      source: data.source || undefined,
    }
    if (isEdit) {
      await update.mutateAsync({
        id: lead.id,
        data: formattedData,
        currentLead: lead,
      })
    } else {
      await create.mutateAsync(formattedData)
    }
    onClose()
  }

  const isPending = create.isPending || update.isPending
  const canSubmit = isValid && (isEdit ? isDirty : true) && !isPending

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-7">
      <div className="flex flex-col gap-2">
        <label className="text-xs font-display font-semibold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
          Full name *
        </label>
        <input {...register('name')} placeholder="Jane Doe" className="input" />
        {errors.name && <p className="text-xs" style={{ color: 'var(--red)' }}>{errors.name.message}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-xs font-display font-semibold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
          Email *
        </label>
        <input {...register('email')} placeholder="jane@company.com" type="email" className="input font-mono text-sm" />
        {errors.email && <p className="text-xs" style={{ color: 'var(--red)' }}>{errors.email.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label className="text-xs font-display font-semibold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
            Phone
          </label>
          <input {...register('phone')} placeholder="+1 555 0100" className="input font-mono text-sm" />
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-xs font-display font-semibold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
            Source
          </label>
          <select {...register('source')} className="input">
            <option value="">Select source...</option>
            <option value="website">Website</option>
            <option value="referral">Referral</option>
            <option value="campaign">Campaign</option>
            <option value="cold-outreach">Cold Outreach</option>
            <option value="event">Event</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>

      <div className="flex gap-4 pt-4">
        <button type="button" onClick={onClose} className="btn btn-secondary flex-1">
          Cancel
        </button>
        <button type="submit" disabled={!canSubmit} className="btn btn-primary flex-1">
          {isPending ? 'Saving...' : isEdit ? 'Save changes' : 'Create lead'}
        </button>
      </div>
    </form>
  )
}
