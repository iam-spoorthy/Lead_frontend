import { STATUS_META } from '@/lib/status'
import type { LeadStatus } from '@/types'

const FLOW: LeadStatus[] = ['NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED']

interface Props {
  stats: Record<LeadStatus, number>
  total: number
  activeFilter: LeadStatus[]
  onStageClick: (s: LeadStatus) => void
}

export function PipelineFlow({ stats, total, activeFilter, onStageClick }: Props) {
  const max = Math.max(...FLOW.map((s) => stats[s]), 1)

  return (
    <div className="pipeline-flow">
      <div className="pipeline-flow-header">
        <span className="pipeline-label">Live pipeline</span>
        <span className="live-dot" />
      </div>

      <div className="pipeline-track">
        {FLOW.map((status, i) => {
          const meta = STATUS_META[status]
          const count = stats[status]
          const pct = total ? Math.round((count / total) * 100) : 0
          const heightPct = Math.max((count / max) * 100, count > 0 ? 12 : 4)
          const active = activeFilter.includes(status)

          return (
            <div key={status} className="pipeline-stage-wrap">
              {i > 0 && <div className="pipeline-connector" />}
              <button
                type="button"
                onClick={() => onStageClick(status)}
                className={`pipeline-stage ${active ? 'pipeline-stage-active' : ''}`}
                style={{ '--stage-color': meta.color, '--stage-glow': meta.dot } as React.CSSProperties}
              >
                <div
                  className="pipeline-bar"
                  style={{ height: `${heightPct}%` }}
                />
                <div className="pipeline-stage-info">
                  <span className="pipeline-stage-count">{count}</span>
                  <span className="pipeline-stage-name">{meta.label}</span>
                  <span className="pipeline-stage-pct">{pct}%</span>
                </div>
              </button>
            </div>
          )
        })}
        <div className="pipeline-stage-wrap pipeline-lost">
          <div className="pipeline-connector" />
          <button
            type="button"
            onClick={() => onStageClick('LOST')}
            className={`pipeline-stage pipeline-stage-lost ${activeFilter.includes('LOST') ? 'pipeline-stage-active' : ''}`}
          >
            <div
              className="pipeline-bar"
              style={{
                height: `${Math.max((stats.LOST / max) * 100, stats.LOST > 0 ? 12 : 4)}%`,
                background: STATUS_META.LOST.color,
              }}
            />
            <div className="pipeline-stage-info">
              <span className="pipeline-stage-count">{stats.LOST}</span>
              <span className="pipeline-stage-name">Lost</span>
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}
