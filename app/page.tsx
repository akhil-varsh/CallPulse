'use client'
import { Activity, AudioLines, ExternalLink, FlaskConical, Headphones, LayoutDashboard } from 'lucide-react'
import { useState } from 'react'
import seed from '@/data/calls.json'
import { CallRecord } from '@/types/callpulse'
import KpiStrip from '@/components/KpiStrip'
import EscalationChart from '@/components/EscalationChart'
import CallTable from '@/components/CallTable'
import CallInspector from '@/components/CallInspector'
import ScriptFixer from '@/components/ScriptFixer'
import LiveAnalyzerModal from '@/components/LiveAnalyzerModal'

const navigation = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Call inspector', icon: Headphones },
  { label: 'Script lab', icon: FlaskConical },
]

export default function Page() {
  const [calls, setCalls] = useState(seed as CallRecord[])
  const [current, select] = useState(calls[0])
  const [tab, setTab] = useState(0)
  const [modal, show] = useState(false)
  const connectedCount = calls.filter(call => call.connected).length
  const transferCount = calls.filter(call => call.outcome === 'Transferred to Human').length
  const dropCount = calls.filter(call => call.outcome === 'Dropped').length

  function inspect(call: CallRecord) {
    select(call)
    setTab(1)
  }

  const heading = [
    ['Voice operations', 'A clearer picture of every conversation.', 'Track call quality, surface recurring friction, and find the moments that move customer outcomes.'],
    ['Conversation review', 'Listen closer. Find the why.', 'Review transcripts alongside the call, then trace each failure back to its root cause.'],
    ['Script lab', 'Turn failure into a better next call.', 'Explore conversation patterns and shape a more helpful response for the next customer.'],
  ][tab]

  return (
    <>
      <header>
        <div className="wrap topbar">
          <a className="brand" href="#" aria-label="CallPulse home" onClick={(event) => { event.preventDefault(); setTab(0) }}>
            <span className="brand-mark"><Activity /></span>
            <span className="brand-name">CallPulse</span>
            <span className="brand-divider" />
            <span className="brand-caption">VOICE INTELLIGENCE</span>
          </a>
          <nav aria-label="Main navigation">
            {navigation.map(({ icon: Icon, label }, index) => (
              <button key={label} className={tab === index ? 'active' : ''} aria-current={tab === index ? 'page' : undefined} onClick={() => setTab(index)}>
                <Icon />{label}
              </button>
            ))}
          </nav>
          <div className="topbar-meta">
            <a className="github-link" href="https://github.com/akhil-varsh/CallPulse" target="_blank" rel="noopener noreferrer" aria-label="View CallPulse on GitHub" title="View on GitHub">GitHub
              <ExternalLink />
            </a>
            <span className="avatar" aria-label="Signed in as Akhil">AK</span>
          </div>
        </div>
      </header>
      <main className="wrap">
        <section className={`page-heading ${tab === 0 ? 'overview-banner' : ''}`}>
          <div className={tab === 0 ? 'overview-content' : ''}>
            <div className="overview-copy">
              <div className="eyebrow"><span className="status-dot" />{heading[0]}</div>
              <h1>{heading[1]}</h1>
              <p>{heading[2]}</p>
            </div>
            {tab === 0 && (
              <div className="overview-glance">
                <span className="overview-glance-label">DEMO DATASET · ALL CALLS</span>
                <div className="overview-summary">
                  <strong className="tabular-nums">{String(calls.length).padStart(2, '0')}</strong>
                  <span>conversation<br />records</span>
                </div>
                <div className="overview-breakdown">
                  <div><span>Connected</span><strong className="tabular-nums">{connectedCount}</strong></div>
                  <div><span>Transfers</span><strong className="tabular-nums">{transferCount}</strong></div>
                  <div><span>Drops</span><strong className="tabular-nums">{dropCount}</strong></div>
                </div>
              </div>
            )}
          </div>
          <button className="primary" onClick={() => show(true)}><AudioLines />Analyze a call</button>
        </section>
        {tab === 0 ? (
          <>
            <KpiStrip calls={calls} />
            <EscalationChart calls={calls} />
            <CallTable calls={calls} inspect={inspect} />
          </>
        ) : tab === 1 ? (
          <CallInspector calls={calls} current={current} inspect={inspect} />
        ) : (
          <ScriptFixer calls={calls} />
        )}
        {modal && <LiveAnalyzerModal close={() => show(false)} add={call => { setCalls([call, ...calls]); inspect(call); show(false) }} />}
      </main>
    </>
  )
}
