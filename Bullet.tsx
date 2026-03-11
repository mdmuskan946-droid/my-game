'use client'

import { useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { RigidBody, BallCollider } from '@react-three/rapier'
import type { RapierRigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import { useGameStore, type Bullet as BulletType } from '@/lib/game-store'

interface BulletProps {
  bullet: BulletType
}

const BULLET_SPEED = 50
const BULLET_LIFETIME = 2000
const BULLET_DAMAGE = 25

export function Bullet({ bullet }: BulletProps) {
  const rigidBodyRef = useRef<RapierRigidBody>(null)
  const { removeBullet, damageEnemy, enemies, addKill, removeEnemy } = useGameStore()

  // Remove bullet after lifetime
  useEffect(() => {
    const timeout = setTimeout(() => {
      removeBullet(bullet.id)
    }, BULLET_LIFETIME)

    return () => clearTimeout(timeout)
  }, [bullet.id, removeBullet])

  // Check for enemy collisions
  useFrame(() => {
    if (!rigidBodyRef.current) return

    const position = rigidBodyRef.current.translation()
    const bulletPos = new THREE.Vector3(position.x, position.y, position.z)

    // Check collision with each enemy
    for (const enemy of enemies) {
      if (!enemy.isAlive) continue

      const enemyPos = new THREE.Vector3(...enemy.position)
      const distance = bulletPos.distanceTo(enemyPos)

      if (distance < 1) {
        // Hit enemy
        damageEnemy(enemy.id, BULLET_DAMAGE)
        removeBullet(bullet.id)

        // Check if enemy died
        const updatedEnemy = enemies.find(e => e.id === enemy.id)
        if (updatedEnemy && updatedEnemy.health - BULLET_DAMAGE <= 0) {
          addKill()
          // Remove enemy after a delay
          setTimeout(() => {
            removeEnemy(enemy.id)
          }, 100)
        }
        break
      }
    }

    // Remove bullet if it goes too far
    if (bulletPos.length() > 100) {
      removeBullet(bullet.id)
    }
  })

  return (
    <RigidBody
      ref={rigidBodyRef}
      position={bullet.position}
      colliders={false}
      gravityScale={0}
      linearVelocity={[
        bullet.direction[0] * BULLET_SPEED,
        bullet.direction[1] * BULLET_SPEED,
        bullet.direction[2] * BULLET_SPEED
      ]}
    >
      <BallCollider args={[0.1]} sensor />
      <mesh castShadow>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial
          color="#fbbf24"
          emissive="#f59e0b"
          emissiveIntensity={2}
        />
      </mesh>
      {/* Bullet trail */}
      <mesh position={[0, 0, 0.2]}>
        <cylinderGeometry args={[0.02, 0.05, 0.3, 8]} rotation={[Math.PI / 2, 0, 0]} />
        <meshStandardMaterial
          color="#f97316"
          emissive="#f97316"
          emissiveIntensity={1}
          transparent
          opacity={0.6}
        />
      </mesh>
    </RigidBody>
  )
}
