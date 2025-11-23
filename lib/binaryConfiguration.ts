/**
 * Binary Configuration Manager
 * Admin controls for binary structure setup
 */

export interface BinaryConfig {
  joiningAmount: number; // USDT (6 decimals)
  directSponsoringPercent: number; // 0-100
  binaryEligibility: {
    leftRequired: number; // Usually 1
    rightRequired: number; // Usually 1
    selfSponsoringCompulsory: boolean; // Self-sponsor requirement
  };
  matchingRatio: {
    left: number; // e.g., 1 (for 1:1, 2:2, 3:3)
    right: number; // e.g., 1
  };
  dailyMatchingCap: number; // Max matches per day per user
  placementStyle: 'DFS' | 'BFS'; // Depth-first or Breadth-first
  dfsRightLegFirst: boolean; // If user in right leg, place right-first (instead of left-first)
  autoFetchEnabled: boolean; // Real-time updates on new joining
}

export interface BinaryNode {
  address: string;
  sponsor: string;
  placedInLeg: 'left' | 'right' | 'root'; // Which leg user is placed in (affects DFS direction)
  leftChild?: string;
  rightChild?: string;
  // Team counts (entire left/right subtree)
  totalLeftCount: number;
  totalRightCount: number;
  totalLeftVolume: number;
  totalRightVolume: number;
  // Personal counts (direct children only)
  personalLeftDirect?: string;
  personalRightDirect?: string;
  // Matching info
  matchedPairs: number;
  matchedVolume: number;
  dailyMatchesUsed: number;
  lastMatchDate: number;
  bubble: number;
}

export interface MatchingRatioOption {
  label: string;
  left: number;
  right: number;
  description: string;
}

// Default binary configuration
export const DEFAULT_BINARY_CONFIG: BinaryConfig = {
  joiningAmount: 10 * 10 ** 6, // 10 USDT (6 decimals)
  directSponsoringPercent: 20,
  binaryEligibility: {
    leftRequired: 1,
    rightRequired: 1,
    selfSponsoringCompulsory: true,
  },
  matchingRatio: {
    left: 1,
    right: 1,
  },
  dailyMatchingCap: 50, // Max 50 matches per day
  placementStyle: 'DFS', // Default: Depth-first
  dfsRightLegFirst: true, // If in right leg, place right-first
  autoFetchEnabled: true,
};

// Matching ratio presets
export const MATCHING_RATIO_PRESETS: MatchingRatioOption[] = [
  { label: '1:1', left: 1, right: 1, description: '1 left + 1 right = 1 pair' },
  { label: '2:2', left: 2, right: 2, description: '2 left + 2 right = 1 pair' },
  { label: '3:3', left: 3, right: 3, description: '3 left + 3 right = 1 pair' },
  { label: '1:2', left: 1, right: 2, description: '1 left + 2 right = 1 pair' },
  { label: '2:1', left: 2, right: 1, description: '2 left + 1 right = 1 pair' },
  { label: 'Custom', left: 0, right: 0, description: 'Define your own ratio' },
];

/**
 * Binary Configuration Manager
 */
export class BinaryConfigManager {
  private config: BinaryConfig = { ...DEFAULT_BINARY_CONFIG };

  /**
   * Update joining amount
   */
  setJoiningAmount(amount: number): { valid: boolean; error?: string } {
    if (amount < 0) {
      return { valid: false, error: 'Joining amount must be positive' };
    }
    this.config.joiningAmount = amount;
    return { valid: true };
  }

  /**
   * Update direct sponsoring percentage
   */
  setDirectSponsoringPercent(percent: number): { valid: boolean; error?: string } {
    if (percent < 0 || percent > 100) {
      return { valid: false, error: 'Direct sponsoring must be 0-100%' };
    }
    this.config.directSponsoringPercent = percent;
    return { valid: true };
  }

  /**
   * Update binary eligibility requirements
   */
  setBinaryEligibility(left: number, right: number, selfSponsoring: boolean): { valid: boolean; error?: string } {
    if (left < 0 || right < 0) {
      return { valid: false, error: 'Requirements must be non-negative' };
    }
    this.config.binaryEligibility = {
      leftRequired: left,
      rightRequired: right,
      selfSponsoringCompulsory: selfSponsoring,
    };
    return { valid: true };
  }

