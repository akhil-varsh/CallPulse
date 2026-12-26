import { useEffect, useRef, type RefObject } from 'react'
import { createRing } from './voiceRing'

export default function VoiceVisualizer({ analyser }: {
  analyser: RefObject<AnalyserNode | null>
}) {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const surface = canvas.current
    const ctx = surface?.getContext('2d')
    if (!surface || !ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const draw = createRing(ctx)
    const bins = new Uint8Array(256)
    let visible = false
    let frame = 0
    let previous = 0
    let elapsed = 0
    let x = 0, y = 0, targetX = 0, targetY = 0
    let voice = 0

    function animate(now: number) {
      frame = requestAnimationFrame(animate)
      const delta = now - previous
      if (delta < 1000/45) return
      previous = now
      const dt = Math.min(delta/1000, .06)
      const ease = 1 - Math.exp(-dt*5)
      x += (targetX-x)*ease
      y += (targetY-y)*ease

      const node = analyser.current
      let volume = 0
      if (node) {
        node.getByteFrequencyData(bins)
        // Speech energy and individual frequency bands drive different motions.
        for (let i=2; i<42; i++) volume += bins[i]
        volume = Math.min(1, volume / (40*165))
      }
      voice += (volume-voice)*(1-Math.exp(-dt*(volume>voice ? 18 : 6)))
      elapsed += dt*(1+voice*.85)
      draw(elapsed, x, y, voice, bins)
    }

    function update() {
      cancelAnimationFrame(frame)
      if (!visible || document.hidden || reduced.matches) return
      previous = performance.now()
      frame = requestAnimationFrame(animate)
    }

    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    const size = new ResizeObserver(([entry]) => {
      const pixels = Math.min(1200, Math.round(entry.contentRect.width * Math.min(2, window.devicePixelRatio)))
      surface.width = surface.height = pixels
      if (!reduced.matches) draw(elapsed, x, y, voice, bins)
      surface.dataset.ready = 'true'
    })
    function steer(e: PointerEvent) {
      if (e.pointerType === 'touch') return
      const rect = surface!.getBoundingClientRect()
      targetX = 2*(e.clientX-rect.left)/rect.width-1
      targetY = 1-2*(e.clientY-rect.top)/rect.height
    }
    function reset() { targetX = targetY = 0 }

    viewport.observe(surface)
    size.observe(surface)
    reduced.addEventListener('change', update)
    document.addEventListener('visibilitychange', update)
    surface.addEventListener('pointermove', steer)
    surface.addEventListener('pointerleave', reset)
    return () => {
      cancelAnimationFrame(frame)
      viewport.disconnect()
      size.disconnect()
      reduced.removeEventListener('change', update)
      document.removeEventListener('visibilitychange', update)
      surface.removeEventListener('pointermove', steer)
      surface.removeEventListener('pointerleave', reset)
    }
  }, [analyser])

  return <div className="voice-ring" aria-hidden="true">
    <canvas ref={canvas} width="1000" height="1000"/>
  </div>
}
