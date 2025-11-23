/**
 * Matrix Commission Distribution
 * 5-Level Matrix: 10% per level = 50% total
 * Distributes commission to all upline members up to 5 levels
 */

export interface MatrixCommissionBreakdown {
  totalAmount: number
  level1Commission: number
  level2Commission: number
  level3Commission: number
  level4Commission: number
  level5Commission: number
  totalCommission: number
  recipients: {
    level: number
    address: string
    amount: number
  }[]
}

export interface LevelDistribution {
  level: number
  percentage: number
  amount: number
}

/**
 * Calculate 5-level matrix commission distribution
 * 10% per level across 5 levels = 50% total
 */
export function calculateMatrixCommission(
  transactionAmount: number,
  uplineAddresses: string[] // [level1, level2, level3, level4, level5, ...]
): MatrixCommissionBreakdown {
  // Commission percentages per level
  const levelPercentages = [10, 10, 10, 10, 10] // 10% per level, max 5 levels

  const breakdown: MatrixCommissionBreakdown = {
    totalAmount: transactionAmount,
    level1Commission: 0,
    level2Commission: 0,
    level3Commission: 0,
    level4Commission: 0,
    level5Commission: 0,
    totalCommission: 0,
    recipients: [],
  }

  // Calculate commission for each level
  for (let level = 0; level < 5; level++) {
    if (level >= uplineAddresses.length) break

    const address = uplineAddresses[level]
    const percentage = levelPercentages[level]
    const amount = (transactionAmount * percentage) / 100

    breakdown.recipients.push({
      level: level + 1,
      address,
      amount,
    })

    breakdown.totalCommission += amount

    // Update level-specific values
    switch (level) {
      case 0:
        breakdown.level1Commission = amount
        break
      case 1:
        breakdown.level2Commission = amount
        break
      case 2:
        breakdown.level3Commission = amount
        break
      case 3:
        breakdown.level4Commission = amount
        break
      case 4:
        breakdown.level5Commission = amount
        break
    }
  }

  return breakdown
}

/**
 * Format matrix commission breakdown
 */
export function formatMatrixCommission(breakdown: MatrixCommissionBreakdown): string {
  return `
MATRIX COMMISSION DISTRIBUTION (5-LEVEL)
════════════════════════════════════════
Transaction Amount:  ${breakdown.totalAmount.toFixed(2)} USDT

Per Level (10% each):
├─ Level 1 (10%):     ${breakdown.level1Commission.toFixed(2)} USDT
├─ Level 2 (10%):     ${breakdown.level2Commission.toFixed(2)} USDT
├─ Level 3 (10%):     ${breakdown.level3Commission.toFixed(2)} USDT
├─ Level 4 (10%):     ${breakdown.level4Commission.toFixed(2)} USDT
└─ Level 5 (10%):     ${breakdown.level5Commission.toFixed(2)} USDT

Total Distributed:   ${breakdown.totalCommission.toFixed(2)} USDT (50%)

Recipients:
${breakdown.recipients.map(r => `  ${r.level}. ${r.address.substring(0, 10)}... - ${r.amount.toFixed(2)} USDT`).join('\n')}
  `.trim()
}

/**
 * Calculate total matrix commission available
 */
export function calculateTotalMatrixCommission(
  transactionAmount: number,
  uplineCount: number
): number {
  // Up to 5 levels, 10% each
  const levels = Math.min(uplineCount, 5)
  return (transactionAmount * 10 * levels) / 100
}

/**
 * Get level distributions
 */
export function getLevelDistributions(transactionAmount: number): LevelDistribution[] {
  return [
    { level: 1, percentage: 10, amount: (transactionAmount * 10) / 100 },
    { level: 2, percentage: 10, amount: (transactionAmount * 10) / 100 },
    { level: 3, percentage: 10, amount: (transactionAmount * 10) / 100 },
    { level: 4, percentage: 10, amount: (transactionAmount * 10) / 100 },
    { level: 5, percentage: 10, amount: (transactionAmount * 10) / 100 },
  ]
}

/**
 * Calculate matrix commission summary
 */
export function getCommissionSummary(transactionAmount: number): {
  totalAmount: number
  matrixPercentage: number
  matrixCommission: number
  maxRecipients: number
  perLevelAmount: number
} {
  const matrixPercentage = 50 // Matrix is 50% of total commissions
  const matrixCommission = (transactionAmount * matrixPercentage) / 100
  const perLevelAmount = matrixCommission / 5 // Divided among 5 levels

  return {
    totalAmount: transactionAmount,
    matrixPercentage,
    matrixCommission,
    maxRecipients: 5,
    perLevelAmount,
  }
}