  /**
   * Update matching ratio
   */
  setMatchingRatio(left: number, right: number): { valid: boolean; error?: string } {
    if (left < 1 || right < 1) {
      return { valid: false, error: 'Matching ratio must be at least 1:1' };
    }
    this.config.matchingRatio = { left, right };
    return { valid: true };
  }

  /**
   * Update daily matching cap
   */
  setDailyMatchingCap(cap: number): { valid: boolean; error?: string } {
    if (cap < 1) {
      return { valid: false, error: 'Daily cap must be at least 1' };
    }
    if (cap > 1000) {
      return { valid: false, error: 'Daily cap too high (max 1000)' };
    }
    this.config.dailyMatchingCap = cap;
    return { valid: true };
  }

  /**
   * Set placement style
   */
  setPlacementStyle(style: 'DFS' | 'BFS'): { valid: boolean; error?: string } {
    if (!['DFS', 'BFS'].includes(style)) {
      return { valid: false, error: 'Placement style must be DFS or BFS' };
    }
    this.config.placementStyle = style;
    return { valid: true };
  }

  /**
   * Enable/disable DFS right-leg-first placement
   */
  setDfsRightLegFirst(enabled: boolean): void {
    this.config.dfsRightLegFirst = enabled;
  }

  /**
   * Enable/disable auto-fetch
   */
  setAutoFetch(enabled: boolean): void {
    this.config.autoFetchEnabled = enabled;
  }

  /**
   * Get current configuration
   */
  getConfig(): BinaryConfig {
    return { ...this.config };
  }

  /**
   * Get formatted config for display
   */
  getFormattedConfig(): Record<string, string> {
    return {
      'Joining Amount': `${(this.config.joiningAmount / 10 ** 6).toFixed(2)} USDT`,
      'Direct Sponsoring': `${this.config.directSponsoringPercent}%`,
      'Left Requirement': `${this.config.binaryEligibility.leftRequired}`,
      'Right Requirement': `${this.config.binaryEligibility.rightRequired}`,
      'Self-Sponsoring': this.config.binaryEligibility.selfSponsoringCompulsory ? 'Yes (Compulsory)' : 'No',
      'Matching Ratio': `${this.config.matchingRatio.left}:${this.config.matchingRatio.right}`,
      'Daily Cap': `${this.config.dailyMatchingCap} matches/day`,
      'Placement Style': this.config.placementStyle,
      'DFS Right-Leg-First': this.config.dfsRightLegFirst ? 'Enabled' : 'Disabled',
      'Auto-Fetch': this.config.autoFetchEnabled ? 'Enabled' : 'Disabled',
    };
  }

