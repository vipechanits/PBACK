/**
 * Admin Settings & Management
 * Centralized admin control functions for PBACK platform
 */

export interface AdminSettings {
  creatorWallet: string; // Fallback wallet for unelligible/unclaimed amounts (ALWAYS ACTIVE)
  rootSponsoringWallet: string; // Receives ALL income from root-placed users (ALWAYS ACTIVE)
  topReferrerThreshold: number;
  directPercent: number; // Always 20%
  binaryPercent: number; // Always 20%
  matrixPercent: number; // Always 50%
  topReferralPercent: number; // Always 10%
  isContractPaused: boolean;
}

export interface AdminAction {
  action: string;
  executor: string;
  timestamp: number;
  details: Record<string, any>;
}

// Default admin settings
export const DEFAULT_ADMIN_SETTINGS: AdminSettings = {
  creatorWallet: '', // CRITICAL: Set this address - receives all unelligible amounts
  rootSponsoringWallet: '', // CRITICAL: Set this address - receives ALL income from root-placed users
  topReferrerThreshold: 10, // 10 transactions minimum
  directPercent: 20, // Fixed: 20%
  binaryPercent: 20, // Fixed: 20%
  matrixPercent: 50, // Fixed: 50%
  topReferralPercent: 10, // Fixed: 10%
  isContractPaused: false,
};

// Track no-sponsor placements for alternating left/right
let noSponsorPlacementCounter = 0;

/**
 * Validate admin address
 */
export function isValidAdminAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

/**
 * Validate commission percentages
 */
export function validateCommissionPercentages(
  direct: number,
  binary: number,
  matrix: number,
  topReferral: number
): { valid: boolean; error?: string } {
  if (direct + binary + matrix + topReferral !== 100) {
    return {
      valid: false,
      error: `Commission percentages must total 100%. Current total: ${direct + binary + matrix + topReferral}%`,
    };
  }

  if (direct < 0 || binary < 0 || matrix < 0 || topReferral < 0) {
    return {
      valid: false,
      error: 'Commission percentages cannot be negative',
    };
  }

  return { valid: true };
}

/**
 * Validate top referrer threshold
 */
export function validateThreshold(threshold: number): { valid: boolean; error?: string } {
  if (threshold < 1) {
    return {
      valid: false,
      error: 'Top referrer threshold must be at least 1 transaction',
    };
  }

  if (threshold > 1000) {
    return {
      valid: false,
      error: 'Top referrer threshold is too high (max 1000)',
    };
  }

  return { valid: true };
}

/**
 * Validate creator wallet
 */
export function validateCreatorWallet(wallet: string): { valid: boolean; error?: string } {
  if (!isValidAdminAddress(wallet)) {
    return {
      valid: false,
      error: 'Invalid wallet address format',
    };
  }

  return { valid: true };
}

/**
 * Format settings for display
 */
export function formatAdminSettings(settings: AdminSettings): Record<string, string> {
  return {
    'Creator Wallet': `${settings.creatorWallet.slice(0, 6)}...${settings.creatorWallet.slice(-4)}`,
    'Top Referrer Threshold': `${settings.topReferrerThreshold} transactions`,
    'Direct Commission': `${settings.directPercent}%`,
    'Binary Commission': `${settings.binaryPercent}%`,
    'Matrix Commission': `${settings.matrixPercent}%`,
    'Top Referral Commission': `${settings.topReferralPercent}%`,
    'Total Distribution': `${settings.directPercent + settings.binaryPercent + settings.matrixPercent + settings.topReferralPercent}%`,
    'Contract Status': settings.isContractPaused ? '🔒 PAUSED' : '✅ ACTIVE',
  };
}

/**
 * Log admin action
 */
export function logAdminAction(action: AdminAction): void {
  const logEntry = {
    timestamp: new Date(action.timestamp).toISOString(),
    action: action.action,
    executor: action.executor,
    details: action.details,
  };
  console.log('[ADMIN ACTION LOG]', logEntry);
}

/**
 * Generate admin audit report
 */
export function generateAuditReport(actions: AdminAction[]): string {
  let report = 'ADMIN AUDIT REPORT\n';
  report += '==================\n\n';
  report += `Generated: ${new Date().toISOString()}\n`;
  report += `Total Admin Actions: ${actions.length}\n\n`;

  const actionCounts: Record<string, number> = {};
  const actionsByExecutor: Record<string, number> = {};

  actions.forEach((action) => {
    actionCounts[action.action] = (actionCounts[action.action] || 0) + 1;
    actionsByExecutor[action.executor] = (actionsByExecutor[action.executor] || 0) + 1;
  });

  report += 'Actions by Type:\n';
  Object.entries(actionCounts).forEach(([action, count]) => {
    report += `  • ${action}: ${count}\n`;
  });

  report += '\nActions by Executor:\n';
  Object.entries(actionsByExecutor).forEach(([executor, count]) => {
    report += `  • ${executor.slice(0, 10)}...: ${count}\n`;
  });

  return report;
}

/**
 * Top Referrer Management
 */
export class TopReferrerManager {
  private topReferrers: Set<string> = new Set();
  private transactionCounts: Map<string, number> = new Map();
  private threshold: number = 10;

  constructor(threshold: number = 10) {
    this.threshold = threshold;
  }

  /**
   * Add transaction for user
   */
  addTransaction(userAddress: string): void {
    const count = this.transactionCounts.get(userAddress) || 0;
    this.transactionCounts.set(userAddress, count + 1);

    // Auto-qualify if meets threshold
    if (count + 1 >= this.threshold) {
      this.topReferrers.add(userAddress);
    }
  }

