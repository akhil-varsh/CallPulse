import { CallRecord, workflows, languages, modes, outcomes } from '@/types/callpulse'
import { useState } from 'react'
import { ChevronRight } from 'lucide-react'

export function Badge({ c }: { c: CallRecord }) {
  return <span className={`pill c${[1, 1, 2, 5][outcomes.indexOf(c.outcome)]}`}>{c.outcome}</span>
}

export default function CallTable({ calls, inspect }: { calls: CallRecord[]; inspect: (call: CallRecord) => void }) {
  const [filters, setFilters] = useState<Record<string, string>>({})
  const rows = calls.filter(call => Object.entries(filters).every(([key, value]) => !value || call[key as keyof CallRecord] === value))
  const options = { workflow: workflows, language: languages, outcome: outcomes, failureMode: modes }
  const labels = ['Workflow', 'Language', 'Outcome', 'Failure mode']

  return (
    <article className="!p-0 overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 p-5">
        <div className="mr-auto">
          <div className="eyebrow mb-1">Conversation history</div>
          <h2>Call log <small className="font-normal">· {rows.length} records</small></h2>
        </div>
        {Object.entries(options).map(([key, values], index) => (
          <select key={key} aria-label={labels[index]} value={filters[key] || ''} onChange={event => setFilters({ ...filters, [key]: event.target.value })}>
            <option value="">{labels[index]}</option>
            {values.map(value => <option key={value}>{value}</option>)}
          </select>
        ))}
      </div>
      <div className="overflow-auto">
        <table>
          <thead><tr>{['Brand', 'Workflow', 'Language', 'Outcome', 'Failure mode', 'QA score', 'Duration', ''].map(label => <th key={label}>{label}</th>)}</tr></thead>
          <tbody>
            {rows.map(call => (
              <tr key={call.id} tabIndex={0} onKeyDown={event => event.key === 'Enter' && inspect(call)} onClick={() => inspect(call)}>
                <td><strong>{call.brand}</strong></td>
                <td>{call.workflow}</td>
                <td>{call.language}</td>
                <td><Badge c={call} /></td>
                <td>{call.failureMode === 'None' ? '—' : call.failureMode}</td>
                <td><b className={`tabular-nums ${call.qaScore < 60 ? 'text-rose-600' : 'text-emerald-700'}`}>{call.qaScore}</b><span className="text-gray-400"> / 100</span></td>
                <td className="font-mono text-xs tabular-nums">{Math.floor(call.durationSec / 60)}:{String(Math.floor(call.durationSec % 60)).padStart(2, '0')}</td>
                <td><ChevronRight className="text-gray-300" /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <div className="p-8 text-center"><p className="mb-3">No conversations match those filters.</p><button className="secondary" onClick={() => setFilters({})}>Clear filters</button></div>}
      </div>
    </article>
  )
}
