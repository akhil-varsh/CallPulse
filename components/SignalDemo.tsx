'use client'

import { useRef, useState } from 'react'
import { ArrowRight, Pause, Play } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

export default function SignalDemo() {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const [time, setTime] = useState(0)

  async function toggle() {
    const player = audio.current
    if (!player) return
    if (!player.paused) return player.pause()
    setFailed(false)
    try {
      await player.play()
    } catch {
      setFailed(true)
    }
  }

  return <section className="hero shell">
    <div className="intro">
      <div className="mono"><span className="pulse-dot"/> Voice AI quality assurance</div>
      <h1>Hear what your<br/>AI agents <em>miss.</em></h1>
      <p>CallPulse shows you where voice agents lose customers, why calls break down, and how to fix the script.</p>
      <div className="intro-actions">
        <Link className="primary" href="/dashboard">Explore dashboard <ArrowRight /></Link>
        <button className="secondary" onClick={toggle}>
          {playing ? <Pause fill="currentColor"/> : <Play fill="currentColor"/>}
          {playing ? 'Pause sample' : time > 0 ? 'Resume sample' : 'Play sample call'}
        </button>
      </div>
      {failed && <p role="alert">Audio unavailable. <Link href="/dashboard?call=CP-1028">Read the transcript</Link></p>}
      <audio ref={audio} src="/calls/CP-1028.wav" preload="none"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onTimeUpdate={e => setTime(e.currentTarget.currentTime)}
        onEnded={() => setTime(0)} />
    </div>
    <figure className={playing ? 'signal playing' : 'signal'}>
      <div className="orb">
        <Image src="/signal.webp" alt="" width={1600} height={1600} unoptimized priority />
      </div>
      <i/><i/><i/><i/>
      <figcaption className="mono">
        <span className="levels">{[5,9,15,8,12,5,9].map((h,i) => <b style={{height:h,animationDelay:i*-.14+'s'}} key={i}/>)}</span>
        {playing || time > 0 ? 'CP-1028  /  0:' + String(Math.floor(time)).padStart(2,'0') + ' – 0:47' : 'Fig. 01  —  Voice signal'}
      </figcaption>
    </figure>
  </section>
}