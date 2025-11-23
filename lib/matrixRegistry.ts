/**
 * Global Matrix Registry
 * Tracks all users in the matrix, their positions, and levels
 */

export interface RegistryEntry {
  address: string
  sponsor: string | null
  level: number
  position: number
  spotsFilled: number // 0-3 children filled
  totalDownline: number
  joinedAt: number
  commission: number
}

export class MatrixRegistry {
  private registry: Map<string, RegistryEntry> = new Map()
  private levelIndex: Map<number, string[]> = new Map()
  private positionIndex: Map<string, number> = new Map() // level_position -> count

  /**
   * Register user in matrix
   */
  registerUser(entry: RegistryEntry): void {
    this.registry.set(entry.address, entry)

    // Add to level index
    if (!this.levelIndex.has(entry.level)) {
      this.levelIndex.set(entry.level, [])
    }
    this.levelIndex.get(entry.level)!.push(entry.address)

    // Add to position index
    const posKey = `${entry.level}_${entry.position}`
    this.positionIndex.set(posKey, (this.positionIndex.get(posKey) || 0) + 1)
  }

  /**
   * Get user entry
   */
  getUser(address: string): RegistryEntry | undefined {
    return this.registry.get(address)
  }

  /**
   * Get all users at level
   */
  getUsersByLevel(level: number): RegistryEntry[] {
    const addresses = this.levelIndex.get(level) || []
    return addresses.map(addr => this.registry.get(addr)!).filter(Boolean)
  }

  /**
   * Get registry statistics
   */
  getStats(): {
    totalUsers: number
    levelDistribution: Map<number, number>
    totalDownline: number
    averageDownlineSize: number
    maxLevel: number
  } {
    const levelDistribution = new Map<number, number>()
    let totalDownline = 0
    let maxLevel = 0

    for (const [, entry] of this.registry) {
      const count = (levelDistribution.get(entry.level) || 0) + 1
      levelDistribution.set(entry.level, count)
      totalDownline += entry.totalDownline
      maxLevel = Math.max(maxLevel, entry.level)
    }

    return {
      totalUsers: this.registry.size,
      levelDistribution,
      totalDownline,
      averageDownlineSize: this.registry.size > 0 ? totalDownline / this.registry.size : 0,
      maxLevel,
    }
  }

  /**
   * Get 63-spot matrix view (5 levels)
   * Level 1: 1 spot
   * Level 2: 3 spots
   * Level 3: 9 spots
   * Level 4: 27 spots
   * Level 5: 23 spots (to reach 63)
   */
  getMatrixSpotView(): {
    level: number
    totalSpots: number
    filledSpots: number
    availableSpots: number
    users: RegistryEntry[]
  }[] {
    const spotCounts = [1, 3, 9, 27, 23] // Total = 63
    const result = []

    for (let level = 1; level <= 5; level++) {
      const users = this.getUsersByLevel(level)
      const totalSpots = spotCounts[level - 1]
      const filledSpots = users.length
      const availableSpots = totalSpots - filledSpots

      result.push({
        level,
        totalSpots,
        filledSpots,
        availableSpots,
        users,
      })
    }

    return result
  }

  /**
   * Format registry as string
   */
  formatRegistry(): string {
    const stats = this.getStats()

    return `
GLOBAL MATRIX REGISTRY
═════════════════════════════════════
Total Users:        ${stats.totalUsers}
Max Level Reached:  ${stats.maxLevel}

Level Distribution:
${Array.from(stats.levelDistribution.entries())
  .map(([level, count]) => `  Level ${level}: ${count} users`)
  .join('\n')}

Downline Stats:
├─ Total Downline:      ${stats.totalDownline}
└─ Average per User:    ${stats.averageDownlineSize.toFixed(2)}

63-Spot Matrix View:
${this.getMatrixSpotView()
  .map(
    view => `
  Level ${view.level}: ${view.filledSpots}/${view.totalSpots} spots filled (${view.availableSpots} available)
${view.users.map(u => `    • ${u.address.substring(0, 10)}... - ${u.totalDownline} downline`).join('\n')}`
  )
  .join('\n')}
  `.trim()
  }

  /**
   * Get next available spot
   */
  getNextAvailableSpot(): {
    level: number
    position: number
    spotNumber: number
    available: boolean
  } | null {
    const view = this.getMatrixSpotView()
    let spotNumber = 0

    for (const levelView of view) {
      for (let pos = 0; pos < levelView.totalSpots; pos++) {
        spotNumber++
        const isAvailable = pos >= levelView.filledSpots
        if (isAvailable) {
          return {
            level: levelView.level,
            position: pos,
            spotNumber,
            available: true,
          }
        }
      }
    }

    return null
  }

  /**
   * Export all entries
   */
  exportAll(): RegistryEntry[] {
    return Array.from(this.registry.values())
  }
}
