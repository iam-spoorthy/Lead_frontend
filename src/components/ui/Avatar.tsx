import { cn } from '@/lib/utils'

const COLORS = ['#a78bfa', '#22d3ee', '#4ade80', '#fbbf24', '#f472b6', '#60a5fa']

function hash(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = s.charCodeAt(i) + ((h << 5) - h)
  return Math.abs(h)
}

interface Props {
  name: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
  style?: React.CSSProperties
}

export function Avatar({ name, size = 'md', className, style }: Props) {
  const initials = name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
  const color = COLORS[hash(name) % COLORS.length]

  const sizes = {
    sm: 'w-8 h-8 text-[10px]',
    md: 'w-10 h-10 text-xs',
    lg: 'w-14 h-14 text-sm',
  }

  return (
    <div
      className={cn('avatar-ring rounded-full flex items-center justify-center font-display font-bold shrink-0', sizes[size], className)}
      style={{
        background: `linear-gradient(145deg, ${color}33, ${color}11)`,
        color,
        border: `1px solid ${color}55`,
        boxShadow: `0 0 16px ${color}30`,
        ...style,
      }}
      aria-hidden
    >
      {initials}
    </div>
  )
}
