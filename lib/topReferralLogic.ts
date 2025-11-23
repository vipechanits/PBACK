/**
 * Top Referral Reward Logic
 * 10% commission for eligible top referrers
 * If no eligible referrer: amount goes to creator/admin
 */

export interface TopReferralData {
  topReferrers: string[] // List of eligible top referrers
  eligibilityThreshold: number // Minimum transactions to qualify
  commissionPercent: number // Always 10%
}

export interface TopRewardDistribution {
  elegibleReferrer: string | null // null if no eligible
  amount: number
  recipientType: 'top_referrer' | 'creator' // Who receives it
  recipientAddress: string // Either top referrer or creator
  timestamp: number
}

/**
 * Determine if user is eligible for top referral reward
 */
export function isEligibleTopReferrer(
  userTransactionCount: number,
  userTotalCommissionEarned: number,
  eligibilityThreshold: number = 10
): boolean {
  // Eligibility criteria:
  // - Minimum transaction count threshold
  // - Active in network
  return userTransactionCount >= eligibilityThreshold && userTotalCommissionEarned > 0
}

/**
 * Calculate top referral amount
 */
export function calculateTopReferralAmount(transactionAmount: number): number {
  return (transactionAmount * 10) / 100 // 10% always
}

/**
 * Distribute top reward: to eligible referrer OR creator
 */
export function distributeTopReward(
  transactionAmount: number,
  topReferrer: string | null,
  creatorAddress: string
): TopRewardDistribution {
  const rewardAmount = calculateTopReferralAmount(transactionAmount)

  if (topReferrer && topReferrer !== '0x0000000000000000000000000000000000000000') {
    // Top referrer is eligible
    return {
      elegibleReferrer: topReferrer,
      amount: rewardAmount,
      recipientType: 'top_referrer',
      recipientAddress: topReferrer,
      timestamp: Date.now(),
    }
  }

  // No eligible top referrer - amount goes to creator/admin
  return {
    elegibleReferrer: null,
    amount: rewardAmount,
    recipientType: 'creator',
    recipientAddress: creatorAddress,
    timestamp: Date.now(),
  }
}

/**
 * Get top referrers from network
 */
export function getTopReferrers(
  users: Map<string, any>,
  topCount: number = 10
): string[] {
  const sorted = Array.from(users.values())
    .filter(u => u.directReferralCount > 0)
    .sort((a, b) => b.totalCommissionsEarned - a.totalCommissionsEarned)
    .slice(0, topCount)

  return sorted.map(u => u.address)
}

/**
 * Format top reward distribution
 */
export function formatTopRewardDistribution(distribution: TopRewardDistribution): string {
  return `
TOP REFERRAL REWARD (10%)
═════════════════════════════════
Amount: ${(distribution.amount / 10 ** 6).toFixed(2)} USDT

Recipient Type: ${distribution.recipientType === 'top_referrer' ? 'Top Referrer' : 'Creator/Admin'}
Recipient: ${distribution.recipientAddress.substring(0, 10)}...

Status: ${
    distribution.recipientType === 'top_referrer'
      ? '✓ Distributed to top referrer'
      : '✓ No eligible referrer - amount to creator'
  }

Timestamp: ${new Date(distribution.timestamp).toLocaleString()}
  `.trim()
}

/**
 * Determine top referral for a user based on network stats
 */
export function determineTopReferralStatus(
  userAddress: string,
  userTransactionCount: number,
  userTotalCommissionEarned: number,
  topReferrers: string[],
  eligibilityThreshold: number = 10
): boolean {
  // User is top referrer if:
  // 1. In top referrers list
  // 2. Meets eligibility threshold
  return (
    topReferrers.includes(userAddress) &&
    isEligibleTopReferrer(userTransactionCount, userTotalCommissionEarned, eligibilityThreshold)
  )
}

/**
 * Calculate total top referral commission that will be distributed
 */
export function calculateTotalTopRewardPool(transactions: number[]): number {
  return transactions.reduce((sum, amount) => sum + (amount * 10) / 100, 0)
}
