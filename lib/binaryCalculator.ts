/**
 * Binary Commission Calculator - Team-Wide Matching with Spillover
 * Entire team counting + spillover logic with 50% distribution
 */

export interface MatchingRatio {
  left: number
  right: number
  description: string
}

export interface TeamBinaryCount {
  leftCount: number
  rightCount: number
  leftVolume: number
  rightVolume: number
  matchedPairs: number
  carryForwardVolume: number
  carryForwardSide: 'left' | 'right'
}

export interface TeamMatchingResult {
  teamCount: TeamBinaryCount
  totalMatchedVolume: number
  totalCommission: number
  commissionPerPair: number
  distribution: {
    pairsMatched: number
    percentageDistributed: number
    percentageCarriedForward: number
    carriedForwardAmount: number
  }
  reason: string
}

export const MATCHING_RATIOS: Record<string, MatchingRatio> = {
  '1:1': { left: 1, right: 1, description: '1:1 (Equal)' },
  '2:2': { left: 2, right: 2, description: '2:2 (2x Equal)' },
  '3:3': { left: 3, right: 3, description: '3:3 (3x Equal)' },
  '2:1': { left: 2, right: 1, description: '2:1 (Left Favored)' },
  '1:2': { left: 1, right: 2, description: '1:2 (Right Favored)' },
}

/**
 * Calculate team-wide binary matching with spillover
 * 
 * Example: 6 left, 7 right with 1:1 ratio
 * - 6 pairs matched (min of 6 and 7)
 * - 50% of matched volume distributed among 6 pairs
 * - 1 right carries forward for future matching
 */
export function calculateTeamBinaryMatching(
  leftCount: number,
  rightCount: number,
  leftVolume: number,
  rightVolume: number,
  ratio: MatchingRatio = MATCHING_RATIOS['1:1'],
  commissionPercent: number = 20
): TeamMatchingResult {
  // Calculate matched pairs based on ratio
  const matchedPairs = Math.min(leftCount, rightCount)
  
  // Determine carry forward
  const hasLeftCarryForward = leftCount > rightCount
  const carryForwardSide: 'left' | 'right' = hasLeftCarryForward ? 'left' : 'right'
  const carryForwardCount = Math.abs(leftCount - rightCount)

  // Calculate matched volume (proportional to matched pairs)
  const leftVolumePerPair = leftVolume / Math.max(leftCount, 1)
  const rightVolumePerPair = rightVolume / Math.max(rightCount, 1)
  
  const totalMatchedVolume = matchedPairs * Math.min(leftVolumePerPair, rightVolumePerPair)
  
  // Calculate carry forward volume (remaining volume from unmatched positions)
  let carryForwardVolume = 0
  if (hasLeftCarryForward) {
    carryForwardVolume = carryForwardCount * leftVolumePerPair
  } else if (rightCount > leftCount) {
    carryForwardVolume = carryForwardCount * rightVolumePerPair
  }

  // Calculate total commission (20% of matched volume)
  const totalCommission = (totalMatchedVolume * commissionPercent) / 100

  // Distribute 50% of commission among matched pairs
  const distributedCommission = (totalCommission * 50) / 100
  const commissionPerPair = matchedPairs > 0 ? distributedCommission / matchedPairs : 0

  // 50% is carried in the accumulation
  const accumulatedCommission = (totalCommission * 50) / 100

  return {
    teamCount: {
      leftCount,
      rightCount,
      leftVolume,
      rightVolume,
      matchedPairs,
      carryForwardVolume,
      carryForwardSide,
    },
    totalMatchedVolume,
    totalCommission,
    commissionPerPair,
    distribution: {
      pairsMatched: matchedPairs,
      percentageDistributed: 50,
      percentageCarriedForward: 50,
      carriedForwardAmount: accumulatedCommission,
    },
    reason:
      matchedPairs > 0
        ? `✓ ${matchedPairs} pairs matched | 50% distributed: $${commissionPerPair.toFixed(2)}/pair | 50% carried: $${accumulatedCommission.toFixed(2)} + ${carryForwardCount} ${carryForwardSide}`
        : 'No matching pairs - add team members to both sides',
  }
}

