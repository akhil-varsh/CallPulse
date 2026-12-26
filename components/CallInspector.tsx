import { useRef, useState } from 'react'
import { Play } from 'lucide-react'
import { CallRecord } from '@/types/callpulse'
import { Badge } from './CallTable'

export default function CallInspector({ call }: { call: CallRecord }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [missing, setMissing] = useState(false)
  const [rescue, setRescue] = useState(false)
  const [time, setTime] = useState(-1)

  function jump(timestamp: number) {
    const player = audio.current
    if (!player) return
    player.currentTime = timestamp
    player.play().catch(() => setTime(-1))
  }

  return <>
    <div className="call-heading">
      <div>
        <h1>{call.customerName}</h1>
        <p>{call.brand} · {call.workflow} · {call.language}</p>
        <small className="font-mono">{call.id} · {call.durationSec.toFixed(1)}s</small>
      </div>
      <Badge c={call} />
    </div>
    <div className="review">
      <article>
        <h2>Transcript</h2>
        {missing ? <p>Audio unavailable for this call.</p> :
          <audio ref={audio} controls src={call.audioUrl}
            onTimeUpdate={e => setTime(e.currentTarget.currentTime)}
            onError={() => setMissing(true)} />}
        {call.turns.length === 0 && <p>No conversation recorded.</p>}
        {call.turns.map((turn, i) => {
          const active = time >= turn.timestampSec && time < (call.turns[i+1]?.timestampSec ?? call.durationSec)
          return <section className={'turn' + (turn.isFailureTurn ? ' failure' : '') + (active ? ' speaking' : '')} key={turn.id}>
            <div className="turn-meta">
              {turn.speaker === 'bot' ? 'Voice agent' : 'Customer'}
              <button disabled={missing} onClick={() => jump(turn.timestampSec)} aria-label={'Play from '+turn.timestampSec+' seconds'}>
                <Play/> {turn.timestampSec.toFixed(1)}s
              </button>
            </div>
            <div>{turn.asrWithKeyterms ? (rescue ? turn.asrWithKeyterms : turn.asrRawWithoutKeyterms ?? turn.text) : turn.text}</div>
            {turn.asrWithKeyterms && (
              <label>
                <input type="checkbox" checked={rescue} onChange={() => setRescue(!rescue)} />
                Show keyterm-assisted transcript
              </label>
            )}
            {turn.isFailureTurn && <p>{turn.failureNote}</p>}
          </section>
        })}
      </article>
      <article className="score">
        <h2>Quality score</h2>
        <div className="grade">{call.qaScore} <small>/ 100</small></div>
        {Object.entries({resolution:'Resolution', scriptAdherence:'Script adherence', turnTaking:'Turn-taking', objectionHandling:'Objection handling'}).map(([key,label]) => {
          const value = call.rubric[key as keyof typeof call.rubric]
          return <div className="rubric" key={key}>
            <div className="flex justify-between">{label}<strong>{value}</strong></div>
            <progress value={value} max={100} aria-label={label}/>
          </div>
        })}
        <h2>What happened</h2>
        <p>{call.rootCauseSummary}</p>
        <div className="flex flex-wrap gap-2">{call.tags.map(tag => <small key={tag}>{tag}</small>)}</div>
      </article>
    </div>
  </>
}