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

  const busy = status === 'Generating…'
  return (
    <article className="lab">
      <div className="script-controls">
        <label>
          Failure pattern
          <select disabled={busy} value={mode} onChange={event => {
            setMode(event.target.value)
            save(undefined)
            setSource(undefined)
            setStatus('')
          }}>
            {modes.slice(1).map(item => <option key={item}>{item}</option>)}
          </select>
        </label>
        <button className="primary" disabled={busy} onClick={() => generate(false)}>View baseline</button>
        <button className="secondary" disabled={busy} onClick={() => generate(true)}>Generate live</button>
      </div>
      <p className="mt-4">{clusterBreakdown(matchingCalls)}</p>
      {status && <p className="mt-4" role="status">{status}</p>}
      {result && (
        <div className="script-result">
          <div className="eyebrow">
            {source?.mode === 'live' ? 'Live · ' + (source.model ?? 'Sarvam-105B') : 'Cached baseline'}
          </div>
          <h2>{result.problemStatement}</h2>
          <div className="script-comparison">
            <section><h3>Current response</h3><p>{result.controlScript}</p></section>
            <section><h3>Suggested alternative</h3><p>{result.variantBScript}</p></section>
          </div>
          <details>
            <summary>Root cause and example conversation</summary>
            <p>{result.rootCause}</p>
            <h3>Customer</h3><p>{result.simulatedFixedTurn.shopper}</p>
            <h3>Before</h3><p>{result.simulatedFixedTurn.oldBot}</p>
            <h3>After</h3><p>{result.simulatedFixedTurn.newBot}</p>
          </details>
          <details>
            <summary>Test hypothesis and success measure</summary>
            <p><strong>{result.projectedTransferDropPct}% potential transfer reduction</strong></p>
            <p>{result.successMetric}</p>
            <small>Illustrative hypothesis only. Validate with real conversations before rollout.</small>
          </details>
          <details>
            <summary>Edge cases</summary>
            <ul className="list-disc space-y-3 pl-4">{result.edgeCases.map(item => <li key={item}>{item}</li>)}</ul>
          </details>
        </div>
      )}
    </article>
  )
}