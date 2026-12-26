import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { CallRecord, modes, outcomes } from '@/types/callpulse'

export default function EscalationChart({ calls }: { calls: CallRecord[] }) {
  const failed = calls.filter(c => ['Dropped', 'Transferred to Human'].includes(c.outcome))
  const causes = modes.map(name => ({
    name: name === 'None' ? 'Unclassified' : name,
    count: failed.filter(c => c.failureMode === name).length,
  })).filter(c => c.count).sort((a,b) => b.count - a.count)

  let end = 0
  const parts = outcomes.map((name, i) => {
    const count = calls.filter(c => c.outcome === name).length
    const color = ['#398572','#88b9ab','#f86634','#444446'][i]
    const start = end
    end += count / calls.length * 100
    return { name, count, color, segment: color + ' ' + start + '% ' + end + '%' }
  })

  return <div className="overview-charts">
    <article>
      <h2>Call outcomes</h2>
      <div className="breakdown">
        <div className="donut" style={{background: 'conic-gradient('+parts.map(p=>p.segment).join(',')+')'}}>
          <div>{calls.length}<small>Total calls</small></div>
        </div>
        <div>{parts.map(p => <div className="legend" key={p.name}>
          <span style={{background:p.color}}/>{p.name}<strong>{p.count}</strong>
        </div>)}</div>
      </div>
      <Link href="/dashboard?view=calls">View call log <ArrowRight /></Link>
    </article>
    <article>
      <h2>Why calls failed</h2>
      <div className="causes">
        <p>{failed.length} transfers and drops</p>
        {causes.map(c => <div key={c.name}>
          <div className="flex justify-between">{c.name}<strong>{c.count}</strong></div>
          <progress value={c.count} max={failed.length} aria-label={c.name} />
        </div>)}
      </div>
      <Link href="/dashboard?view=lab">Open script lab <ArrowRight /></Link>
    </article>
  </div>
}