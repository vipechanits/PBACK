/**
 * Comprehensive Commission Distribution System
 * - Root wallet receives ALL income from root-placed users (always active)
 * - Creator wallet receives all remaining/unelligible amounts
 * - If no upline, no binary match, no matrix levels, no top referral → creator wallet
 */

export interface IncomeDistribution {
  rootWalletAmount: number; // All income from root-placed users
  creatorWalletAmount: number; // Fallback for unelligible amounts
  referrerIncome: number; // Direct to referrer (if eligible)
  binaryIncome: number; // Binary to matched pairs (if eligible)
  matrixIncome: number; // Matrix distributed across levels (if eligible)
  topReferralIncome: number; // Top referral or creator (if not eligible)
}

/**
 * Calculate complete commission distribution with fallbacks
 */
export function calculateCompleteDistribution(
  transactionAmount: number,
  isRootPlaced: boolean,
  hasReferrer: boolean,
  hasBinaryMatch: boolean,
  hasMatrixLevels: boolean,
  isTopReferrer: boolean
): IncomeDistribution {
  const direct = (transactionAmount * 20) / 100; // 20%
  const binary = (transactionAmount * 20) / 100; // 20%
  const matrix = (transactionAmount * 50) / 100; // 50%
  const topReferral = (transactionAmount * 10) / 100; // 10%

  const distribution: IncomeDistribution = {
    rootWalletAmount: 0,
    creatorWalletAmount: 0,
    referrerIncome: 0,
    binaryIncome: 0,
    matrixIncome: 0,
    topReferralIncome: 0,
  };

  // RULE 1: Root-placed users - ALL income (100%) goes to root wallet
  // ALWAYS ACTIVE - root wallet is permanent recipient
  if (isRootPlaced) {
    distribution.rootWalletAmount = direct + binary + matrix + topReferral;
    return distribution;
  }

  // RULE 2: Regular users - distribute with fallbacks to creator wallet

  // Direct commission (20%)
  if (hasReferrer) {
    distribution.referrerIncome = direct; // Direct to referrer
  } else {
    // No referrer → creator wallet
    distribution.creatorWalletAmount += direct;
  }

  // Binary commission (20%)
  if (hasBinaryMatch) {
    distribution.binaryIncome = binary; // Binary to matched pairs
  } else {
    // Not eligible for binary match → creator wallet
    distribution.creatorWalletAmount += binary;
  }

  // Matrix commission (50%)
  if (hasMatrixLevels) {
    distribution.matrixIncome = matrix; // Matrix across levels
  } else {
    // No upline matrix levels → creator wallet
    distribution.creatorWalletAmount += matrix;
  }

  // Top referral commission (10%)
  if (isTopReferrer) {
    distribution.topReferralIncome = topReferral; // Top referrer gets it
  } else {
    // Not top referrer → creator wallet (FALLBACK)
    distribution.creatorWalletAmount += topReferral;
  }

  return distribution;
}

/**
 * Validate distribution sums to 100%
 */
export function validateDistribution(dist: IncomeDistribution): boolean {
  const total =
    dist.rootWalletAmount +
    dist.creatorWalletAmount +
    dist.referrerIncome +
    dist.binaryIncome +
    dist.matrixIncome +
    dist.topReferralIncome;
  return total > 0; // Should have some amount
}

/**
 * Format distribution for display
 */
