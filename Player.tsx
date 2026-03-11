'use client'

import { useRef, useEffect, useCallback } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RigidBody, CapsuleCollider } from '@react-three/rapier'
import type { RapierRigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import { useGameStore } from '@/lib/game-store'

const MOVE_SPEED = 8
const LOOK_SPEED = 0.003
const JUMP_FORCE = 6

interface PlayerProps {
  joystickInput: { x: number; y: number }
  isMobile: boolean
}

export function Player({ joystickInput, isMobile }: PlayerProps) {
  const rigidBodyRef = useRef<RapierRigidBody>(null)
  const { camera } = useThree()
  const moveDirection = useRef({ forward: 0, right: 0 })
  const isJumping = useRef(false)
  const yaw = useRef(0)
  const pitch = useRef(0)
  const isPointerLocked = useRef(false)
  
  const { 
    setPlayerPosition, 
    setPlayerRotation,
    ammo,
    shoot,
    addBullet,
    isGameOver,
    isPaused,
    isGameStarted
  } = useGameStore()

  // Handle keyboard input
  useEffect(() => {
    if (isMobile) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isGameOver || isPaused || !isGameStarted) return
      
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          moveDirection.current.forward = 1
          break
        case 'KeyS':
        case 'ArrowDown':
          moveDirection.current.forward = -1
          break
        case 'KeyA':
        case 'ArrowLeft':
          moveDirection.current.right = -1
          break
        case 'KeyD':
        case 'ArrowRight':
          moveDirection.current.right = 1
          break
        case 'Space':
          if (!isJumping.current) {
            isJumping.current = true
            rigidBodyRef.current?.applyImpulse({ x: 0, y: JUMP_FORCE, z: 0 }, true)
            setTimeout(() => {
              isJumping.current = false
            }, 500)
          }
          break
      }
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          if (moveDirection.current.forward === 1) moveDirection.current.forward = 0
          break
        case 'KeyS':
        case 'ArrowDown':
          if (moveDirection.current.forward === -1) moveDirection.current.forward = 0
          break
        case 'KeyA':
        case 'ArrowLeft':
          if (moveDirection.current.right === -1) moveDirection.current.right = 0
          break
        case 'KeyD':
        case 'ArrowRight':
          if (moveDirection.current.right === 1) moveDirection.current.right = 0
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [isGameOver, isPaused, isGameStarted, isMobile])

  // Handle mouse look
  useEffect(() => {
    if (isMobile) return

    const handleMouseMove = (e: MouseEvent) => {
      if (!isPointerLocked.current || isGameOver || isPaused || !isGameStarted) return
      
      yaw.current -= e.movementX * LOOK_SPEED
      pitch.current -= e.movementY * LOOK_SPEED
      pitch.current = Math.max(-Math.PI / 2 + 0.1, Math.min(Math.PI / 2 - 0.1, pitch.current))
    }

    const handlePointerLockChange = () => {
      isPointerLocked.current = document.pointerLockElement !== null
    }

    const handleClick = () => {
      if (!isPointerLocked.current && isGameStarted && !isGameOver && !isPaused) {
        document.body.requestPointerLock()
      }
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('pointerlockchange', handlePointerLockChange)
    document.addEventListener('click', handleClick)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('pointerlockchange', handlePointerLockChange)
      document.removeEventListener('click', handleClick)
    }
  }, [isGameOver, isPaused, isGameStarted, isMobile])

  // Handle shooting
  const handleShoot = useCallback(() => {
    if (ammo <= 0 || isGameOver || isPaused || !isGameStarted) return
    
    shoot()
    
    // Create bullet
    const direction = new THREE.Vector3(0, 0, -1)
    direction.applyQuaternion(camera.quaternion)
    
    const bulletPos = camera.position.clone()
    bulletPos.add(direction.clone().multiplyScalar(1))
    
    addBullet({
      id: `bullet-${Date.now()}-${Math.random()}`,
      position: [bulletPos.x, bulletPos.y, bulletPos.z],
      direction: [direction.x, direction.y, direction.z],
      createdAt: Date.now()
    })
  }, [ammo, shoot, addBullet, camera, isGameOver, isPaused, isGameStarted])

  // Handle mouse click for shooting
  useEffect(() => {
    if (isMobile) return

    const handleMouseDown = (e: MouseEvent) => {
      if (e.button === 0 && isPointerLocked.current) {
        handleShoot()
      }
    }

    document.addEventListener('mousedown', handleMouseDown)
    return () => document.removeEventListener('mousedown', handleMouseDown)
  }, [handleShoot, isMobile])

  // Update player position and camera each frame
  useFrame(() => {
    if (!rigidBodyRef.current || isGameOver || isPaused || !isGameStarted) return

    const position = rigidBodyRef.current.translation()
    
    // Use joystick input on mobile, keyboard input on desktop
    let moveForward = isMobile ? -joystickInput.y : moveDirection.current.forward
    let moveRight = isMobile ? joystickInput.x : moveDirection.current.right
    
    // Calculate movement direction based on camera rotation
    const forward = new THREE.Vector3(0, 0, -1)
    const right = new THREE.Vector3(1, 0, 0)
    
    forward.applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw.current)
    right.applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw.current)
    
    const velocity = rigidBodyRef.current.linvel()
    
    const moveVector = new THREE.Vector3()
    moveVector.addScaledVector(forward, moveForward * MOVE_SPEED)
    moveVector.addScaledVector(right, moveRight * MOVE_SPEED)
    
    rigidBodyRef.current.setLinvel(
      { x: moveVector.x, y: velocity.y, z: moveVector.z },
      true
    )
    
    // Update camera position
    camera.position.set(position.x, position.y + 0.8, position.z)
    
    // Update camera rotation
    const quaternion = new THREE.Quaternion()
    quaternion.setFromEuler(new THREE.Euler(pitch.current, yaw.current, 0, 'YXZ'))
    camera.quaternion.copy(quaternion)
    
    // Update store
    setPlayerPosition([position.x, position.y, position.z])
    setPlayerRotation(yaw.current)
  })

  return (
    <RigidBody
      ref={rigidBodyRef}
      position={[0, 2, 0]}
      enabledRotations={[false, false, false]}
      colliders={false}
      mass={1}
      linearDamping={0.5}
    >
      <CapsuleCollider args={[0.5, 0.3]} />
    </RigidBody>
  )
}
