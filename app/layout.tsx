import '@fontsource-variable/inter/index.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import './style.css'

export const metadata = {
  title: 'CallPulse — Voice AI quality assurance',
  description: 'Review voice agent calls, trace failed conversations, and test better scripts for customer support and sales.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>
}