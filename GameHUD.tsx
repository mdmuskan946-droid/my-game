'use client'

import { useGameStore } from '@/lib/game-store'
import { Heart, Crosshair, Target, Skull, Zap } from 'lucide-react'

export function GameHUD() {
  const { 
    playerHealth, 
    maxPlayerHealth, 
    ammo, 
    maxAmmo, 
    score, 
    kills,
    enemies,
    playerPosition,
    reload
  } = useGameStore()

  const healthPercent = (playerHealth / maxPlayerHealth) * 100
  const ammoPercent = (ammo / maxAmmo) * 100

  return (
    <div className="fixed inset-0 pointer-events-none z-10">
      {/* Crosshair */}
      <div className="absolute inset-0 flex items-center justify-center">
        <Crosshair className="w-8 h-8 text-primary opacity-80" />
      </div>

      {/* Top bar - Score and Kills */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 flex gap-6">
        <div className="flex items-center gap-2 bg-card/80 backdrop-blur-sm px-4 py-2 rounded-lg border border-border">
          <Target className="w-5 h-5 text-primary" />
          <span className="text-foreground font-bold">{score}</span>
        </div>
        <div className="flex items-center gap-2 bg-card/80 backdrop-blur-sm px-4 py-2 rounded-lg border border-border">
          <Skull className="w-5 h-5 text-accent" />
          <span className="text-foreground font-bold">{kills}</span>
        </div>
      </div>

      {/* Health Bar - Bottom left */}
      <div className="absolute bottom-6 left-6 w-64">
        <div className="flex items-center gap-3 mb-2">
          <Heart className="w-6 h-6 text-destructive" />
          <span className="text-foreground font-bold">{playerHealth}/{maxPlayerHealth}</span>
        </div>
        <div className="h-4 bg-muted rounded-full overflow-hidden border border-border">
          <div 
            className="h-full transition-all duration-200 rounded-full"
            style={{ 
              width: `${healthPercent}%`,
              background: healthPercent > 50 
                ? 'linear-gradient(90deg, #22c55e, #16a34a)' 
                : healthPercent > 25 
                  ? 'linear-gradient(90deg, #f59e0b, #d97706)'
                  : 'linear-gradient(90deg, #ef4444, #dc2626)'
            }}
          />
        </div>
      </div>

      {/* Ammo Counter - Bottom right */}
      <div className="absolute bottom-6 right-6 w-48">
        <div className="flex items-center justify-end gap-3 mb-2">
          <span className="text-foreground font-bold text-xl">{ammo}/{maxAmmo}</span>
          <Zap className="w-6 h-6 text-accent" />
        </div>
        <div className="h-3 bg-muted rounded-full overflow-hidden border border-border">
          <div 
            className="h-full bg-accent transition-all duration-200 rounded-full"
            style={{ width: `${ammoPercent}%` }}
          />
        </div>
        {ammo === 0 && (
          <button 
            onClick={() => reload()}
            className="mt-2 w-full py-2 bg-primary text-primary-foreground rounded-lg font-bold pointer-events-auto hover:bg-primary/90 transition-colors"
          >
            RELOAD [R]
          </button>
        )}
      </div>

      {/* Mini Map - Top right */}
      <div className="absolute top-4 right-4">
        <div className="w-36 h-36 bg-card/80 backdrop-blur-sm rounded-lg border-2 border-border overflow-hidden">
          <div className="relative w-full h-full">
            {/* Map background */}
            <div className="absolute inset-0 bg-muted/50" />
            
            {/* Grid lines */}
            <svg className="absolute inset-0 w-full h-full opacity-30">
              {Array.from({ length: 5 }).map((_, i) => (
                <line 
                  key={`h-${i}`}
                  x1="0" 
                  y1={i * 36} 
                  x2="144" 
                  y2={i * 36} 
                  stroke="currentColor" 
                  strokeWidth="1"
                  className="text-border"
                />
              ))}
              {Array.from({ length: 5 }).map((_, i) => (
                <line 
                  key={`v-${i}`}
                  x1={i * 36} 
                  y1="0" 
                  x2={i * 36} 
                  y2="144" 
                  stroke="currentColor" 
                  strokeWidth="1"
                  className="text-border"
                />
              ))}
            </svg>
            
            {/* Player position */}
            <div 
              className="absolute w-3 h-3 bg-primary rounded-full border-2 border-primary-foreground shadow-lg z-10"
              style={{
                left: `${50 + (playerPosition[0] / 100) * 50}%`,
                top: `${50 + (playerPosition[2] / 100) * 50}%`,
                transform: 'translate(-50%, -50%)'
              }}
            />
            
            {/* Enemy positions */}
            {enemies.filter(e => e.isAlive).map(enemy => (
              <div 
                key={enemy.id}
                className="absolute w-2 h-2 bg-destructive rounded-full"
                style={{
                  left: `${50 + (enemy.position[0] / 100) * 50}%`,
                  top: `${50 + (enemy.position[2] / 100) * 50}%`,
                  transform: 'translate(-50%, -50%)'
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Enemy count */}
      <div className="absolute top-44 right-4">
        <div className="bg-card/80 backdrop-blur-sm px-3 py-2 rounded-lg border border-border">
          <span className="text-muted-foreground text-sm">Enemies: </span>
          <span className="text-destructive font-bold">{enemies.filter(e => e.isAlive).length}</span>
        </div>
      </div>
    </div>
  )
}
