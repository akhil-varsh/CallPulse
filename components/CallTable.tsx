import { CallRecord, workflows, languages, modes, outcomes } from '@/types/callpulse'
import { useState } from 'react'
import { ChevronRight, ListFilter } from 'lucide-react'

export function Badge({ c }: { c: CallRecord }) {
  return <span className={'pill c'+outcomes.indexOf(c.outcome)}>{c.outcome}</span>
}

type Filters = Record<string,string>
type Props = {
  calls: CallRecord[]
  inspect: (call: CallRecord) => void
  filters: Filters
  setFilters: (filters: Filters) => void
}

export default function CallTable({ calls, inspect, filters, setFilters }: Props) {
  const count = Object.values(filters).filter(Boolean).length
  const [show, toggle] = useState(count > 0)
  const rows = calls.filter(call => Object.entries(filters).every(([key, value]) => !value || call[key as keyof CallRecord] === value))
  const options = { workflow: workflows, language: languages, outcome: outcomes, failureMode: modes }
  const labels = ['Workflow', 'Language', 'Outcome', 'Failure mode']

  return (
    <article className="log">
      <div className="log-head">
        <h2>{rows.length} {rows.length === 1 ? 'call' : 'calls'}</h2>
        {!!count && <button onClick={() => setFilters({})}>Clear filters</button>}
        <button className="secondary" aria-expanded={show} onClick={() => toggle(!show)}><ListFilter/> Filters {count || ''}</button>
      </div>
      {show && <div className="filters">
        {Object.entries(options).map(([key, values], index) => (
          <label key={key}>{labels[index]}
            <select value={filters[key] || ''} onChange={event => setFilters({ ...filters, [key]: event.target.value })}>
              <option value="">All</option>
              {values.map(value => <option key={value}>{value}</option>)}
            </select>
          </label>
        ))}
      </div>}
      <table>
        <thead><tr>{['Brand', 'Workflow', 'Outcome', 'Failure mode', 'QA score', 'Duration', ''].map(label => <th key={label}>{label}</th>)}</tr></thead>
        <tbody>
          {rows.map(call => (
            <tr key={call.id} onClick={() => inspect(call)}>
              <td><button title={call.id} aria-label={'Inspect ' + call.brand + ' ' + call.id}>{call.brand}</button><small>{call.language}</small></td>
              <td>{call.workflow}</td>
              <td><Badge c={call} /></td>
              <td>{call.failureMode === 'None' ? '—' : call.failureMode}</td>
              <td><strong>{call.qaScore}</strong><small> / 100</small></td>
              <td className="font-mono">{Math.floor(call.durationSec / 60)}:{String(Math.floor(call.durationSec % 60)).padStart(2, '0')}</td>
              <td><ChevronRight className="text-gray-400" /></td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p className="p-10 text-center">No calls match these filters.</p>}
    </article>
  )
}