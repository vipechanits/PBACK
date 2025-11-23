export const COMMISSION_STRUCTURE = {
  MINIMUM_USDT: 10,
  DIRECT_PERCENT: 20,
  BINARY_PERCENT: 20,
  MATRIX_PERCENT: 50,
  TOP_REFERRAL_PERCENT: 10,
  MATRIX_LEVELS: 5,
  RE_ENTRY_DEDUCTION: 100, // 100% to re-entry wallet
}

export interface CommissionBreakdown {
  totalAmount: number
  directCommission: number
  binaryCommission: number
  matrixCommission: number
  topReferralCommission: number
  matrixPerLevel: number[]
}

export function calculateCommissions(
  amountUSDT: number,
  hasBinaryMatch: boolean,
  isTopReferral: boolean
): CommissionBreakdown {
  if (amountUSDT < COMMISSION_STRUCTURE.MINIMUM_USDT) {
    throw new Error(`Minimum transaction is ${COMMISSION_STRUCTURE.MINIMUM_USDT} USDT`)
  }

  const direct = (amountUSDT * COMMISSION_STRUCTURE.DIRECT_PERCENT) / 100
  const binary = hasBinaryMatch ? (amountUSDT * COMMISSION_STRUCTURE.BINARY_PERCENT) / 100 : 0
  const matrix = (amountUSDT * COMMISSION_STRUCTURE.MATRIX_PERCENT) / 100
  const topRef = isTopReferral ? (amountUSDT * COMMISSION_STRUCTURE.TOP_REFERRAL_PERCENT) / 100 : 0

  // Matrix split evenly across 5 levels
  const matrixPerLevel = Array(COMMISSION_STRUCTURE.MATRIX_LEVELS).fill(matrix / COMMISSION_STRUCTURE.MATRIX_LEVELS)

  return {
    totalAmount: amountUSDT,
    directCommission: direct,
    binaryCommission: binary,
    matrixCommission: matrix,
    topReferralCommission: topRef,
    matrixPerLevel,
  }
}

export function formatCommissionBreakdown(breakdown: CommissionBreakdown): string {
  return `
Transaction: $${breakdown.totalAmount}
├─ Direct Referral (20%): $${breakdown.directCommission.toFixed(2)}
├─ Binary Commission (20%): $${breakdown.binaryCommission.toFixed(2)} ${breakdown.binaryCommission > 0 ? '✓' : '(need 1:1 match)'}
├─ 5-Level Matrix (50%): $${breakdown.matrixCommission.toFixed(2)}
│  ├─ Level 1: $${breakdown.matrixPerLevel[0].toFixed(2)}
│  ├─ Level 2: $${breakdown.matrixPerLevel[1].toFixed(2)}
│  ├─ Level 3: $${breakdown.matrixPerLevel[2].toFixed(2)}
│  ├─ Level 4: $${breakdown.matrixPerLevel[3].toFixed(2)}
│  └─ Level 5: $${breakdown.matrixPerLevel[4].toFixed(2)}
└─ Top Referral Reward (10%): $${breakdown.topReferralCommission.toFixed(2)} ${breakdown.topReferralCommission > 0 ? '✓' : '(not top referrer)'}

Total Distributed: $${(breakdown.directCommission + breakdown.binaryCommission + breakdown.matrixCommission + breakdown.topReferralCommission).toFixed(2)}
  `
}
