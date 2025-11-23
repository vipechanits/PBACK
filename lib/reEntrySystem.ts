/**
 * Re-Entry System - Infinity Cycling
 * 100% commission deduction to re-entry wallet
 * Automatic cycle placement with same sponsor
 * Matrix trees per cycle (NO separate binary trees - only bubble count)
 */

export interface ReEntryUser {
  address: string
  sponsor: string
  currentCycle: number
  totalCycles: number
  reEntryWallet: number
  binaryBubbleCount: number // Binary matching count increases per re-entry
  cycleHistory: CycleData[]
  lastReEntryTimestamp: number
}

export interface CycleData {
  cycle: number
  joinTimestamp: number
  binaryBubbleCount: number // Bubble count for this cycle
  matrixLevel: number
  matrixPosition: number
  commissionEarned: number
  commissionDeducted: number
}

export interface ReEntryCycle {
  cycle: number
  startDate: number
  reEntryAmount: number
  matrixTree: Map<string, any> // Only matrix tree per cycle, not binary
  participants: string[]
  totalCommissionDistributed: number
}

/**
 * Calculate re-entry amount from commission wallet
 * Formula: Sum of all earned commissions
 */
export function calculateReEntryAmount(commissionWallet: number): number {
  // User can re-enter once commission wallet reaches 10 USDT minimum
  return commissionWallet >= 10 * 10 ** 6 ? commissionWallet : 0
}

/**
 * Track re-entry user in system
 */
export function initializeReEntryUser(
  address: string,
  sponsor: string,
  currentCycle: number = 1
): ReEntryUser {
  return {
    address,
    sponsor,
    currentCycle,
    totalCycles: 1,
    reEntryWallet: 0,
    binaryBubbleCount: 0,
    cycleHistory: [
      {
        cycle: currentCycle,
        joinTimestamp: Date.now(),
        binaryBubbleCount: 0,
        matrixLevel: 0,
        matrixPosition: 0,
        commissionEarned: 0,
        commissionDeducted: 0,
      },
    ],
    lastReEntryTimestamp: 0,
  }
}

/**
 * Record commission to re-entry wallet (100% deduction)
 */
export function addToReEntryWallet(
  user: ReEntryUser,
  commissionAmount: number
): number {
  user.reEntryWallet += commissionAmount
  const currentCycle = user.cycleHistory[user.cycleHistory.length - 1]
  currentCycle.commissionEarned += commissionAmount
  currentCycle.commissionDeducted += commissionAmount
  return user.reEntryWallet
}

/**
 * Process re-entry - create new cycle, increment binary bubble count
 */
export function processReEntry(user: ReEntryUser, reEntryAmount: number): CycleData {
  if (reEntryAmount < 10 * 10 ** 6) {
    throw new Error('Insufficient re-entry amount (minimum 10 USDT)')
  }

  // Deduct from re-entry wallet
  user.reEntryWallet -= reEntryAmount

  // Increment cycle
  const newCycle = user.currentCycle + 1
  user.currentCycle = newCycle
  user.totalCycles = newCycle
  user.lastReEntryTimestamp = Date.now()

  // Increment binary bubble count (no new tree, only count increase)
  user.binaryBubbleCount += 1

  // Create new cycle entry
  const cycleData: CycleData = {
    cycle: newCycle,
    joinTimestamp: Date.now(),
    binaryBubbleCount: user.binaryBubbleCount,
    matrixLevel: 0,
    matrixPosition: 0,
    commissionEarned: 0,
    commissionDeducted: 0,
  }

  user.cycleHistory.push(cycleData)
  return cycleData
}

/**
 * Get user's current cycle info
 */
export function getCurrentCycleInfo(user: ReEntryUser): CycleData {
  if (user.cycleHistory.length === 0) {
    throw new Error('No cycle history')
  }
  return user.cycleHistory[user.cycleHistory.length - 1]
}

/**
 * Get total commissions earned across all cycles
 */
export function getTotalCommissionsEarned(user: ReEntryUser): number {
  return user.cycleHistory.reduce((sum, cycle) => sum + cycle.commissionEarned, 0)
}

/**
 * Get total commissions deducted across all cycles
 */
export function getTotalCommissionsDeducted(user: ReEntryUser): number {
  return user.cycleHistory.reduce((sum, cycle) => sum + cycle.commissionDeducted, 0)
}

/**
 * Format re-entry user info
 */
export function formatReEntryUser(user: ReEntryUser): string {
  const current = getCurrentCycleInfo(user)
  return `
RE-ENTRY SYSTEM STATUS
═════════════════════════════════
User: ${user.address.substring(0, 10)}...
Sponsor: ${user.sponsor.substring(0, 10)}...

Cycle Information:
├─ Current Cycle: ${user.currentCycle}
├─ Total Cycles Completed: ${user.totalCycles - 1}
└─ Last Re-entry: ${new Date(user.lastReEntryTimestamp).toLocaleString()}

Re-Entry Wallet:   ${(user.reEntryWallet / 10 ** 6).toFixed(2)} USDT
Eligible for Re-entry: ${calculateReEntryAmount(user.reEntryWallet) > 0 ? 'YES ✓' : 'NO - Need 10 USDT'}

Current Cycle Stats:
├─ Joined: ${new Date(current.joinTimestamp).toLocaleString()}
├─ Commission Earned: ${(current.commissionEarned / 10 ** 6).toFixed(2)} USDT
├─ Commission Deducted: ${(current.commissionDeducted / 10 ** 6).toFixed(2)} USDT
├─ Binary Bubble Count: ${current.binaryBubbleCount} (matching count increases per re-entry)
├─ Matrix Level: ${current.matrixLevel}
└─ Matrix Position: ${current.matrixPosition}

Lifetime Stats:
├─ Total Earned: ${(getTotalCommissionsEarned(user) / 10 ** 6).toFixed(2)} USDT
├─ Total Deducted: ${(getTotalCommissionsDeducted(user) / 10 ** 6).toFixed(2)} USDT
├─ Total Binary Bubble Count: ${user.binaryBubbleCount}
└─ Available in Wallet: ${(user.reEntryWallet / 10 ** 6).toFixed(2)} USDT
  `.trim()
}

/**
 * Create re-entry cycle (matrix tree only, no binary tree)
 */
export function createReEntryCycle(
  cycle: number,
  participants: string[]
): ReEntryCycle {
  return {
    cycle,
    startDate: Date.now(),
    reEntryAmount: 10 * 10 ** 6, // Minimum 10 USDT
    matrixTree: new Map(), // Only matrix tree per cycle
    participants,
    totalCommissionDistributed: 0,
  }
}

/**
 * Get re-entry statistics
 */
export function getReEntryStats(users: Map<string, ReEntryUser>): {
  totalUsers: number
  activeReEntries: number
  totalReEntered: number
  totalWalletBalance: number
  averageWalletBalance: number
} {
  let totalUsers = users.size
  let activeReEntries = 0
  let totalReEntered = 0
  let totalWalletBalance = 0

  for (const [, user] of users) {
    if (user.currentCycle > 1) {
      totalReEntered++
    }
    if (calculateReEntryAmount(user.reEntryWallet) > 0) {
      activeReEntries++
    }
    totalWalletBalance += user.reEntryWallet
  }

  return {
    totalUsers,
    activeReEntries,
    totalReEntered,
    totalWalletBalance,
    averageWalletBalance: totalUsers > 0 ? totalWalletBalance / totalUsers : 0,
  }
}