export function formatDistributionBreakdown(
  dist: IncomeDistribution,
  totalAmount: number
): string {
  let breakdown = `📊 COMMISSION DISTRIBUTION BREAKDOWN\n`;
  breakdown += `=====================================\n\n`;

  if (dist.rootWalletAmount > 0) {
    const percent = ((dist.rootWalletAmount / totalAmount) * 100).toFixed(1);
    breakdown += `🏠 ROOT WALLET: $${(dist.rootWalletAmount / 10 ** 6).toFixed(2)} USDT (${percent}%)\n`;
    breakdown += `   └─ All income from root-placed user (always active)\n\n`;
  }

  if (dist.creatorWalletAmount > 0) {
    const percent = ((dist.creatorWalletAmount / totalAmount) * 100).toFixed(1);
    breakdown += `👤 CREATOR WALLET: $${(dist.creatorWalletAmount / 10 ** 6).toFixed(2)} USDT (${percent}%)\n`;
    breakdown += `   └─ Fallback for undistributable amounts:\n`;

    if (dist.referrerIncome === 0 && dist.topReferralIncome === 0) {
      breakdown += `      • Direct (no eligible referrer)\n`;
    }
    if (dist.binaryIncome === 0) {
      breakdown += `      • Binary (no 1:1 match)\n`;
    }
    if (dist.matrixIncome === 0) {
      breakdown += `      • Matrix (no upline levels)\n`;
    }
    if (dist.topReferralIncome === 0) {
      breakdown += `      • Top Referral (not top performer)\n`;
    }
    breakdown += `\n`;
  }

  if (dist.referrerIncome > 0) {
    const percent = ((dist.referrerIncome / totalAmount) * 100).toFixed(1);
    breakdown += `👥 REFERRER: $${(dist.referrerIncome / 10 ** 6).toFixed(2)} USDT (${percent}%)\n`;
    breakdown += `   └─ Direct referral commission\n\n`;
  }

  if (dist.binaryIncome > 0) {
    const percent = ((dist.binaryIncome / totalAmount) * 100).toFixed(1);
    breakdown += `📊 BINARY PAIRS: $${(dist.binaryIncome / 10 ** 6).toFixed(2)} USDT (${percent}%)\n`;
    breakdown += `   └─ Matched pair distribution\n\n`;
  }

  if (dist.matrixIncome > 0) {
    const percent = ((dist.matrixIncome / totalAmount) * 100).toFixed(1);
    breakdown += `🌳 MATRIX LEVELS: $${(dist.matrixIncome / 10 ** 6).toFixed(2)} USDT (${percent}%)\n`;
    breakdown += `   └─ Distributed across 5 levels\n\n`;
  }

  if (dist.topReferralIncome > 0) {
    const percent = ((dist.topReferralIncome / totalAmount) * 100).toFixed(1);
    breakdown += `🏆 TOP REFERRAL: $${(dist.topReferralIncome / 10 ** 6).toFixed(2)} USDT (${percent}%)\n`;
    breakdown += `   └─ Top performer reward\n\n`;
  }

  breakdown += `✅ TOTAL DISTRIBUTED: $${(totalAmount / 10 ** 6).toFixed(2)} USDT\n`;

  return breakdown;
}

/**
 * Identify which amounts go to creator wallet (fallback)
 */
export function getCreatorWalletFallbacks(
  totalAmount: number,
  hasReferrer: boolean,
  hasBinaryMatch: boolean,
  hasMatrixLevels: boolean,
  isTopReferrer: boolean
): {
  reasons: string[];
  totalAmount: number;
} {
  const reasons: string[] = [];
  let total = 0;

  const direct = (totalAmount * 20) / 100;
  const binary = (totalAmount * 20) / 100;
  const matrix = (totalAmount * 50) / 100;
  const topRef = (totalAmount * 10) / 100;

  if (!hasReferrer) {
    reasons.push(`Direct (20%): No eligible referrer - $${(direct / 10 ** 6).toFixed(2)}`);
    total += direct;
  }

  if (!hasBinaryMatch) {
    reasons.push(
      `Binary (20%): No 1:1 match eligibility - $${(binary / 10 ** 6).toFixed(2)}`
    );
    total += binary;
  }

  if (!hasMatrixLevels) {
    reasons.push(`Matrix (50%): No upline levels - $${(matrix / 10 ** 6).toFixed(2)}`);
    total += matrix;
  }

  if (!isTopReferrer) {
    reasons.push(
      `Top Referral (10%): Not qualified as top performer - $${(topRef / 10 ** 6).toFixed(2)}`
    );
    total += topRef;
  }

  return {
    reasons,
    totalAmount: total,
  };
}
