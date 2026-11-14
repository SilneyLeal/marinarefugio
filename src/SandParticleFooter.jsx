import React, { useEffect, useRef } from 'react'

/**
 * SandParticleFooter — Efeito interativo inspirado em https://unitedcarriers.com/
 * Renderiza o nome "MARINA REFÚGIO" (ou o texto configurado no painel) formado por milhares
 * de grãos de areia dourada e brisa do Guaíba. Quando o mouse (ou o toque no celular) passa por cima,
 * os grãos se espalham fisicamente como areia ao vento e retornam suavemente ao lugar.
 */
export default function SandParticleFooter({
  text = 'MARINA REFÚGIO',
  subtitle = 'PASSE O MOUSE OU TOQUE NAS AREIAS DO GUAÍBA',
}) {
  const canvasRef = useRef(null)
  const containerRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return

    let animationFrameId = null
    let particles = []
    let width = 0
    let height = 0

    const pointer = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      lastX: -9999,
      lastY: -9999,
      radius: 105,
      active: false,
    }

    // Paleta de grãos de areia da orla do Guaíba + brilho do pôr do sol + gotas de água
    const sandPalette = [
      '#F6F5F0', // Areia clara
      '#EFE6D5', // Areia dourada suave
      '#E6D2A8', // Areia quente
      '#FFDD00', // Sol dourado (#FFDD00 oficial)
      '#F7C948', // Âmbar pôr do sol
      '#38BDF8', // Brilho d'água suave
      '#00A6DF', // Azul claro oficial (#00A6DF)
    ]

    const buildParticles = () => {
      const rect = container.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = Math.max(320, Math.floor(rect.width))
      height = width < 640 ? 150 : width < 1024 ? 210 : 260

      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`

      // Offscreen canvas in logical pixels for crisp sampling
      const offscreen = document.createElement('canvas')
      offscreen.width = width
      offscreen.height = height
      const offCtx = offscreen.getContext('2d', { willReadFrequently: true })
      if (!offCtx) return

      offCtx.clearRect(0, 0, width, height)
      const displayStr = (text || 'MARINA REFÚGIO').toUpperCase()

      // Ajusta automaticamente o tamanho da fonte para ocupar ~92% da largura do rodapé
      let fontSize = Math.floor(width / (displayStr.length * 0.62))
      fontSize = Math.max(38, Math.min(fontSize, 175))

      offCtx.font = `900 ${fontSize}px "Plus Jakarta Sans", "Manrope", sans-serif`
      let measured = offCtx.measureText(displayStr).width
      if (measured > width * 0.92) {
        fontSize = Math.floor(fontSize * ((width * 0.92) / measured))
        offCtx.font = `900 ${fontSize}px "Plus Jakarta Sans", "Manrope", sans-serif`
      }

      offCtx.textAlign = 'center'
      offCtx.textBaseline = 'middle'
      offCtx.fillStyle = '#FFFFFF'
      offCtx.fillText(displayStr, width / 2, height * 0.54)

      const imgData = offCtx.getImageData(0, 0, width, height).data
      const step = width < 640 ? 3 : 4
      const nextParticles = []

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const alpha = imgData[(y * width + x) * 4 + 3]
          if (alpha > 110) {
            // Adiciona levíssimo jitter orgânico para parecer grãos reais de areia
            const jx = x + (Math.random() - 0.5) * 1.6
            const jy = y + (Math.random() - 0.5) * 1.6
            // 85% tons de areia/sol, 15% brilhos de água azul
            const colorIdx =
              Math.random() < 0.86
                ? Math.floor(Math.random() * 5)
                : 5 + Math.floor(Math.random() * 2)

            nextParticles.push({
              x: jx + (Math.random() - 0.5) * 35,
              y: jy + (Math.random() - 0.5) * 35,
              hx: jx,
              hy: jy,
              vx: 0,
              vy: 0,
              size: (Math.random() * 1.35 + 1.1) * dpr,
              color: sandPalette[colorIdx],
              friction: 0.84 + Math.random() * 0.06,
              ease: 0.045 + Math.random() * 0.045,
              seed: Math.random() * Math.PI * 2,
            })
          }
        }
      }

      particles = nextParticles
    }

    buildParticles()

    let time = 0
    const render = () => {
      time += 0.025
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const radius = (width < 640 ? 68 : pointer.radius) * dpr
      const radiusSq = radius * radius
      const px = pointer.x * dpr
      const py = pointer.y * dpr

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        const hx = p.hx * dpr
        const hy = p.hy * dpr
        const curX = p.x * dpr
        const curY = p.y * dpr

        const dx = curX - px
        const dy = curY - py
        const distSq = dx * dx + dy * dy

        if (pointer.active && distSq < radiusSq && distSq > 0.001) {
          const dist = Math.sqrt(distSq)
          const force = (radius - dist) / radius
          const angle = Math.atan2(dy, dx)
          // Espalhamento orgânico como areia soprada (repulsão + turbilhão lateral sutil + inércia do mouse)
          const swirl = (Math.sin(p.seed + time * 3) * 0.45)
          const pushPower = (force * force * 16 + 2.2)
          p.vx += Math.cos(angle + swirl) * pushPower + pointer.vx * 0.14
          p.vy += Math.sin(angle + swirl) * pushPower + pointer.vy * 0.14 - force * 1.8
        }

        // Força elástica de retorno ao ponto original (home)
        p.vx += (p.hx - p.x) * p.ease
        p.vy += (p.hy - p.y) * p.ease

        // Atrito da areia
        p.vx *= p.friction
        p.vy *= p.friction

        p.x += p.vx
        p.y += p.vy

        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(p.x * dpr, p.y * dpr, p.size, 0, Math.PI * 2)
        ctx.fill()
      }

      // Decai velocidade do ponteiro
      pointer.vx *= 0.8
      pointer.vy *= 0.8

      animationFrameId = requestAnimationFrame(render)
    }

    animationFrameId = requestAnimationFrame(render)

    const updatePointer = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect()
      const nx = clientX - rect.left
      const ny = clientY - rect.top
      if (pointer.lastX !== -9999) {
        pointer.vx = Math.max(-25, Math.min(25, nx - pointer.lastX))
        pointer.vy = Math.max(-25, Math.min(25, ny - pointer.lastY))
      }
      pointer.x = nx
      pointer.y = ny
      pointer.lastX = nx
      pointer.lastY = ny
      pointer.active = true
    }

    const onMouseMove = (e) => updatePointer(e.clientX, e.clientY)
    const onMouseLeave = () => {
      pointer.active = false
      pointer.x = -9999
      pointer.y = -9999
      pointer.lastX = -9999
      pointer.lastY = -9999
    }
    const onTouchMove = (e) => {
      if (e.touches && e.touches[0]) {
        updatePointer(e.touches[0].clientX, e.touches[0].clientY)
      }
    }

    let resizeTimer = null
    const onResize = () => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(buildParticles, 150)
    }

    canvas.addEventListener('mousemove', onMouseMove)
    canvas.addEventListener('mouseleave', onMouseLeave)
    canvas.addEventListener('touchstart', onTouchMove, { passive: true })
    canvas.addEventListener('touchmove', onTouchMove, { passive: true })
    canvas.addEventListener('touchend', onMouseLeave)
    window.addEventListener('resize', onResize)

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId)
      clearTimeout(resizeTimer)
      canvas.removeEventListener('mousemove', onMouseMove)
      canvas.removeEventListener('mouseleave', onMouseLeave)
      canvas.removeEventListener('touchstart', onTouchMove)
      canvas.removeEventListener('touchmove', onTouchMove)
      canvas.removeEventListener('touchend', onMouseLeave)
      window.removeEventListener('resize', onResize)
    }
  }, [text])

  return (
    <div
      ref={containerRef}
      className="relative w-full pt-6 pb-2 select-none overflow-hidden border-t border-white/10"
    >
      {subtitle && (
        <div className="flex items-center justify-center gap-2 text-[10px] sm:text-xs tracking-[0.24em] uppercase text-[#FFDD00]/80 font-semibold mb-1">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#FFDD00] animate-ping" />
          <span>{subtitle}</span>
        </div>
      )}
      <canvas
        ref={canvasRef}
        className="w-full block cursor-grab active:cursor-grabbing"
        aria-label={text}
      />
    </div>
  )
}

