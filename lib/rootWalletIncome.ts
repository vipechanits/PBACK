/**
 * Commission Distribution & Fallback System
 * Handles all commission routing with root wallet and creator wallet as fallbacks
 */

export interface DistributionResult {
  rootWalletIncome: number; // All income to root wallet for root-placed users
  creatorWalletIncome: number; // Fallback for undistributable amounts
  distributedIncome: number; // Amount distributed to uplines
  breakdownDetails: {
    directEligible: number;
    directToRoot: number; // Direct from root-placed users
    binaryEligible: number;
    binaryToRoot: number;
    matrixEligible: number;
    topReferralEligible: number;
    topReferralToCreator: number; // Top referral fallback
  };
}

/**
 * Distribute commissions with root wallet and creator wallet as fallbacks
 */
export function distributeCommissions(
  transactionAmount: number,
  isRootPlacedUser: boolean,
  hasEligibleUpline: boolean,
  hasBinaryMatch: boolean,
  matrixLevelCount: number,
  isTopReferrer: boolean,
  creatorWallet: string,
  rootWallet: string
): DistributionResult {
  const directIncome = (transactionAmount * 20) / 100; // 20%
  const binaryIncome = hasBinaryMatch ? (transactionAmount * 20) / 100 : 0; // 20% if eligible
  const matrixIncome = (transactionAmount * 50) / 100; // 50%
  const topReferralIncome = isTopReferrer ? (transactionAmount * 10) / 100 : 0; // 10% if eligible

  const result: DistributionResult = {
    rootWalletIncome: 0,
    creatorWalletIncome: 0,
    distributedIncome: 0,
    breakdownDetails: {
      directEligible: directIncome,
      directToRoot: 0,
      binaryEligible: binaryIncome,
      binaryToRoot: 0,
      matrixEligible: matrixIncome,
      topReferralEligible: topReferralIncome,
      topReferralToCreator: 0,
    },
  };

  // RULE 1: Root-placed users - ALL income to root wallet
  if (isRootPlacedUser) {
    result.rootWalletIncome = directIncome + binaryIncome + matrixIncome + topReferralIncome;
    result.breakdownDetails.directToRoot = directIncome;
    result.breakdownDetails.binaryToRoot = binaryIncome;
    return result;
  }

  // RULE 2: Users with eligible uplines
  if (hasEligibleUpline) {
    result.distributedIncome = directIncome; // Direct to referrer
    result.breakdownDetails.directToRoot = 0;
  } else {
    // No eligible upline - direct income to creator
    result.creatorWalletIncome += directIncome;
  }

  // RULE 3: Binary income distribution
  if (hasBinaryMatch) {
    result.distributedIncome += binaryIncome; // Binary to matched pairs
  } else {
    // Not eligible for binary - goes to creator
    result.creatorWalletIncome += binaryIncome;
  }

  // RULE 4: Matrix income distribution
  if (matrixLevelCount > 0) {
    result.distributedIncome += matrixIncome; // Matrix distributed across levels
  } else {
    // No upline matrix levels - goes to creator
    result.creatorWalletIncome += matrixIncome;
  }

  // RULE 5: Top referral distribution
  if (isTopReferrer) {
    result.distributedIncome += topReferralIncome; // Top referrer gets it
  } else {
    // Not a top referrer - goes to creator
    result.breakdownDetails.topReferralToCreator = topReferralIncome;
    result.creatorWalletIncome += topReferralIncome;
  }

  return result;
}

/**
 * Check if user qualifies for income distribution
 */
export interface UserQualification {
  hasEligibleUpline: boolean; // Has valid referrer
  hasBinaryMatch: boolean; // 1L + 1R matched
  matrixLevelCount: number; // Number of upline levels (0-5)
  isTopReferrer: boolean; // Marked as top performer
}

/**
 * Calculate total unclaimed commission (goes to creator wallet)
 */
export function calculateCreatorFallbackAmount(
  transactionAmount: number,
  qualification: UserQualification,
  isTopReferrer: boolean
): number {
  const directIncome = (transactionAmount * 20) / 100;
  const binaryIncome = (transactionAmount * 20) / 100; // Even if no match
  const matrixIncome = (transactionAmount * 50) / 100;
  const topReferralIncome = (transactionAmount * 10) / 100;

  let creatorAmount = 0;

  // Direct income unclaimed if no upline
  if (!qualification.hasEligibleUpline) {
    creatorAmount += directIncome;
  }

  // Binary income unclaimed if no match
  if (!qualification.hasBinaryMatch) {
    creatorAmount += binaryIncome;
  }

  // Matrix income unclaimed if no levels
  if (qualification.matrixLevelCount === 0) {
    creatorAmount += matrixIncome;
  }

  // Top referral unclaimed if not qualified
  if (!isTopReferrer) {
    creatorAmount += topReferralIncome;
  }

  return creatorAmount;
}

/**
 * Format distribution report
 */
export function formatDistributionReport(result: DistributionResult): string {
  return `
📊 COMMISSION DISTRIBUTION REPORT
==================================

💰 ROOT WALLET: $${(result.rootWalletIncome / 10 ** 6).toFixed(2)} USDT
  ├─ Direct: $${(result.breakdownDetails.directToRoot / 10 ** 6).toFixed(2)}
  └─ Binary: $${(result.breakdownDetails.binaryToRoot / 10 ** 6).toFixed(2)}

👤 CREATOR WALLET (FALLBACK): $${(result.creatorWalletIncome / 10 ** 6).toFixed(2)} USDT
  ├─ Unclaimed Direct
  ├─ Unclaimed Binary
  ├─ Unclaimed Matrix
  ├─ Unclaimed Top Referral: $${(result.breakdownDetails.topReferralToCreator / 10 ** 6).toFixed(2)}
  └─ Other unclaimed

📈 DISTRIBUTED TO NETWORK: $${(result.distributedIncome / 10 ** 6).toFixed(2)} USDT
  ├─ Direct to Referrer
  ├─ Binary to Matched Pairs
  ├─ Matrix across 5 Levels
  └─ Top Referral to Eligible Referrer

✅ TOTAL: $${((result.rootWalletIncome + result.creatorWalletIncome + result.distributedIncome) / 10 ** 6).toFixed(2)} USDT
  `;
}
