/**
 * Binary Distribution Calculator
 * Direct distribution of 20% commission among matched pairs (NO 50/50 split)
 * 
 * Example: 100 USDT joining amount, 5 pairs matched
 * Total Commission: 100 × 20% = 20 USDT
 * Per Pair: 20 ÷ 5 = 4 USDT each
 */

export interface DistributionResult {
  joiningAmount: number
  commissionPercent: number
  totalCommission: number
  matchedPairs: number
  perPairAmount: number
  userSharePerPair: number
  sponsorSharePerPair: number
}

/**
 * Calculate distribution of commission among matched pairs
 * 
 * @param joiningAmount Joining/transaction amount in USDT
 * @param matchedPairs Number of matched pairs (min left, min right)
 * @param commissionPercent Commission percentage (default 20%)
 * @returns Distribution breakdown with per-pair amount
 */
export function calculateBinaryDistribution(
  joiningAmount: number,
  matchedPairs: number,
  commissionPercent: number = 20
): DistributionResult {
  // Total commission pool
  const totalCommission = (joiningAmount * commissionPercent) / 100

  // Per pair distribution - full commission divided among pairs
  const perPairAmount = matchedPairs > 0 ? totalCommission / matchedPairs : 0

  // Each pair split 50/50: user gets half, sponsor gets half
  const userSharePerPair = perPairAmount / 2
  const sponsorSharePerPair = perPairAmount / 2

  return {
    joiningAmount,
    commissionPercent,
    totalCommission,
    matchedPairs,
    perPairAmount,
    userSharePerPair,
    sponsorSharePerPair,
  }
}

/**
 * Format distribution result as readable string
 */
export function formatDistribution(result: DistributionResult): string {
  return `
BINARY COMMISSION DISTRIBUTION
═══════════════════════════════════
Joining Amount:     ${result.joiningAmount.toFixed(2)} USDT
Commission Rate:    ${result.commissionPercent}%
Total Commission:   ${result.totalCommission.toFixed(2)} USDT

Matched Pairs:      ${result.matchedPairs}

Distribution:
├─ Per Pair Amount:     ${result.perPairAmount.toFixed(2)} USDT
├─ User Share:          ${result.userSharePerPair.toFixed(2)} USDT
└─ Sponsor Share:       ${result.sponsorSharePerPair.toFixed(2)} USDT

Total Distributed:  ${(result.perPairAmount * result.matchedPairs).toFixed(2)} USDT
  `.trim()
}

/**
 * Calculate distribution scenarios for reference
 */
export function calculateDistributionScenarios(
  joiningAmount: number
): Array<{ pairs: number; result: DistributionResult }> {
  const scenarios = [1, 2, 3, 4, 5, 6, 10, 20]
  return scenarios.map(pairs => ({
    pairs,
    result: calculateBinaryDistribution(joiningAmount, pairs),
  }))
}

/**
 * Verify per-pair distribution
 */
export function verifyDistribution(result: DistributionResult): {
  isValid: boolean
  totalVerification: number
  expectedTotal: number
} {
  const totalVerification = result.perPairAmount * result.matchedPairs
  const expectedTotal = result.totalCommission
  const isValid = Math.abs(totalVerification - expectedTotal) < 0.01

  return {
    isValid,
    totalVerification,
    expectedTotal,
  }
}
