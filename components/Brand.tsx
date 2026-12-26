import Link from 'next/link'

export const github = 'https://github.com/akhil-varsh/CallPulse'

export default function Brand() {
  return <Link href="/" className="brand" aria-label="CallPulse home">
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <g transform="skewX(-12) translate(4 0)" stroke="currentColor" strokeWidth="5.3" strokeLinecap="round">
        <path d="M5 18v6M12.5 11v19M20 4v32M27.5 10v18M35 16v6"/>
      </g>
    </svg>
    CallPulse
  </Link>
}