'use client'

import dynamic from 'next/dynamic'

// Dynamically import the Game component to avoid SSR issues with Three.js
const Game = dynamic(
  () => import('@/components/game/Game').then(mod => mod.Game),
  { 
    ssr: false,
    loading: () => (
      <div className="w-full h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-foreground">Loading Game...</h2>
          <p className="text-muted-foreground mt-2">Preparing Battle Zone</p>
        </div>
      </div>
    )
  }
)

export default function HomePage() {
  return <Game />
}
