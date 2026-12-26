import { PhoneCall, CircleCheck, Users, ShoppingBag, Star } from 'lucide-react'
import { CallRecord } from '@/types/callpulse'

export default function KpiStrip({ calls }: { calls: CallRecord[] }) {
  const connected = calls.filter(c => c.connected)
  const n = connected.length
  const count = (...values: string[]) => connected.filter(c => values.includes(c.outcome)).length
  const average = connected.reduce((sum, c) => sum + c.qaScore, 0) / (n || 1)
  const metrics = [
    { name: 'Connection rate', icon: PhoneCall, value: n, total: calls.length },
    { name: 'Resolution rate', icon: CircleCheck, value: count('Resolved', 'Converted'), total: n },
    { name: 'Human transfer', icon: Users, value: count('Transferred to Human'), total: n },
    { name: 'Conversion rate', icon: ShoppingBag, value: count('Converted'), total: n },
    { name: 'Average QA', icon: Star, value: average, total: null },
  ]
  return <article className="metrics">
    {metrics.map(({ name, icon: Icon, value, total }) => <div key={name}>
      <h2><Icon/>{name}</h2>
      <strong>{total ? (100*value/total).toFixed(1)+'%' : value.toFixed(1)}</strong>
      <small>{total ? value + ' of ' + total + (total === n ? ' connected' : ' calls') : 'Out of 100'}</small>
    </div>)}
  </article>
}