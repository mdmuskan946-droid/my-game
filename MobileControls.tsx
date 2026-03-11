'use client'

import { useRef, useCallback, useState } from 'react'
import { useGameStore } from '@/lib/game-store'
import { Crosshair } from 'lucide-react'

interface MobileControlsProps {
  onJoystickMove: (x: number, y: number) => void
}

export function MobileControls({ onJoystickMove }: MobileControlsProps) {
  const joystickRef = useRef<HTMLDivElement>(null)
  const [joystickPos, setJoystickPos] = useState({ x: 0, y: 0 })
  const [isActive, setIsActive] = useState(false)
  const touchStartPos = useRef({ x: 0, y: 0 })
  
  const { ammo, shoot, addBullet, reload, isGameOver, isPaused, isGameStarted } = useGameStore()

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (!joystickRef.current) return
    
    const touch = e.touches[0]
    const rect = joystickRef.current.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    
    touchStartPos.current = { x: centerX, y: centerY }
    setIsActive(true)
  }, [])

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isActive) return
    
    const touch = e.touches[0]
    const maxDistance = 40
    
    let dx = touch.clientX - touchStartPos.current.x
    let dy = touch.clientY - touchStartPos.current.y
    
    const distance = Math.sqrt(dx * dx + dy * dy)
    if (distance > maxDistance) {
      dx = (dx / distance) * maxDistance
      dy = (dy / distance) * maxDistance
    }
    
    setJoystickPos({ x: dx, y: dy })
    onJoystickMove(dx / maxDistance, dy / maxDistance)
  }, [isActive, onJoystickMove])

  const handleTouchEnd = useCallback(() => {
    setIsActive(false)
    setJoystickPos({ x: 0, y: 0 })
    onJoystickMove(0, 0)
  }, [onJoystickMove])

  const handleShoot = useCallback(() => {
    if (ammo <= 0 || isGameOver || isPaused || !isGameStarted) return
    shoot()
    // Shooting is handled by the Player component
  }, [ammo, shoot, isGameOver, isPaused, isGameStarted])

  return (
    <div className="fixed inset-0 pointer-events-none z-20 md:hidden">
      {/* Left joystick for movement */}
      <div 
        ref={joystickRef}
        className="absolute bottom-24 left-8 w-32 h-32 pointer-events-auto"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="absolute inset-0 rounded-full bg-muted/30 border-2 border-border/50" />
        <div 
          className="absolute w-16 h-16 rounded-full bg-primary/50 border-2 border-primary left-1/2 top-1/2 transition-transform"
          style={{
            transform: `translate(calc(-50% + ${joystickPos.x}px), calc(-50% + ${joystickPos.y}px))`
          }}
        />
      </div>

      {/* Right side - Shoot button */}
      <div className="absolute bottom-24 right-8 flex flex-col gap-4 pointer-events-auto">
        <button
          className="w-20 h-20 rounded-full bg-destructive/80 border-2 border-destructive flex items-center justify-center active:scale-95 transition-transform"
          onTouchStart={handleShoot}
        >
          <Crosshair className="w-10 h-10 text-destructive-foreground" />
        </button>
        
        {ammo === 0 && (
          <button
            className="w-20 h-10 rounded-full bg-primary/80 border-2 border-primary flex items-center justify-center active:scale-95 transition-transform"
            onTouchStart={() => reload()}
          >
            <span className="text-primary-foreground font-bold text-sm">RELOAD</span>
          </button>
        )}
      </div>

      {/* Instructions */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
        <p className="text-muted-foreground text-xs text-center">
          Use joystick to move • Tap shoot to fire
        </p>
      </div>
    </div>
  )
}
