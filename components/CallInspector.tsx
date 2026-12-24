import { CallRecord } from '@/types/callpulse'
import { Badge } from './CallTable'
import { useState } from 'react'

export default function CallInspector({ calls, current: call, inspect }: { calls: CallRecord[]; current: CallRecord; inspect: (call: CallRecord) => void }) {
  const [audioStatus, setAudioStatus] = useState({ source: '', loading: true, missing: false })
  const [rescue, setRescue] = useState(false)
  const audioSource = `${call.id}:${call.audioUrl}`
  const currentAudioStatus = audioStatus.source === audioSource
  const missing = currentAudioStatus && audioStatus.missing
  const audioLoading = !currentAudioStatus || audioStatus.loading

  return (
    <div className="inspector-grid grid items-start gap-4 lg:grid-cols-[260px_1fr_280px]">
      <article className="max-h-[70vh] overflow-auto">
        <div className="px-2 pb-2 pt-1">
          <div className="eyebrow">Recent calls</div>
          <h2><span className="tabular-nums">{calls.length}</span> conversations</h2>
        </div>
        {calls.map(item => (
          <button
            className={`inspector-list-item ${item.id === call.id ? 'selected' : ''}`}
            key={item.id}
            onClick={() => inspect(item)}
          >
            <div className="flex items-center justify-between gap-2">
              <strong>{item.brand}</strong>
              <span className="tabular-nums text-gray-500">{item.qaScore}<span className="text-gray-400">/100</span></span>
            </div>
            <span className="mt-1 block font-mono text-xs tabular-nums text-gray-500">{item.id}</span>
            <p className="my-1.5"><small>{item.workflow}</small></p>
            <Badge c={item} />
          </button>
        ))}
      </article>

      <article>
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="mb-1 flex items-center justify-between gap-4">
              <div className="eyebrow mb-0">Call transcript</div>
              <span className="font-mono text-xs tabular-nums text-gray-500">{call.id}</span>
            </div>
            <h2>{call.customerName}</h2>
            <p className="mt-1 text-xs">{call.brand} <span className="px-1 text-gray-300">/</span> {call.language} <span className="px-1 text-gray-300">/</span> {call.workflow}</p>
          </div>
          <Badge c={call} />
        </div>
        {missing ? (
          <p className="my-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">Audio not generated yet. Run the call audio generator to enable playback.</p>
        ) : (
          <div className="audio-shell my-4">
            <audio
              key={audioSource}
              controls
              className={`w-full ${audioLoading ? 'audio-pending' : ''}`}
              src={call.audioUrl}
              onLoadedMetadata={() => setAudioStatus({ source: audioSource, loading: false, missing: false })}
              onError={() => setAudioStatus({ source: audioSource, loading: false, missing: true })}
            />
            {audioLoading && <div className="audio-loading" aria-live="polite"><span className="audio-loading-dot" />Loading audio…</div>}
          </div>
        )}
        <div className="mb-3 flex items-center justify-between border-b border-gray-100 pb-3">
          <h2>Conversation</h2>
          <small className="tabular-nums">{call.turns.length} turns · {call.durationSec.toFixed(1)} sec</small>
        </div>
        {call.turns.map(turn => (
          <section
            className={`transcript-turn ${turn.speaker} ${turn.isFailureTurn ? 'failure' : ''}`}
            key={turn.id}
          >
            <div className="transcript-meta">
              <span>{turn.speaker === 'bot' ? 'CallPulse assistant' : 'Customer'}</span>
              <span className="transcript-time font-mono text-xs tabular-nums">{turn.timestampSec.toFixed(1)}s</span>
            </div>
            <div className="my-2 text-[15px] leading-relaxed">
              {turn.asrWithKeyterms ? (rescue ? turn.asrWithKeyterms : turn.asrRawWithoutKeyterms) : turn.text}
            </div>
            {turn.asrWithKeyterms && (
              <label className="flex items-center gap-2 text-[11px] text-gray-500">
                <input type="checkbox" checked={rescue} onChange={() => setRescue(!rescue)} />
                {rescue ? 'Keyterm-assisted transcript' : 'Raw speech recognition'}
              </label>
            )}
            {turn.isFailureTurn && <p className="mb-0 mt-2 text-xs font-medium text-rose-700">{turn.failureNote}</p>}
          </section>
        ))}
      </article>

      <article>
        <div className="eyebrow">Quality score</div>
        <div className="mb-5 flex items-end gap-2">
          <h1 className="tabular-nums">{call.qaScore}</h1><span className="mb-1 text-sm text-gray-400">/ 100</span>
        </div>
        {Object.values(call.rubric).map((value, index) => (
          <div className="my-4" key={index}>
            <div className="mb-2 flex justify-between text-xs"><span className="text-gray-600">{['Resolution', 'Script adherence', 'Turn-taking', 'Objection handling'][index]}</span><strong className="tabular-nums">{value}</strong></div>
            <progress className="block w-full" value={value} max={100} />
          </div>
        ))}
        <div className="my-5 flex flex-wrap gap-1.5">{call.tags.map(tag => <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-medium text-gray-600" key={tag}>{tag}</span>)}</div>
        <div className="border-t border-gray-100 pt-4">
          <div className="eyebrow">What happened</div>
          <p className="mt-2 text-xs leading-6">{call.rootCauseSummary}</p>
        </div>
      </article>
    </div>
  )
}
