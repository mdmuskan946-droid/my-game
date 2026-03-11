import { create } from 'zustand'

export interface Enemy {
  id: string
  position: [number, number, number]
  health: number
  maxHealth: number
  isAlive: boolean
}

export interface Bullet {
  id: string
  position: [number, number, number]
  direction: [number, number, number]
  createdAt: number
}

interface GameState {
  // Player state
  playerHealth: number
  maxPlayerHealth: number
  ammo: number
  maxAmmo: number
  score: number
  kills: number
  isGameOver: boolean
  isGameStarted: boolean
  isPaused: boolean
  
  // Enemies
  enemies: Enemy[]
  
  // Bullets
  bullets: Bullet[]
  
  // Player position for minimap
  playerPosition: [number, number, number]
  playerRotation: number
  
  // Actions
  startGame: () => void
  pauseGame: () => void
  resumeGame: () => void
  restartGame: () => void
  takeDamage: (amount: number) => void
  heal: (amount: number) => void
  shoot: () => void
  reload: () => void
  addKill: () => void
  setPlayerPosition: (position: [number, number, number]) => void
  setPlayerRotation: (rotation: number) => void
  spawnEnemy: (enemy: Enemy) => void
  damageEnemy: (enemyId: string, damage: number) => void
  removeEnemy: (enemyId: string) => void
  addBullet: (bullet: Bullet) => void
  removeBullet: (bulletId: string) => void
  updateEnemyPosition: (enemyId: string, position: [number, number, number]) => void
}

export const useGameStore = create<GameState>((set, get) => ({
  // Initial state
  playerHealth: 100,
  maxPlayerHealth: 100,
  ammo: 30,
  maxAmmo: 30,
  score: 0,
  kills: 0,
  isGameOver: false,
  isGameStarted: false,
  isPaused: false,
  enemies: [],
  bullets: [],
  playerPosition: [0, 1, 0],
  playerRotation: 0,
  
  // Actions
  startGame: () => set({
    isGameStarted: true,
    isGameOver: false,
    isPaused: false,
    playerHealth: 100,
    ammo: 30,
    score: 0,
    kills: 0,
    enemies: [],
    bullets: [],
    playerPosition: [0, 1, 0],
  }),
  
  pauseGame: () => set({ isPaused: true }),
  
  resumeGame: () => set({ isPaused: false }),
  
  restartGame: () => {
    set({
      isGameStarted: true,
      isGameOver: false,
      isPaused: false,
      playerHealth: 100,
      ammo: 30,
      score: 0,
      kills: 0,
      enemies: [],
      bullets: [],
      playerPosition: [0, 1, 0],
    })
  },
  
  takeDamage: (amount: number) => {
    const currentHealth = get().playerHealth
    const newHealth = Math.max(0, currentHealth - amount)
    set({ playerHealth: newHealth })
    if (newHealth <= 0) {
      set({ isGameOver: true })
    }
  },
  
  heal: (amount: number) => {
    const { playerHealth, maxPlayerHealth } = get()
    set({ playerHealth: Math.min(maxPlayerHealth, playerHealth + amount) })
  },
  
  shoot: () => {
    const { ammo } = get()
    if (ammo > 0) {
      set({ ammo: ammo - 1 })
    }
  },
  
  reload: () => set({ ammo: get().maxAmmo }),
  
  addKill: () => {
    const { kills, score } = get()
    set({ kills: kills + 1, score: score + 100 })
  },
  
  setPlayerPosition: (position: [number, number, number]) => set({ playerPosition: position }),
  
  setPlayerRotation: (rotation: number) => set({ playerRotation: rotation }),
  
  spawnEnemy: (enemy: Enemy) => set((state) => ({ enemies: [...state.enemies, enemy] })),
  
  damageEnemy: (enemyId: string, damage: number) => set((state) => {
    const enemies = state.enemies.map(enemy => {
      if (enemy.id === enemyId) {
        const newHealth = enemy.health - damage
        return {
          ...enemy,
          health: newHealth,
          isAlive: newHealth > 0
        }
      }
      return enemy
    })
    return { enemies }
  }),
  
  removeEnemy: (enemyId: string) => set((state) => ({
    enemies: state.enemies.filter(enemy => enemy.id !== enemyId)
  })),
  
  addBullet: (bullet: Bullet) => set((state) => ({
    bullets: [...state.bullets, bullet]
  })),
  
  removeBullet: (bulletId: string) => set((state) => ({
    bullets: state.bullets.filter(bullet => bullet.id !== bulletId)
  })),
  
  updateEnemyPosition: (enemyId: string, position: [number, number, number]) => set((state) => ({
    enemies: state.enemies.map(enemy => 
      enemy.id === enemyId ? { ...enemy, position } : enemy
    )
  })),
}))