  /**
   * Manually set top referrer status
   */
  setTopReferrer(userAddress: string, isTopReferrer: boolean): void {
    if (isTopReferrer) {
      this.topReferrers.add(userAddress);
    } else {
      this.topReferrers.delete(userAddress);
    }
  }

  /**
   * Check if user is top referrer
   */
  isTopReferrer(userAddress: string): boolean {
    return this.topReferrers.has(userAddress);
  }

  /**
   * Get transaction count for user
   */
  getTransactionCount(userAddress: string): number {
    return this.transactionCounts.get(userAddress) || 0;
  }

  /**
   * Get all top referrers
   */
  getAllTopReferrers(): string[] {
    return Array.from(this.topReferrers);
  }

  /**
   * Update threshold
   */
  setThreshold(threshold: number): void {
    this.threshold = threshold;
  }

  /**
   * Get threshold
   */
  getThreshold(): number {
    return this.threshold;
  }

  /**
   * Get top referrer statistics
   */
  getStatistics(): {
    totalTopReferrers: number;
    threshold: number;
    qualificationRate: string;
  } {
    const totalQualifying = Array.from(this.transactionCounts.values()).filter(
      (count) => count >= this.threshold
    ).length;

    return {
      totalTopReferrers: this.topReferrers.size,
      threshold: this.threshold,
      qualificationRate: `${totalQualifying} users qualify`,
    };
  }
}

/**
 * Commission Rate Manager
 */
export class CommissionRateManager {
  private rates = {
    direct: 20,
    binary: 20,
    matrix: 50,
    topReferral: 10,
  };

  /**
   * Update commission rates
   */
  updateRates(
    direct: number,
    binary: number,
    matrix: number,
    topReferral: number
  ): { success: boolean; error?: string } {
    const validation = validateCommissionPercentages(direct, binary, matrix, topReferral);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    this.rates = { direct, binary, matrix, topReferral };
    return { success: true };
  }

  /**
   * Get commission rates
   */
  getRates() {
    return { ...this.rates };
  }

  /**
   * Calculate commissions
   */
  calculateCommissions(amount: number) {
    return {
      direct: (amount * this.rates.direct) / 100,
      binary: (amount * this.rates.binary) / 100,
      matrix: (amount * this.rates.matrix) / 100,
      topReferral: (amount * this.rates.topReferral) / 100,
      total: amount,
    };
  }

  /**
   * Validate rates format
   */
  validateRates(): { valid: boolean; error?: string } {
    const total = this.rates.direct + this.rates.binary + this.rates.matrix + this.rates.topReferral;
    if (total !== 100) {
      return { valid: false, error: `Rates total ${total}%, expected 100%` };
    }
    return { valid: true };
  }
}

/**
 * Emergency Controls
 */
export class EmergencyControls {
  private isPaused: boolean = false;
  private pauseReason: string = '';
  private pauseTime: number = 0;

  /**
   * Pause contract
   */
  pause(reason: string): void {
    this.isPaused = true;
    this.pauseReason = reason;
    this.pauseTime = Date.now();
    console.log(`[EMERGENCY] Contract paused: ${reason}`);
  }

  /**
   * Resume contract
   */
  resume(): void {
    this.isPaused = false;
    this.pauseReason = '';
    console.log('[EMERGENCY] Contract resumed');
  }

  /**
   * Check if paused
   */
  isPausedStatus(): boolean {
    return this.isPaused;
  }

  /**
   * Get pause information
   */
  getPauseInfo(): { paused: boolean; reason: string; duration: string } {
    const duration = this.isPaused ? Math.floor((Date.now() - this.pauseTime) / 1000) : 0;
    return {
      paused: this.isPaused,
      reason: this.pauseReason,
      duration: `${duration} seconds`,
    };
  }

  /**
   * Emergency withdrawal (last resort)
   */
  emergencyWithdraw(walletAddress: string): { success: boolean; message: string } {
    if (!this.isPaused) {
      return {
        success: false,
        message: 'Cannot perform emergency withdrawal while contract is active. Pause first.',
      };
    }

    console.log(`[EMERGENCY] Withdrawal to ${walletAddress}`);
    return {
      success: true,
      message: `Emergency withdrawal initiated to ${walletAddress}`,
    };
  }
}

/**
 * Get next leg for users without sponsor (alternates left/right)
 * First user → left, Second user → right, Third → left, etc.
 */
export function getNextLegForNoSponsor(): 'left' | 'right' {
  const leg = noSponsorPlacementCounter % 2 === 0 ? 'left' : 'right';
  noSponsorPlacementCounter++;
  return leg;
}

/**
 * Reset no-sponsor counter (for testing/admin)
 */
export function resetNoSponsorCounter(): void {
  noSponsorPlacementCounter = 0;
}

/**
 * Get current placement sequence number
 */
export function getNoSponsorSequence(): number {
  return noSponsorPlacementCounter;
}

/**
 * Admin Dashboard Statistics
 */
export function getAdminDashboardStats(
  totalUsers: number,
  totalTransactions: number,
  totalCommissioned: number,
  topReferrersCount: number
) {
  return {
    totalUsers,
    totalTransactions,
    totalCommissioned: `${(totalCommissioned / 10 ** 6).toFixed(2)} USDT`,
    topReferrersCount,
    averageTransactionSize:
      totalTransactions > 0 ? `${(totalCommissioned / totalTransactions / 10 ** 6).toFixed(2)} USDT` : '0 USDT',
    systemHealth: 'OPERATIONAL',
    lastUpdate: new Date().toISOString(),
  };
}
