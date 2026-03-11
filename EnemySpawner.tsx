'use client'

import { useEffect, useRef } from 'react'
import { useGameStore } from '@/lib/game-store'

const SPAWN_INTERVAL = 4000 // 4 seconds
const MAX_ENEMIES = 10
const SPAWN_DISTANCE = 30

export function EnemySpawner() {
  const lastSpawnTime = useRef(0)
  const { 
    enemies, 
    spawnEnemy, 
    isGameStarted, 
    isGameOver, 
    isPaused,
    playerPosition 
  } = useGameStore()

  useEffect(() => {
    if (!isGameStarted || isGameOver || isPaused) return

    const interval = setInterval(() => {
      if (enemies.length >= MAX_ENEMIES) return
      
      const now = Date.now()
      if (now - lastSpawnTime.current < SPAWN_INTERVAL) return
      
      lastSpawnTime.current = now
      
      // Spawn enemy at random position around player
      const angle = Math.random() * Math.PI * 2
      const distance = SPAWN_DISTANCE + Math.random() * 20
      
      const x = playerPosition[0] + Math.cos(angle) * distance
      const z = playerPosition[2] + Math.sin(angle) * distance
      
      // Keep within bounds
      const clampedX = Math.max(-90, Math.min(90, x))
      const clampedZ = Math.max(-90, Math.min(90, z))
      
      spawnEnemy({
        id: `enemy-${Date.now()}-${Math.random()}`,
        position: [clampedX, 1, clampedZ],
        health: 100,
        maxHealth: 100,
        isAlive: true
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [enemies.length, spawnEnemy, isGameStarted, isGameOver, isPaused, playerPosition])

  return null
}