/**
 * Format team matching status with spillover details
 */
export function formatTeamMatchingStatus(result: TeamMatchingResult): string {
  const { teamCount, distribution } = result
  return `
TEAM-WIDE BINARY MATCHING (SPILLOVER)
════════════════════════════════════════
Team Left Count:      ${teamCount.leftCount}
Team Right Count:     ${teamCount.rightCount}
Matched Pairs:        ${distribution.pairsMatched}

Left Volume:          $${teamCount.leftVolume.toFixed(2)}
Right Volume:         $${teamCount.rightVolume.toFixed(2)}
Total Matched Vol:    $${result.totalMatchedVolume.toFixed(2)}

Commission Breakdown:
├─ Total (20%):       $${result.totalCommission.toFixed(2)}
├─ Distributed (50%): $${(result.totalCommission * 0.5).toFixed(2)} ($${result.commissionPerPair.toFixed(2)}/pair)
└─ Accumulated (50%): $${distribution.carriedForwardAmount.toFixed(2)}

Carry Forward:
├─ Side:              ${teamCount.carryForwardSide.toUpperCase()}
├─ Count:             ${Math.abs(teamCount.leftCount - teamCount.rightCount)}
└─ Volume:            $${teamCount.carryForwardVolume.toFixed(2)}

Status:               ${result.reason}
  `.trim()
}

/**
 * Calculate spillover volume for future matching
 */
export function calculateSpilloverForNextCycle(
  currentResult: TeamMatchingResult,
  newVolume: { left: number; right: number }
): {
  nextLeftVolume: number
  nextRightVolume: number
  spilloverCarried: number
} {
  const { teamCount, distribution } = currentResult
  
  let nextLeftVolume = newVolume.left
  let nextRightVolume = newVolume.right
  let spilloverCarried = distribution.carriedForwardAmount

  // Add carry forward to appropriate side
  if (teamCount.carryForwardSide === 'left') {
    nextLeftVolume += teamCount.carryForwardVolume
  } else {
    nextRightVolume += teamCount.carryForwardVolume
  }

  return { nextLeftVolume, nextRightVolume, spilloverCarried }
}

/**
 * Validate team binary eligibility
 */
export function validateTeamBinaryEligibility(
  hasSponsor: boolean,
  hasAchievedEligibility: boolean,
  leftCount: number,
  rightCount: number
): {
  isEligible: boolean
  reason: string
  progress: string
} {
  if (!hasSponsor) {
    return { isEligible: false, reason: 'No sponsor - self-sponsoring mandatory', progress: '0%' }
  }

  if (!hasAchievedEligibility) {
    return {
      isEligible: false,
      reason: 'Sponsor 1 left + 1 right (one-time) to achieve lifetime eligibility',
      progress: '25%',
    }
  }

  if (leftCount === 0 || rightCount === 0) {
    return {
      isEligible: false,
      reason: `Add team members to both sides (L: ${leftCount}, R: ${rightCount})`,
      progress: '50%',
    }
  }

  const matchedPairs = Math.min(leftCount, rightCount)
  return {
    isEligible: true,
    reason: `✓ ${matchedPairs} pairs ready for matching | ${Math.abs(leftCount - rightCount)} carry forward`,
    progress: '100%',
  }
}

/**
 * Calculate cumulative spillover across multiple cycles
 */
export function calculateCumulativeSpillover(cycles: TeamMatchingResult[]): {
  totalSpillover: number
  totalDistributed: number
  totalMatched: number
  spilloverChain: TeamMatchingResult[]
} {
  let totalSpillover = 0
  let totalDistributed = 0
  let totalMatched = 0

  for (const cycle of cycles) {
    totalMatched += cycle.distribution.pairsMatched
    totalDistributed += cycle.totalCommission * 0.5
    totalSpillover += cycle.distribution.carriedForwardAmount
  }

  return {
    totalSpillover,
    totalDistributed,
    totalMatched,
    spilloverChain: cycles,
  }
}
