'use client'

import { useMemo } from 'react'
import { RigidBody } from '@react-three/rapier'
import * as THREE from 'three'

// Procedurally generate buildings
function Building({ position, size }: { position: [number, number, number], size: [number, number, number] }) {
  const [width, height, depth] = size
  const windowRows = Math.floor(height / 1.5)
  const windowCols = Math.floor(width / 1.2)
  
  return (
    <RigidBody type="fixed" position={position} colliders="cuboid">
      <mesh castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial color="#374151" roughness={0.8} metalness={0.2} />
      </mesh>
      
      {/* Windows */}
      {Array.from({ length: windowRows }).map((_, row) => 
        Array.from({ length: windowCols }).map((_, col) => {
          const isLit = Math.random() > 0.4
          return (
            <mesh 
              key={`window-${row}-${col}`}
              position={[
                -width/2 + 0.6 + col * 1.2,
                -height/2 + 1 + row * 1.5,
                depth/2 + 0.01
              ]}
            >
              <planeGeometry args={[0.6, 0.9]} />
              <meshStandardMaterial 
                color={isLit ? "#fef3c7" : "#1f2937"} 
                emissive={isLit ? "#fef3c7" : "#000000"}
                emissiveIntensity={isLit ? 0.3 : 0}
              />
            </mesh>
          )
        })
      )}
    </RigidBody>
  )
}

// Ground
function Ground() {
  return (
    <RigidBody type="fixed" colliders="cuboid">
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#1f2937" roughness={0.9} />
      </mesh>
    </RigidBody>
  )
}

