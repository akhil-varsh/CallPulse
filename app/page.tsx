import Link from 'next/link'
import { ArrowRight, ArrowUpRight, AudioLines, ChartNoAxesCombined, FlaskConical, Plus } from 'lucide-react'
import Brand, { github } from '@/components/Brand'
import SignalDemo from '@/components/SignalDemo'
import './landing.css'

const tools = [
  { name: 'Call analytics', href: '/dashboard', icon: ChartNoAxesCombined, copy: 'Track outcomes and spot the most common reasons for transfers and drops.' },
  { name: 'Call inspector', href: '/dashboard?call=CP-1028', icon: AudioLines, copy: 'Replay a conversation and jump to the exact turn where it went wrong.' },
  { name: 'Script lab', href: '/dashboard?view=lab', icon: FlaskConical, copy: 'Compare responses and design a test for your next script change.' },
]

const questions = [
  ['Can I try CallPulse without an API key?', 'Yes. Explore ten fictional calls with audio, annotated transcripts, quality scores and saved script examples. Only live analysis and live script generation require API credentials.'],
  ['Can I analyze my own calls?', 'Open the dashboard and choose “Analyze a call” to record or upload a clip of up to 30 seconds. Live analysis sends audio to Sarvam and uses the configured AI provider for scoring. Only use clips you have permission to share. New calls stay in the current workspace until you leave or reload.'],
  ['What goes into the quality score?', 'Each call is assessed on resolution, script adherence, turn-taking and objection handling. Open a call to see its score breakdown alongside the transcript.'],
  ['Does Script lab update my agent automatically?', 'No. It gives you a proposed response, edge cases and a measurable hypothesis. Your team decides what to test and when to roll it out.'],
]

export default function LandingPage() {
  return <div className="landing">
    <header className="mast"><div className="site-header shell">
      <Brand />
      <nav aria-label="Landing page"><a href="#product">Product</a><a href="#how">How it works</a><a href="#faq">FAQ</a></nav>
      <div className="site-actions">
        <a href={github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight /></a>
        <Link href="/dashboard" className="primary">Open app <ArrowUpRight /></Link>
      </div>
    </div></header>
    <main>
      <SignalDemo />
      <section className="features shell" id="product" aria-label="Product features">
        {tools.map(({name, icon: Icon, copy, href}) => <Link key={name} href={href}>
          <Icon className="feature-icon" />
          <h2>{name} <ArrowUpRight /></h2>
          <p>{copy}</p>
        </Link>)}
      </section>
      <section className="story" id="how">
        <div className="shell story-grid">
          <div>
            <div className="mono">How it works</div>
            <h2>One missed digit.<br/>One lost <em>order.</em></h2>
            <p>In this sample call, a shopper gives the correct pincode. The agent hears five digits and asks for the whole address again. By the second attempt, the shopper wants a human.</p>
            <Link href="/dashboard?call=CP-1028">Inspect this call <ArrowRight /></Link>
          </div>
          <div className="example">
            <div className="mono"><AudioLines /> CP-1028 <span>00:15 – 00:34</span></div>
            <div><small>Customer said</small>“Koramangala 4th Block, near Sony World signal, pincode 560<mark>0</mark>34.”</div>
            <div><small>Agent heard</small>“Kora mangal 4th Block, near Sunny World signal, pincode <mark>56034</mark>.”</div>
            <div><small>Try instead</small>“I got five digits. Could you repeat just the six-digit pincode?”</div>
          </div>
        </div>
      </section>
      <section className="faq shell" id="faq">
        <h2>Questions</h2>
        <div>{questions.map(([q,a]) => <details key={q}>
          <summary>{q}<Plus /></summary><p>{a}</p>
        </details>)}</div>
      </section>
    </main>
    <footer className="shell"><Brand/><Link className="primary" href="/dashboard">Open dashboard <ArrowRight /></Link></footer>
  </div>
}
