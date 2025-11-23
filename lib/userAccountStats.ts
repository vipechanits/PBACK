/**
 * User Account Statistics & Reporting
 * Comprehensive stats including direct sponsoring income, referral counts, spill counts, and binary tree data
 */

export interface BinaryTreeMember {
  address: string
  leftChild?: string
  rightChild?: string
  volume: number
  joinDate: number
}

export interface DirectReferral {
  address: string
  joinDate: number
  totalVolume: number
  isActive: boolean
}

export interface UserBinaryStats {
  // Direct sponsoring
  directRefCount: number // Total direct referrals
  directIncome: number // Direct commission earned (20% from each direct)

  // Binary tree structure
  leftTeamVolume: number // Total volume of left subtree
  leftTeamCount: number // Total member count in left subtree (including self if on left)
  leftTeamSpill: number // Spill volume from left team
  leftTeamChildren: number // Direct children on left side

  rightTeamVolume: number // Total volume of right subtree
  rightTeamCount: number // Total member count in right subtree (including self if on right)
  rightTeamSpill: number // Spill volume from right team
  rightTeamChildren: number // Direct children on right side

  // Upline spill
  uplineSpillCount: number // Count of members whose commissions spilled down to this user
  uplineSpillIncome: number // Total income from spill

  // Overall stats
  totalBinaryVolume: number // Left + Right volume
  totalBinaryMembers: number // Left + Right count
  binaryMatchStatus: 'matched' | 'unmatched' | 'partial'
  binaryMatchEligible: boolean // Has 1L + 1R?
}

export interface UserAccountReport {
  userAddress: string
  cycleNumber: number
  stats: UserBinaryStats
  matrix: {
    level1Income: number
    level2Income: number
    level3Income: number
    level4Income: number
    level5Income: number
    totalMatrixIncome: number
    activeMatrixLevels: number
  }
  totalIncome: number
  totalTransactionVolume: number
}

/**
 * Calculate complete user binary tree statistics
 */
export function calculateUserBinaryStats(
  userAddress: string,
  tree: Map<string, BinaryTreeMember>,
  directReferrals: DirectReferral[]
): UserBinaryStats {
  const stats: UserBinaryStats = {
    directRefCount: 0,
    directIncome: 0,
    leftTeamVolume: 0,
    leftTeamCount: 0,
    leftTeamSpill: 0,
    leftTeamChildren: 0,
    rightTeamVolume: 0,
    rightTeamCount: 0,
    rightTeamSpill: 0,
    rightTeamChildren: 0,
    uplineSpillCount: 0,
    uplineSpillIncome: 0,
    totalBinaryVolume: 0,
    totalBinaryMembers: 0,
    binaryMatchStatus: 'unmatched',
    binaryMatchEligible: false,
  };

  // Get user from tree
  const userNode = tree.get(userAddress);
  if (!userNode) {
    return stats;
  }

  // Count direct referrals
  stats.directRefCount = directReferrals.filter((r) => r.isActive).length;
  stats.directIncome = directReferrals.reduce((sum, r) => sum + (r.totalVolume * 0.2), 0);

  // Process left subtree
  if (userNode.leftChild) {
    const leftStats = calculateSubtreeStats(userNode.leftChild, tree);
    stats.leftTeamVolume = leftStats.volume;
    stats.leftTeamCount = leftStats.count;
    stats.leftTeamSpill = leftStats.spill;
    stats.leftTeamChildren = leftStats.directChildren;
  }

  // Process right subtree
  if (userNode.rightChild) {
    const rightStats = calculateSubtreeStats(userNode.rightChild, tree);
    stats.rightTeamVolume = rightStats.volume;
    stats.rightTeamCount = rightStats.count;
    stats.rightTeamSpill = rightStats.spill;
    stats.rightTeamChildren = rightStats.directChildren;
  }

  // Check binary match eligibility (1L + 1R)
  const hasLeft = userNode.leftChild !== null;
  const hasRight = userNode.rightChild !== null;
  stats.binaryMatchEligible = hasLeft && hasRight;

  if (hasLeft && hasRight) {
    stats.binaryMatchStatus = 'matched';
  } else if (hasLeft || hasRight) {
    stats.binaryMatchStatus = 'partial';
  } else {
    stats.binaryMatchStatus = 'unmatched';
  }

  // Calculate totals
  stats.totalBinaryVolume = stats.leftTeamVolume + stats.rightTeamVolume + userNode.volume;
  stats.totalBinaryMembers =
    stats.leftTeamCount + stats.rightTeamCount + 1; // +1 for user self
  stats.uplineSpillIncome = stats.leftTeamSpill + stats.rightTeamSpill;
  stats.uplineSpillCount = Math.ceil(stats.uplineSpillIncome / 10); // Estimate

  return stats;
}

interface SubtreeStats {
  volume: number;
  count: number;
  spill: number;
  directChildren: number;
}

/**
 * Calculate stats for a subtree
 */
