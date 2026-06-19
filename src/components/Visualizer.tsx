'use client'

import React, { useRef, useEffect } from 'react'

interface VisualizerProps {
  analyser: AnalyserNode | null
}

export default function Visualizer({ analyser }: VisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!analyser || !canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set buffer size
    analyser.fftSize = 256
    const bufferLength = analyser.frequencyBinCount
    const dataArray = new Uint8Array(bufferLength)

    let animationId: number

    const draw = () => {
      animationId = requestAnimationFrame(draw)

      analyser.getByteTimeDomainData(dataArray)

      // Render dark background with tail fade
      ctx.fillStyle = 'rgba(13, 13, 13, 0.28)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Draw oscilloscope grid overlay
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.05)'
      ctx.lineWidth = 0.5

      for (let y = 0; y < canvas.height; y += 20) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(canvas.width, y)
        ctx.stroke()
      }

      for (let x = 0; x < canvas.width; x += 40) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, canvas.height)
        ctx.stroke()
      }

      // Draw golden waveform
      ctx.lineWidth = 2
      ctx.strokeStyle = '#D4AF37'
      ctx.shadowBlur = 12
      ctx.shadowColor = 'rgba(212, 175, 55, 0.8)'
      ctx.beginPath()

      const sliceWidth = canvas.width / bufferLength
      let x = 0

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0
        const y = (v * canvas.height) / 2

        if (i === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }

        x += sliceWidth
      }

      ctx.lineTo(canvas.width, canvas.height / 2)
      ctx.stroke()

      // Reset shadows
      ctx.shadowBlur = 0
    }

    draw()

    return () => {
      cancelAnimationFrame(animationId)
    }
  }, [analyser])

  return (
    <div className="relative border border-antique-gold/25 bg-antique-black p-2.5 max-w-lg mx-auto w-full shadow-[0_0_20px_rgba(212,175,55,0.06)]">
      {/* Corner Filigrees */}
      <div className="ornate-corner ornate-corner-tl" />
      <div className="ornate-corner ornate-corner-tr" />
      <div className="ornate-corner ornate-corner-bl" />
      <div className="ornate-corner ornate-corner-br" />

      {/* Label */}
      <div className="absolute top-1 right-5 text-[8px] tracking-[0.2em] font-serif text-antique-gold/50 pointer-events-none select-none">
        HARMONIC RESONANCE
      </div>

      <canvas
        ref={canvasRef}
        width={400}
        height={85}
        className="w-full h-[85px] bg-antique-black/90 border border-antique-gold/10"
      />
    </div>
  )
}
