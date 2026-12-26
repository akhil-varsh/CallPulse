'use client'

import { Suspense, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ArrowLeft, AudioLines, ExternalLink, FlaskConical, Headphones, LayoutDashboard } from 'lucide-react'
import seed from '@/data/calls.json'
import { CallRecord } from '@/types/callpulse'
import Brand, { github } from '@/components/Brand'
import KpiStrip from '@/components/KpiStrip'
import EscalationChart from '@/components/EscalationChart'
import CallTable from '@/components/CallTable'
import CallInspector from '@/components/CallInspector'
import ScriptFixer from '@/components/ScriptFixer'
import LiveAnalyzerModal from '@/components/LiveAnalyzerModal'
import './dashboard.css'

const navigation = [
  { name: 'Overview', key: 'overview', icon: LayoutDashboard, href: '/dashboard' },
  { name: 'Call log', key: 'calls', icon: Headphones, href: '/dashboard?view=calls' },
  { name: 'Script lab', key: 'lab', icon: FlaskConical, href: '/dashboard?view=lab' },
]

function Workspace() {
  const [calls, setCalls] = useState(seed as CallRecord[])
  const [modal, show] = useState(false)
  const [filters, setFilters] = useState<Record<string,string>>({})
  const query = useSearchParams()
  const callId = query.get('call')
  const current = calls.find(c => c.id === callId)
  const view = callId ? 'calls' : query.get('view')
  const active = navigation.find(item => item.key === view) ?? navigation[0]

  function inspect(call: CallRecord) {
    window.history.pushState(null, '', '/dashboard?call=' + encodeURIComponent(call.id))
    window.scrollTo({top: 0, behavior: 'instant'})
  }

  return <div className="workspace">
    <header>
      <div className="bar wrap">
        <Brand />
        <nav aria-label="Workspace">
          {navigation.map(({name, key, href, icon: Icon}) => (
            <Link key={key} href={href} aria-current={active.key === key ? 'page' : undefined}>
              <Icon />{name}
            </Link>
          ))}
        </nav>
        <div className="account">
          <a href={github} target="_blank" rel="noreferrer" aria-label="View CallPulse on GitHub" title="View on GitHub"><ExternalLink /></a>
          <span>AK</span>
        </div>
      </div>
    </header>
    <main className={'wrap ' + (callId || view === 'lab' ? 'focused' : '')}>
      {callId ? <Link className="back" href="/dashboard?view=calls"><ArrowLeft/> Call log</Link> :
        <div className="page-heading">
          <div>
            <h1>{active.name}</h1>
            <p>{view === 'lab' ? 'Choose a failure pattern to compare scripts and plan a test.' :
              view === 'calls' ? 'Select a call to review the audio, transcript and quality score.' :
              calls.length + ' calls · ' + seed.length + ' demo calls' + (calls.length > seed.length ? ' and ' + (calls.length - seed.length) + ' added this session' : '')}</p>
          </div>
          {view !== 'lab' && <button className="primary" onClick={() => show(true)}><AudioLines />Analyze a call</button>}
        </div>}
      {callId ? (current ? <CallInspector key={current.id} call={current} /> : <p>This call is no longer in your session.</p>) :
        view === 'calls' ? <CallTable calls={calls} inspect={inspect} filters={filters} setFilters={setFilters} /> :
        view === 'lab' ? <ScriptFixer calls={calls} /> :
        <><KpiStrip calls={calls}/><EscalationChart calls={calls}/></>}
      {modal && <LiveAnalyzerModal close={() => show(false)} add={call => {
        setCalls(prev => [call, ...prev])
        inspect(call)
        show(false)
      }} />}
    </main>
  </div>
}

export default function Dashboard() {
  return <Suspense fallback={<p className="p-10">Loading workspace…</p>}><Workspace/></Suspense>
}