// Roads
function Roads() {
  return (
    <group>
      {/* Main horizontal road */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[200, 8]} />
        <meshStandardMaterial color="#374151" roughness={0.8} />
      </mesh>
      
      {/* Main vertical road */}
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.01, 0]}>
        <planeGeometry args={[200, 8]} />
        <meshStandardMaterial color="#374151" roughness={0.8} />
      </mesh>
      
      {/* Road markings */}
      {Array.from({ length: 20 }).map((_, i) => (
        <mesh key={`marking-h-${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[-95 + i * 10, 0.02, 0]}>
          <planeGeometry args={[4, 0.3]} />
          <meshStandardMaterial color="#fbbf24" />
        </mesh>
      ))}
      {Array.from({ length: 20 }).map((_, i) => (
        <mesh key={`marking-v-${i}`} rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.02, -95 + i * 10]}>
          <planeGeometry args={[4, 0.3]} />
          <meshStandardMaterial color="#fbbf24" />
        </mesh>
      ))}
    </group>
  )
}

// Barriers and cover objects
function Barriers() {
  const barriers = useMemo(() => {
    const items: { position: [number, number, number], rotation: number }[] = []
    
    // Generate random barriers
    for (let i = 0; i < 30; i++) {
      const x = (Math.random() - 0.5) * 80
      const z = (Math.random() - 0.5) * 80
      
      // Avoid center spawn area
      if (Math.abs(x) < 10 && Math.abs(z) < 10) continue
      
      items.push({
        position: [x, 0.75, z],
        rotation: Math.random() * Math.PI
      })
    }
    
    return items
  }, [])
  
  return (
    <group>
      {barriers.map((barrier, i) => (
        <RigidBody key={i} type="fixed" position={barrier.position} colliders="cuboid">
          <mesh rotation={[0, barrier.rotation, 0]} castShadow receiveShadow>
            <boxGeometry args={[2, 1.5, 0.5]} />
            <meshStandardMaterial color="#4b5563" roughness={0.7} metalness={0.3} />
          </mesh>
        </RigidBody>
      ))}
    </group>
  )
}

// Crates and boxes
function Crates() {
  const crates = useMemo(() => {
    const items: { position: [number, number, number], scale: number }[] = []
    
    for (let i = 0; i < 40; i++) {
      const x = (Math.random() - 0.5) * 90
      const z = (Math.random() - 0.5) * 90
      
      // Avoid center spawn area
      if (Math.abs(x) < 8 && Math.abs(z) < 8) continue
      
      items.push({
        position: [x, 0.5, z],
        scale: 0.7 + Math.random() * 0.6
      })
    }
    
    return items
  }, [])
  
  return (
    <group>
      {crates.map((crate, i) => (
        <RigidBody key={i} type="fixed" position={crate.position} colliders="cuboid">
          <mesh scale={crate.scale} castShadow receiveShadow>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#78350f" roughness={0.9} />
          </mesh>
        </RigidBody>
      ))}
    </group>
  )
}

// Street lights
function StreetLights() {
  const lights = useMemo(() => {
    const items: [number, number, number][] = []
    
    // Lights along roads
    for (let i = -8; i <= 8; i++) {
      if (i === 0) continue
      items.push([i * 10, 0, 5])
      items.push([i * 10, 0, -5])
      items.push([5, 0, i * 10])
      items.push([-5, 0, i * 10])
    }
    
    return items
  }, [])
  
  return (
    <group>
      {lights.map((pos, i) => (
        <group key={i} position={pos}>
          {/* Pole */}
          <mesh position={[0, 3, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.15, 6, 8]} />
            <meshStandardMaterial color="#4b5563" metalness={0.5} roughness={0.5} />
          </mesh>
          
          {/* Light fixture */}
          <mesh position={[0, 6, 0]}>
            <sphereGeometry args={[0.3, 16, 16]} />
            <meshStandardMaterial 
              color="#fef3c7" 
              emissive="#fef3c7" 
              emissiveIntensity={0.5} 
            />
          </mesh>
          
          {/* Point light */}
          <pointLight 
            position={[0, 5.5, 0]} 
            color="#fef3c7" 
            intensity={20} 
            distance={15}
            castShadow
          />
        </group>
      ))}
    </group>
  )
}

export function GameWorld() {
  // Generate buildings
  const buildings = useMemo(() => {
    const items: { position: [number, number, number], size: [number, number, number] }[] = []
    
    // Buildings around the play area
    const gridSize = 6
    const spacing = 20
    
    for (let x = -gridSize; x <= gridSize; x++) {
      for (let z = -gridSize; z <= gridSize; z++) {
        // Skip center area (play zone)
        if (Math.abs(x) <= 2 && Math.abs(z) <= 2) continue
        
        // Skip road areas
        if (x === 0 || z === 0) continue
        
        const height = 8 + Math.random() * 20
        const width = 6 + Math.random() * 4
        const depth = 6 + Math.random() * 4
        
        items.push({
          position: [x * spacing, height / 2, z * spacing],
          size: [width, height, depth]
        })
      }
    }
    
    return items
  }, [])
  
  return (
    <group>
      <Ground />
      <Roads />
      <Barriers />
      <Crates />
      <StreetLights />
      
      {buildings.map((building, i) => (
        <Building key={i} position={building.position} size={building.size} />
      ))}
      
      {/* Boundary walls */}
      <RigidBody type="fixed" position={[0, 5, -100]} colliders="cuboid">
        <mesh>
          <boxGeometry args={[200, 10, 1]} />
          <meshStandardMaterial color="#1f2937" transparent opacity={0.3} />
        </mesh>
      </RigidBody>
      <RigidBody type="fixed" position={[0, 5, 100]} colliders="cuboid">
        <mesh>
          <boxGeometry args={[200, 10, 1]} />
          <meshStandardMaterial color="#1f2937" transparent opacity={0.3} />
        </mesh>
      </RigidBody>
      <RigidBody type="fixed" position={[-100, 5, 0]} colliders="cuboid">
        <mesh>
          <boxGeometry args={[1, 10, 200]} />
          <meshStandardMaterial color="#1f2937" transparent opacity={0.3} />
        </mesh>
      </RigidBody>
      <RigidBody type="fixed" position={[100, 5, 0]} colliders="cuboid">
        <mesh>
          <boxGeometry args={[1, 10, 200]} />
          <meshStandardMaterial color="#1f2937" transparent opacity={0.3} />
        </mesh>
      </RigidBody>
    </group>
  )
}
