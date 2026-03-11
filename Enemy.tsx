'use client'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RigidBody, CapsuleCollider } from '@react-three/rapier'
import type { RapierRigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import { useGameStore, type Enemy as EnemyType } from '@/lib/game-store'
import { Html } from '@react-three/drei'

interface EnemyProps {
  enemy: EnemyType
}

const ENEMY_SPEED = 3
const ATTACK_RANGE = 3
const ATTACK_DAMAGE = 10
const ATTACK_COOLDOWN = 1500

export function Enemy({ enemy }: EnemyProps) {
  const rigidBodyRef = useRef<RapierRigidBody>(null)
  const lastAttackTime = useRef(0)
  const meshRef = useRef<THREE.Mesh>(null)
  
  const { 
    playerPosition, 
    takeDamage, 
    isGameOver, 
    isPaused, 
    isGameStarted,
    updateEnemyPosition 
  } = useGameStore()

  useFrame(() => {
    if (!rigidBodyRef.current || !enemy.isAlive || isGameOver || isPaused || !isGameStarted) return

    const position = rigidBodyRef.current.translation()
    
    // Calculate direction to player
    const directionToPlayer = new THREE.Vector3(
      playerPosition[0] - position.x,
      0,
      playerPosition[2] - position.z
    )
    
    const distanceToPlayer = directionToPlayer.length()
    directionToPlayer.normalize()
    
    // Move towards player
    if (distanceToPlayer > ATTACK_RANGE) {
      rigidBodyRef.current.setLinvel(
        { 
          x: directionToPlayer.x * ENEMY_SPEED, 
          y: rigidBodyRef.current.linvel().y, 
          z: directionToPlayer.z * ENEMY_SPEED 
        },
        true
      )
    } else {
      // Stop and attack
      rigidBodyRef.current.setLinvel(
        { x: 0, y: rigidBodyRef.current.linvel().y, z: 0 },
        true
      )
      
      // Attack player
      const now = Date.now()
      if (now - lastAttackTime.current > ATTACK_COOLDOWN) {
        takeDamage(ATTACK_DAMAGE)
        lastAttackTime.current = now
      }
    }
    
    // Rotate to face player
    if (meshRef.current) {
      const angle = Math.atan2(directionToPlayer.x, directionToPlayer.z)
      meshRef.current.rotation.y = angle
    }
    
    // Update enemy position in store
    updateEnemyPosition(enemy.id, [position.x, position.y, position.z])
  })

  if (!enemy.isAlive) return null

  const healthPercent = enemy.health / enemy.maxHealth

  return (
    <RigidBody
      ref={rigidBodyRef}
      position={enemy.position}
      enabledRotations={[false, false, false]}
      colliders={false}
      mass={1}
      linearDamping={0.5}
      name={`enemy-${enemy.id}`}
    >
      <CapsuleCollider args={[0.5, 0.3]} />
      <group ref={meshRef}>
        {/* Body */}
        <mesh position={[0, 0.5, 0]} castShadow>
          <capsuleGeometry args={[0.3, 0.8, 8, 16]} />
          <meshStandardMaterial color="#dc2626" roughness={0.4} metalness={0.3} />
        </mesh>
        
        {/* Head */}
        <mesh position={[0, 1.2, 0]} castShadow>
          <sphereGeometry args={[0.25, 16, 16]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.4} metalness={0.3} />
        </mesh>
        
        {/* Eyes */}
        <mesh position={[0.1, 1.25, 0.2]}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshStandardMaterial color="#fef08a" emissive="#fef08a" emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[-0.1, 1.25, 0.2]}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshStandardMaterial color="#fef08a" emissive="#fef08a" emissiveIntensity={0.5} />
        </mesh>
        
        {/* Arms */}
        <mesh position={[0.45, 0.5, 0]} rotation={[0, 0, -0.3]} castShadow>
          <capsuleGeometry args={[0.1, 0.5, 4, 8]} />
          <meshStandardMaterial color="#dc2626" roughness={0.4} metalness={0.3} />
        </mesh>
        <mesh position={[-0.45, 0.5, 0]} rotation={[0, 0, 0.3]} castShadow>
          <capsuleGeometry args={[0.1, 0.5, 4, 8]} />
          <meshStandardMaterial color="#dc2626" roughness={0.4} metalness={0.3} />
        </mesh>
        
        {/* Health bar */}
        <Html position={[0, 1.8, 0]} center>
          <div className="w-16 h-2 bg-muted rounded-full overflow-hidden border border-border">
            <div 
              className="h-full bg-destructive transition-all duration-200"
              style={{ width: `${healthPercent * 100}%` }}
            />
          </div>
        </Html>
      </group>
    </RigidBody>
  )
}
