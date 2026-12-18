'use client'

import { useEffect, useRef, useCallback } from 'react'
import { useSnowfall } from './SnowfallProvider'

interface Snowflake {
  x: number
  y: number
  radius: number
  speed: number
  sway: number
  opacity: number
}

export function Snowfall() {
  const { enabled } = useSnowfall()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>()
  const snowflakesRef = useRef<Snowflake[]>([])
  const timeRef = useRef(0)
  const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const initSnowflakes = useCallback((width: number, height: number) => {
    const count = Math.min(60, Math.floor((width * height) / 12000))
    snowflakesRef.current = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 1 + Math.random() * 2.5, // 1-3.5px
      speed: 0.2 + Math.random() * 0.6, // 0.2-0.8 px/frame
      sway: 0.3 + Math.random() * 0.4, // 0.3-0.7
      opacity: 0.15 + Math.random() * 0.25, // 0.15-0.4
    }))
  }, [])

  const resize = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dpr = window.devicePixelRatio || 1
    canvas.width = window.innerWidth * dpr
    canvas.height = window.innerHeight * dpr
    canvas.style.width = `${window.innerWidth}px`
    canvas.style.height = `${window.innerHeight}px`
    const ctx = canvas.getContext('2d')
    if (ctx) ctx.scale(dpr, dpr)
    initSnowflakes(window.innerWidth, window.innerHeight)
  }, [initSnowflakes])

  useEffect(() => {
    if (prefersReducedMotion) return
    const canvas = canvasRef.current
    if (!canvas) return

    resize()
    window.addEventListener('resize', resize)

    const animate = () => {
      if (!enabled) {
        animationRef.current = requestAnimationFrame(animate)
        return
      }

      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const width = window.innerWidth
      const height = window.innerHeight
      timeRef.current += 0.016

      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = '#fff'

      snowflakesRef.current.forEach((flake) => {
        flake.y += flake.speed
        flake.x += Math.sin(timeRef.current * flake.sway) * 0.5

        if (flake.y > height + flake.radius) {
          flake.y = -flake.radius
          flake.x = Math.random() * width
        }
        if (flake.x > width + flake.radius) flake.x = -flake.radius
        if (flake.x < -flake.radius) flake.x = width + flake.radius

        ctx.globalAlpha = flake.opacity
        ctx.beginPath()
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2)
        ctx.fill()
      })

      ctx.globalAlpha = 1
      animationRef.current = requestAnimationFrame(animate)
    }

    animationRef.current = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener('resize', resize)
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
    }
  }, [enabled, resize, prefersReducedMotion])

  if (prefersReducedMotion || !enabled) return null

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-10 pointer-events-none select-none"
      aria-hidden="true"
    />
  )
}