function calculateSubtreeStats(nodeAddress: string, tree: Map<string, BinaryTreeMember>): SubtreeStats {
  const node = tree.get(nodeAddress);
  if (!node) {
    return { volume: 0, count: 0, spill: 0, directChildren: 0 };
  }

  let volume = node.volume;
  let count = 1;
  let spill = 0;
  let directChildren = 0;

  // Count direct children
  if (node.leftChild) {
    directChildren++;
    const leftStats = calculateSubtreeStats(node.leftChild, tree);
    volume += leftStats.volume;
    count += leftStats.count;
    spill += leftStats.spill;
  }

  if (node.rightChild) {
    directChildren++;
    const rightStats = calculateSubtreeStats(node.rightChild, tree);
    volume += rightStats.volume;
    count += rightStats.count;
    spill += rightStats.spill;
  }

  return { volume, count, spill, directChildren };
}

/**
 * Format user stats for display
 */
export function formatUserStats(stats: UserBinaryStats, userAddress: string): string {
  return `
╔═══════════════════════════════════════════╗
║     👤 USER ACCOUNT STATISTICS            ║
║     ${userAddress.slice(0, 10)}...${userAddress.slice(-8)}     ║
╚═══════════════════════════════════════════╝

📊 DIRECT SPONSORING
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Direct Referrals: ${stats.directRefCount}
  Direct Income: $${(stats.directIncome / 1e6).toFixed(2)} USDT
  Avg per Referral: $${stats.directRefCount > 0 ? ((stats.directIncome / stats.directRefCount) / 1e6).toFixed(2) : '0.00'} USDT

🌳 BINARY TREE STRUCTURE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Total Members: ${stats.totalBinaryMembers}
  Total Volume: $${(stats.totalBinaryVolume / 1e6).toFixed(2)} USDT
  Binary Eligible: ${stats.binaryMatchEligible ? '✓ YES (1L + 1R Matched)' : '✗ NO'}

  👈 LEFT TEAM
     Members: ${stats.leftTeamCount}
     Volume: $${(stats.leftTeamVolume / 1e6).toFixed(2)} USDT
     Direct Children: ${stats.leftTeamChildren}
     Spill Income: $${(stats.leftTeamSpill / 1e6).toFixed(2)} USDT

  👉 RIGHT TEAM
     Members: ${stats.rightTeamCount}
     Volume: $${(stats.rightTeamVolume / 1e6).toFixed(2)} USDT
     Direct Children: ${stats.rightTeamChildren}
     Spill Income: $${(stats.rightTeamSpill / 1e6).toFixed(2)} USDT

💰 SPILL & UPLINE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Spill from Upline Members: ${stats.uplineSpillCount}
  Total Spill Income: $${(stats.uplineSpillIncome / 1e6).toFixed(2)} USDT

📈 MATCH STATUS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Status: ${
    stats.binaryMatchStatus === 'matched'
      ? '✅ MATCHED (Earning Binary Commission)'
      : stats.binaryMatchStatus === 'partial'
        ? '⚠️ PARTIAL (Need both sides)'
        : '❌ UNMATCHED (Build your team)'
  }
`;
}

/**
 * Generate comprehensive user report
 */
export function generateUserReport(
  userAddress: string,
  binaryStats: UserBinaryStats,
  matrixIncomes: number[],
  cycleNumber: number = 1
): UserAccountReport {
  const matrixTotal = matrixIncomes.reduce((a, b) => a + b, 0);
  const totalIncome =
    binaryStats.directIncome +
    matrixTotal +
    binaryStats.uplineSpillIncome +
    (binaryStats.binaryMatchEligible ? 20 : 0); // Binary commission if matched

  return {
    userAddress,
    cycleNumber,
    stats: binaryStats,
    matrix: {
      level1Income: matrixIncomes[0] || 0,
      level2Income: matrixIncomes[1] || 0,
      level3Income: matrixIncomes[2] || 0,
      level4Income: matrixIncomes[3] || 0,
      level5Income: matrixIncomes[4] || 0,
      totalMatrixIncome: matrixTotal,
      activeMatrixLevels: matrixIncomes.filter((m) => m > 0).length,
    },
    totalIncome,
    totalTransactionVolume: binaryStats.totalBinaryVolume,
  };
}

/**
 * Compare left vs right team strength
 */
export function compareBinaryTeams(stats: UserBinaryStats): {
  strongerSide: 'left' | 'right' | 'balanced';
  volumeDifference: number;
  countDifference: number;
  recommendation: string;
} {
  const volumeDiff = Math.abs(stats.leftTeamVolume - stats.rightTeamVolume);
  const countDiff = Math.abs(stats.leftTeamCount - stats.rightTeamCount);

  let strongerSide: 'left' | 'right' | 'balanced';
  if (Math.abs(stats.leftTeamVolume - stats.rightTeamVolume) < stats.totalBinaryVolume * 0.1) {
    strongerSide = 'balanced';
  } else {
    strongerSide = stats.leftTeamVolume > stats.rightTeamVolume ? 'left' : 'right';
  }

  let recommendation = '';
  if (strongerSide === 'balanced') {
    recommendation = '✅ Teams are well-balanced. Continue building evenly.';
  } else if (strongerSide === 'left') {
    recommendation =
      '⚠️ Left team is stronger. Focus on building right team for better balance.';
  } else {
    recommendation =
      '⚠️ Right team is stronger. Focus on building left team for better balance.';
  }

  return {
    strongerSide,
    volumeDifference: volumeDiff,
    countDifference: countDiff,
    recommendation,
  };
}
