import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Props {
  open: boolean
  onClose: () => void
  title: React.ReactNode
  subtitle?: string
  children: React.ReactNode
  size?: 'sm' | 'md' | 'lg'
  hideHeader?: boolean
}

export function Modal({ open, onClose, title, subtitle, children, size = 'md', hideHeader = false }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handler)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handler)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
    >
      <div
        ref={ref}
        className={cn('modal-panel w-full flex flex-col max-h-[90vh]', size === 'sm' && 'max-w-sm', size === 'md' && 'max-w-lg', size === 'lg' && 'max-w-2xl')}
      >
        {hideHeader && (
          <button
            type="button"
            onClick={onClose}
            className="absolute right-6 top-6 z-50 btn-ghost rounded-full text-muted hover:text-text p-1 transition-colors"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        )}

        {!hideHeader && (
          <div className="modal-panel-header">
            <div>
              <h2 id="modal-title" className="font-display text-xl font-bold tracking-tight text-gradient">
                {title}
              </h2>
              {subtitle && <p className="text-sm mt-1 font-mono" style={{ color: 'var(--muted)' }}>{subtitle}</p>}
            </div>
            <button type="button" onClick={onClose} className="btn-ghost rounded-full" aria-label="Close">
              <X size={18} />
            </button>
          </div>
        )}
        <div className={cn('overflow-y-auto flex-1', hideHeader ? 'p-8' : 'p-6')}>{children}</div>
      </div>
    </div>
  )
}
