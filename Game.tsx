'use client'

import { useState, useEffect, useCallback } from 'react'
import { Canvas } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { Sky } from '@react-three/drei'
import { Player } from './Player'
import { Enemy } from './Enemy'
import { Bullet } from './Bullet'
import { GameWorld } from './GameWorld'
import { GameHUD } from './GameHUD'
import { GameMenu } from './GameMenu'
import { EnemySpawner } from './EnemySpawner'
import { MobileControls } from './MobileControls'
import { useGameStore } from '@/lib/game-store'

export function Game() {
  const [isMobile, setIsMobile] = useState(false)
  const [joystickInput, setJoystickInput] = useState({ x: 0, y: 0 })
  
  const { 
    enemies, 
    bullets, 
    isGameStarted, 
    isGameOver, 
    isPaused,
    pauseGame,
    reload
  } = useGameStore()

  // Detect mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768 || 'ontouchstart' in window)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape' && isGameStarted && !isGameOver) {
        pauseGame()
      }
      if (e.code === 'KeyR') {
        reload()
      }
    }
    
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isGameStarted, isGameOver, pauseGame, reload])

  const handleJoystickMove = useCallback((x: number, y: number) => {
    setJoystickInput({ x, y })
  }, [])

  return (
    <div className="w-full h-screen bg-background overflow-hidden">
      <Canvas
        shadows
        camera={{ fov: 75, near: 0.1, far: 1000 }}
        gl={{ antialias: true }}
      >
        {/* Lighting */}
        <ambientLight intensity={0.3} />
        <directionalLight
          position={[50, 100, 50]}
          intensity={1}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-far={200}
          shadow-camera-left={-100}
          shadow-camera-right={100}
          shadow-camera-top={100}
          shadow-camera-bottom={-100}
        />
        
        {/* Sky */}
        <Sky 
          distance={450000} 
          sunPosition={[100, 20, 100]} 
          inclination={0.6}
          azimuth={0.25}
          mieCoefficient={0.005}
          mieDirectionalG={0.8}
          rayleigh={0.5}
          turbidity={10}
        />
        
        {/* Fog for atmosphere */}
        <fog attach="fog" args={['#1a1a2e', 30, 150]} />
        
        <Physics gravity={[0, -20, 0]}>
          {isGameStarted && !isGameOver && (
            <>
              <Player joystickInput={joystickInput} isMobile={isMobile} />
              
              {enemies.map(enemy => (
                <Enemy key={enemy.id} enemy={enemy} />
              ))}
              
              {bullets.map(bullet => (
                <Bullet key={bullet.id} bullet={bullet} />
              ))}
            </>
          )}
          
          <GameWorld />
        </Physics>
      </Canvas>
      
      {/* HUD */}
      {isGameStarted && !isGameOver && !isPaused && <GameHUD />}
      
      {/* Mobile Controls */}
      {isMobile && isGameStarted && !isGameOver && !isPaused && (
        <MobileControls onJoystickMove={handleJoystickMove} />
      )}
      
      {/* Menu screens */}
      <GameMenu />
      
      {/* Enemy Spawner */}
      <EnemySpawner />
    </div>
  )
}