  /**
   * Validate entire configuration
   */
  validate(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (this.config.joiningAmount < 0) {
      errors.push('Invalid joining amount');
    }

    if (this.config.directSponsoringPercent < 0 || this.config.directSponsoringPercent > 100) {
      errors.push('Direct sponsoring must be 0-100%');
    }

    if (this.config.dailyMatchingCap < 1) {
      errors.push('Daily cap must be at least 1');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}

/**
 * Binary Node Manager - Displays node info with counts
 */
export class BinaryNodeManager {
  private nodes: Map<string, BinaryNode> = new Map();

  /**
   * Create or update binary node
   */
  setNode(
    address: string,
    sponsor: string,
    leftChild: string | undefined,
    rightChild: string | undefined,
    placedInLeg: 'left' | 'right' | 'root' = 'root'
  ): void {
    const node: BinaryNode = {
      address,
      sponsor,
      placedInLeg,
      leftChild,
      rightChild,
      personalLeftDirect: leftChild,
      personalRightDirect: rightChild,
      totalLeftCount: 0,
      totalRightCount: 0,
      totalLeftVolume: 0,
      totalRightVolume: 0,
      matchedPairs: 0,
      matchedVolume: 0,
      dailyMatchesUsed: 0,
      lastMatchDate: 0,
      bubble: 0,
    };
    this.nodes.set(address, node);
  }

  /**
   * Update team counts (total left/right subtree)
   */
  updateTeamCounts(
    address: string,
    totalLeftCount: number,
    totalRightCount: number,
    totalLeftVolume: number,
    totalRightVolume: number
  ): void {
    const node = this.nodes.get(address);
    if (node) {
      node.totalLeftCount = totalLeftCount;
      node.totalRightCount = totalRightCount;
      node.totalLeftVolume = totalLeftVolume;
      node.totalRightVolume = totalRightVolume;
    }
  }

  /**
   * Update matching info
   */
  updateMatching(
    address: string,
    matchedPairs: number,
    matchedVolume: number,
    dailyMatchesUsed: number
  ): void {
    const node = this.nodes.get(address);
    if (node) {
      node.matchedPairs = matchedPairs;
      node.matchedVolume = matchedVolume;
      node.dailyMatchesUsed = dailyMatchesUsed;
      node.lastMatchDate = Date.now();
    }
  }

  /**
   * Update bubble count
   */
  setBubbleCount(address: string, bubble: number): void {
    const node = this.nodes.get(address);
    if (node) {
      node.bubble = bubble;
    }
  }

  /**
   * Get node information
   */
  getNode(address: string): BinaryNode | undefined {
    return this.nodes.get(address);
  }

  /**
   * Format node for display
   */
  getFormattedNode(address: string): Record<string, string> | undefined {
    const node = this.nodes.get(address);
    if (!node) return undefined;

    const legIndicator = node.placedInLeg === 'left' ? '👈' : node.placedInLeg === 'right' ? '👉' : '📍';

    return {
      'Wallet': `${address.slice(0, 10)}...${address.slice(-8)}`,
      'Placed In': `${legIndicator} ${node.placedInLeg.toUpperCase()}`,
      'Left Child': node.personalLeftDirect ? `${node.personalLeftDirect.slice(0, 10)}...` : 'None',
      'Right Child': node.personalRightDirect ? `${node.personalRightDirect.slice(0, 10)}...` : 'None',
      'Total Left Team': `${node.totalLeftCount}`,
      'Total Right Team': `${node.totalRightCount}`,
      'Left Volume': `${(node.totalLeftVolume / 10 ** 6).toFixed(2)} USDT`,
      'Right Volume': `${(node.totalRightVolume / 10 ** 6).toFixed(2)} USDT`,
      'Matched Pairs': `${node.matchedPairs}`,
      'Matched Volume': `${(node.matchedVolume / 10 ** 6).toFixed(2)} USDT`,
      'Daily Matches Used': `${node.dailyMatchesUsed}`,
      'Bubble Count': `${node.bubble}`,
    };
  }

  /**
   * Get all nodes
   */
  getAllNodes(): BinaryNode[] {
    return Array.from(this.nodes.values());
  }

  /**
   * Get DFS placement direction for user
   * If user in right leg and dfsRightLegFirst enabled: place right-first
   * Otherwise: left-first (default)
   */
  getDfsPlacementDirection(address: string, config: BinaryConfig): 'left-first' | 'right-first' {
    if (!config.dfsRightLegFirst) {
      return 'left-first'; // Default
    }

    const node = this.nodes.get(address);
    if (!node) {
      return 'left-first';
    }

    // If user is placed in right leg, use right-first DFS
    return node.placedInLeg === 'right' ? 'right-first' : 'left-first';
  }

  /**
   * Check if user meets eligibility
   */
  checkEligibility(address: string, config: BinaryConfig): { eligible: boolean; reason: string } {
    const node = this.nodes.get(address);
    if (!node) {
      return { eligible: false, reason: 'User not found' };
    }

    if (node.personalLeftDirect === undefined && config.binaryEligibility.leftRequired > 0) {
      return { eligible: false, reason: `Missing left position (need ${config.binaryEligibility.leftRequired})` };
    }

    if (node.personalRightDirect === undefined && config.binaryEligibility.rightRequired > 0) {
      return { eligible: false, reason: `Missing right position (need ${config.binaryEligibility.rightRequired})` };
    }

    if (config.binaryEligibility.selfSponsoringCompulsory && node.sponsor === '') {
      return { eligible: false, reason: 'Self-sponsoring required but not set' };
    }

    return { eligible: true, reason: 'All requirements met' };
  }

  /**
   * Check daily matching capacity
   */
  canProcessMatch(address: string, config: BinaryConfig): { canProcess: boolean; reason: string } {
    const node = this.nodes.get(address);
    if (!node) {
      return { canProcess: false, reason: 'User not found' };
    }

    // Check daily cap
    const today = new Date().toDateString();
    const lastMatchDate = new Date(node.lastMatchDate).toDateString();
    const dailyMatches = lastMatchDate === today ? node.dailyMatchesUsed : 0;

    if (dailyMatches >= config.dailyMatchingCap) {
      return {
        canProcess: false,
        reason: `Daily matching cap reached (${config.dailyMatchingCap}/day)`,
      };
    }

    return { canProcess: true, reason: 'Ready for matching' };
  }
}
