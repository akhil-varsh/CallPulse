import { CallRecord, modes, ScriptFixResult } from '@/types/callpulse'
import { useState } from 'react'

function plural(count: number, singular: string) {
  return `${count} ${singular}${count === 1 ? '' : 's'}`
}

function clusterBreakdown(calls: CallRecord[]) {
  const failed = calls.filter(call => call.outcome === 'Transferred to Human' || call.outcome === 'Dropped')
  const transfers = failed.filter(call => call.outcome === 'Transferred to Human').length
  const drops = failed.filter(call => call.outcome === 'Dropped').length
  return `${plural(failed.length, 'failed call')} · ${plural(transfers, 'transfer')}, ${plural(drops, 'drop')}`
}

export default function ScriptFixer({ calls }: { calls: CallRecord[] }) {
  const [mode, setMode] = useState<string>(modes[1])
  const [result, save] = useState<ScriptFixResult>()
  const [status, setStatus] = useState('')
  const [source, setSource] = useState<{ mode: 'cached' | 'live'; model?: string }>()
  const matchingCalls = calls.filter(call => call.failureMode === mode)

  async function generate(live: boolean) {
    setStatus('Generating…')
    save(undefined)
    setSource(undefined)
    try {
      const response = await fetch('/api/fix-script', {
        method: 'POST',
        body: JSON.stringify({ live, failureMode: mode, sampleCalls: matchingCalls.slice(0, 12) }),
      })
      const json = await response.json() as ScriptFixResult | { error?: string }
      if (!response.ok) throw Error('error' in json && json.error ? json.error : 'Could not generate a variant. Please try again.')
      if (!('problemStatement' in json)) throw Error('The script service returned an invalid result.')
      const generationMode = response.headers.get('X-Generation-Mode')
      if (generationMode !== 'cached' && generationMode !== 'live') throw Error('The script service did not identify its result source.')
      save(json)
      setSource({ mode: generationMode, model: response.headers.get('X-Generation-Model') ?? undefined })
      setStatus('')
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not generate a variant. Please try again.')
    }
  }

  const choices = modes.slice(1).map(item => {
    const clusterCalls = calls.filter(call => call.failureMode === item)
    return { item, summary: clusterBreakdown(clusterCalls) }
  })

  return (
    <article>
      <div className="script-intro">
        <div>
          <div className="eyebrow">From pattern to practice</div>
          <h2>Explore a conversation failure</h2>
          <p>Choose a recurring issue to generate a thoughtful script alternative and a testable success measure.</p>
        </div>
        <div className="script-signal"><span className="status-dot" />{clusterBreakdown(calls)}</div>
      </div>

      <div className="script-controls">
        <label className="script-field">
          <span>Failure pattern</span>
          <select value={mode} onChange={event => { setMode(event.target.value); save(undefined); setSource(undefined); setStatus('') }}>
            {choices.map(({ item, summary }) => (
              <option key={item} value={item}>{item} — {summary}</option>
            ))}
          </select>
        </label>
        <button className="primary" disabled={status === 'Generating…'} onClick={() => generate(false)}>Generate cached baseline</button>
        <button className="secondary" disabled={status === 'Generating…'} onClick={() => generate(true)}>Regenerate live</button>
      </div>
      {status && <p className={`script-status ${status === 'Generating…' || status.includes('Generating') ? '' : 'error'}`} role="status">{status}</p>}

      {result && (
        <div className="script-result">
          <div className="script-source-row">
            <span className={`script-source-pill ${source?.mode === 'live' ? 'live' : ''}`}>
              {source?.mode === 'live' ? `Live · ${source.model ?? 'Sarvam-105B'}` : 'Cached baseline'}
            </span>
          </div>
          <div className="script-summary">
            <div className="eyebrow">Opportunity brief</div>
            <h2>{result.problemStatement}</h2>
            <div className="script-summary-grid">
              <div><span>Likely root cause</span><p>{result.rootCause}</p></div>
              <div><span>Success measure</span><p>{result.successMetric}</p></div>
            </div>
          </div>

          <div className="script-comparison">
            <section className="script-option current">
              <div className="script-option-label"><span className="script-option-mark">01</span>Current response</div>
              <p>{result.controlScript}</p>
            </section>
            <section className="script-option proposed">
              <div className="script-option-label"><span className="script-option-mark">02</span>Suggested alternative</div>
              <p>{result.variantBScript}</p>
            </section>
          </div>

          <div className="script-replay">
            <div className="eyebrow">A moment to get right</div>
            <div className="script-line"><span>Customer</span><p>{result.simulatedFixedTurn.shopper}</p></div>
            <div className="script-line"><span>Before</span><p>{result.simulatedFixedTurn.oldBot}</p></div>
            <div className="script-line better"><span>After</span><p>{result.simulatedFixedTurn.newBot}</p></div>
          </div>

          <div className="script-footer">
            <div><span className="script-footer-label">Test hypothesis</span><strong className="tabular-nums">{result.projectedTransferDropPct}%</strong><span>potential transfer reduction</span></div>
            <div className="script-edge-cases"><span className="script-footer-label">Keep in mind</span><ul className="list-disc space-y-1.5 pl-4">{result.edgeCases.map(item => <li key={item}>{item}</li>)}</ul></div>
          </div>
          <small className="script-disclaimer">Illustrative hypothesis only. Validate with real conversations before rollout.</small>
        </div>
      )}
    </article>
  )
}
