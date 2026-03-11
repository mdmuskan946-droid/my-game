'use client'

import { useGameStore } from '@/lib/game-store'
import { Button } from '@/components/ui/button'
import { Play, RotateCcw, Pause, Target, Skull, Trophy } from 'lucide-react'

export function GameMenu() {
  const { 
    isGameStarted, 
    isGameOver, 
    isPaused, 
    score, 
    kills,
    startGame, 
    restartGame, 
    resumeGame 
  } = useGameStore()

  // Start screen
  if (!isGameStarted) {
    return (
      <div className="fixed inset-0 z-30 flex items-center justify-center bg-background/95 backdrop-blur-sm">
        <div className="text-center max-w-md p-8">
          <h1 className="text-6xl font-bold text-foreground mb-2 tracking-tighter">
            BATTLE<span className="text-primary">ZONE</span>
          </h1>
          <p className="text-muted-foreground mb-8">
            Offline Battle Royale Shooter
          </p>
          
          <div className="space-y-4 mb-8">
            <div className="bg-card p-4 rounded-lg border border-border">
              <h3 className="font-bold text-foreground mb-2">Controls</h3>
              <div className="text-sm text-muted-foreground space-y-1">
                <p><span className="text-primary font-mono">WASD</span> - Move</p>
                <p><span className="text-primary font-mono">Mouse</span> - Look around</p>
                <p><span className="text-primary font-mono">Click</span> - Shoot</p>
                <p><span className="text-primary font-mono">Space</span> - Jump</p>
                <p><span className="text-primary font-mono">R</span> - Reload</p>
              </div>
            </div>
          </div>
          
          <Button 
            size="lg" 
            onClick={startGame}
            className="w-full text-lg gap-2 bg-primary hover:bg-primary/90"
          >
            <Play className="w-5 h-5" />
            START GAME
          </Button>
          
          <p className="text-xs text-muted-foreground mt-4">
            Click anywhere to lock cursor and start playing
          </p>
        </div>
      </div>
    )
  }

  // Game over screen
  if (isGameOver) {
    return (
      <div className="fixed inset-0 z-30 flex items-center justify-center bg-background/90 backdrop-blur-sm">
        <div className="text-center max-w-md p-8">
          <h2 className="text-5xl font-bold text-destructive mb-4">GAME OVER</h2>
          
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-card p-4 rounded-lg border border-border">
              <Trophy className="w-8 h-8 text-accent mx-auto mb-2" />
              <p className="text-2xl font-bold text-foreground">{score}</p>
              <p className="text-sm text-muted-foreground">Score</p>
            </div>
            <div className="bg-card p-4 rounded-lg border border-border">
              <Skull className="w-8 h-8 text-destructive mx-auto mb-2" />
              <p className="text-2xl font-bold text-foreground">{kills}</p>
              <p className="text-sm text-muted-foreground">Kills</p>
            </div>
          </div>
          
          <Button 
            size="lg" 
            onClick={restartGame}
            className="w-full text-lg gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            PLAY AGAIN
          </Button>
        </div>
      </div>
    )
  }

  // Pause screen
  if (isPaused) {
    return (
      <div className="fixed inset-0 z-30 flex items-center justify-center bg-background/80 backdrop-blur-sm">
        <div className="text-center max-w-md p-8">
          <Pause className="w-16 h-16 text-primary mx-auto mb-4" />
          <h2 className="text-4xl font-bold text-foreground mb-8">PAUSED</h2>
          
          <div className="space-y-4">
            <Button 
              size="lg" 
              onClick={resumeGame}
              className="w-full text-lg gap-2"
            >
              <Play className="w-5 h-5" />
              RESUME
            </Button>
            
            <Button 
              size="lg" 
              variant="outline"
              onClick={restartGame}
              className="w-full text-lg gap-2"
            >
              <RotateCcw className="w-5 h-5" />
              RESTART
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return null
}
