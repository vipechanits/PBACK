/**
 * DFS Binary Placement - Complete Implementation
 * Depth-First Search for optimal binary tree placement
 */

export interface BinaryTreeNode {
  address: string
  sponsor: string | null
  leftChild: string | null
  rightChild: string | null
  depth?: number
}

export interface DFSPlacementResult {
  parentAddress: string
  side: 'left' | 'right'
  path: string[] // Full path from sponsor to placement
  depth: number
  reason: string
}

export interface DFSTraversalData {
  nodes: string[]
  order: 'pre-order' | 'in-order' | 'post-order'
  depth: number
}

export interface TreeStats {
  totalNodes: number
  leftSubtreeSize: number
  rightSubtreeSize: number
  maxDepth: number
  isBalanced: boolean
  imbalance: number
}

/**
 * ============================================================================
 * DFS PLACEMENT - Core Algorithm
 * ============================================================================
 * Strategy: Left-First Depth-First Search
 * Step 1: If LEFT empty → PLACE LEFT
 * Step 2: If LEFT filled, RIGHT empty → PLACE RIGHT (1:1 match achieved)
 * Step 3: If BOTH filled → Recurse LEFT subtree (DFS)
 */

export function findDFSPlacementPosition(
  sponsor: string,
  tree: Map<string, BinaryTreeNode>,
  depth: number = 0
): DFSPlacementResult {
  const node = tree.get(sponsor)

  if (!node) {
    return {
      parentAddress: sponsor,
      side: 'left',
      path: [sponsor],
      depth,
      reason: 'Sponsor not in tree - place as LEFT',
    }
  }

  // Step 1: LEFT position empty
  if (!node.leftChild) {
    return {
      parentAddress: sponsor,
      side: 'left',
      path: [sponsor],
      depth,
      reason: '✓ LEFT position available',
    }
  }

  // Step 2: LEFT filled, RIGHT empty
  if (!node.rightChild) {
    return {
      parentAddress: sponsor,
      side: 'right',
      path: [sponsor],
      depth,
      reason: '✓ RIGHT position available - 1:1 match achieved',
    }
  }

  // Step 3: BOTH filled - recurse to LEFT subtree (DFS)
  const leftResult = findDFSPlacementPosition(node.leftChild, tree, depth + 1)
  return {
    parentAddress: leftResult.parentAddress,
    side: leftResult.side,
    path: [sponsor, ...leftResult.path],
    depth: leftResult.depth,
    reason: `DFS recursion to LEFT subtree: ${leftResult.reason}`,
  }
}

/**
 * ============================================================================
 * DFS TRAVERSAL - Multiple Orders
 * ============================================================================
 */

/**
 * Pre-order DFS: Visit node → Left subtree → Right subtree
 */
export function dfsPreOrder(
  sponsor: string | null,
  tree: Map<string, BinaryTreeNode>,
  result: string[] = []
): string[] {
  if (!sponsor) return result

  const node = tree.get(sponsor)
  if (!node) return result

  result.push(node.address) // Visit
  dfsPreOrder(node.leftChild, tree, result) // Left
  dfsPreOrder(node.rightChild, tree, result) // Right

  return result
}

/**
 * In-order DFS: Left subtree → Visit node → Right subtree
 */
export function dfsInOrder(
  sponsor: string | null,
  tree: Map<string, BinaryTreeNode>,
  result: string[] = []
): string[] {
  if (!sponsor) return result

  const node = tree.get(sponsor)
  if (!node) return result

  dfsInOrder(node.leftChild, tree, result) // Left
  result.push(node.address) // Visit
  dfsInOrder(node.rightChild, tree, result) // Right

  return result
}

/**
 * Post-order DFS: Left subtree → Right subtree → Visit node
 */
export function dfsPostOrder(
  sponsor: string | null,
  tree: Map<string, BinaryTreeNode>,
  result: string[] = []
): string[] {
  if (!sponsor) return result

  const node = tree.get(sponsor)
  if (!node) return result

  dfsPostOrder(node.leftChild, tree, result) // Left
  dfsPostOrder(node.rightChild, tree, result) // Right
  result.push(node.address) // Visit

  return result
}

/**
 * ============================================================================
 * TREE ANALYSIS - Balance & Statistics
 * ============================================================================
 */

/**
 * Calculate tree depth at node
 */
export function getTreeDepth(sponsor: string | null, tree: Map<string, BinaryTreeNode>): number {
  if (!sponsor) return 0

  const node = tree.get(sponsor)
  if (!node) return 0

  const leftDepth = getTreeDepth(node.leftChild, tree)
  const rightDepth = getTreeDepth(node.rightChild, tree)

  return 1 + Math.max(leftDepth, rightDepth)
}

/**
 * Calculate subtree sizes
 */
export function getSubtreeSize(sponsor: string | null, tree: Map<string, BinaryTreeNode>): number {
  if (!sponsor) return 0

  const node = tree.get(sponsor)
  if (!node) return 0

  const leftSize = getSubtreeSize(node.leftChild, tree)
  const rightSize = getSubtreeSize(node.rightChild, tree)

  return 1 + leftSize + rightSize
}

/**
 * Check if tree is balanced at node
 */
export function isTreeBalanced(sponsor: string | null, tree: Map<string, BinaryTreeNode>): boolean {
  if (!sponsor) return true

  const node = tree.get(sponsor)
  if (!node) return true

  const leftDepth = getTreeDepth(node.leftChild, tree)
  const rightDepth = getTreeDepth(node.rightChild, tree)
  const difference = Math.abs(leftDepth - rightDepth)

  if (difference > 1) return false

  return isTreeBalanced(node.leftChild, tree) && isTreeBalanced(node.rightChild, tree)
}

/**
 * Get complete tree statistics
 */
export function getTreeStats(sponsor: string | null, tree: Map<string, BinaryTreeNode>): TreeStats {
  const totalNodes = getSubtreeSize(sponsor, tree)
  const maxDepth = getTreeDepth(sponsor, tree)
  const balanced = isTreeBalanced(sponsor, tree)
  const node = tree.get(sponsor || '')

  let leftSubtreeSize = 0
  let rightSubtreeSize = 0
  let imbalance = 0

  if (node && sponsor) {
    leftSubtreeSize = getSubtreeSize(node.leftChild, tree)
    rightSubtreeSize = getSubtreeSize(node.rightChild, tree)
    imbalance = Math.abs(leftSubtreeSize - rightSubtreeSize)
  }

  return {
    totalNodes,
    leftSubtreeSize,
    rightSubtreeSize,
    maxDepth,
    isBalanced: balanced,
    imbalance,
  }
}

/**
 * ============================================================================
 * TREE VISUALIZATION
 * ============================================================================
 */

/**
 * Generate ASCII tree visualization
 */
export function visualizeTree(
  sponsor: string | null,
  tree: Map<string, BinaryTreeNode>,
  prefix: string = '',
  isLeft: boolean = true
): string {
  if (!sponsor) return ''

  const node = tree.get(sponsor)
  if (!node) return ''

  const addr = `${node.address.substring(0, 6)}...${node.address.substring(node.address.length - 4)}`
  let result = prefix + (isLeft ? '├─ ' : '└─ ') + addr + '\n'

  const children = [
    { child: node.leftChild, isLeft: true, label: 'L' },
    { child: node.rightChild, isLeft: false, label: 'R' },
  ]

  for (const { child, isLeft: childIsLeft, label } of children) {
    if (child) {
      const nextPrefix = prefix + (isLeft ? '│  ' : '   ')
      result += visualizeTree(child, tree, nextPrefix, childIsLeft)
    } else {
      const marker = isLeft ? '├─ ' : '└─ '
      result += prefix + marker + `[${label} EMPTY]\n`
    }
  }

  return result
}

/**
 * ============================================================================
 * PLACEMENT VALIDATION & ELIGIBILITY
 * ============================================================================
 */

/**
 * Validate placement eligibility
 */
export function validatePlacementEligibility(
  user: string,
  sponsor: string | null,
  tree: Map<string, BinaryTreeNode>
): {
  isEligible: boolean
  reason: string
} {
  if (!sponsor || sponsor === '0x' || sponsor === '') {
    return { isEligible: false, reason: 'No sponsor - self-sponsoring required' }
  }

  const sponsorNode = tree.get(sponsor)
  if (!sponsorNode) {
    return { isEligible: false, reason: 'Sponsor not in binary tree' }
  }

  if (user.toLowerCase() === sponsor.toLowerCase()) {
    return { isEligible: false, reason: 'Cannot place user as own sponsor' }
  }

  if (tree.has(user)) {
    return { isEligible: false, reason: 'User already placed in tree' }
  }

  return { isEligible: true, reason: 'Eligible for placement' }
}

/**
 * Get placement recommendations
 */
export function getPlacementRecommendation(
  sponsor: string | null,
  tree: Map<string, BinaryTreeNode>
): {
  action: string
  priority: 'critical' | 'high' | 'normal'
  reason: string
} {
  if (!sponsor) {
    return {
      action: 'Register sponsor first',
      priority: 'critical',
      reason: 'Sponsor not in tree',
    }
  }

  const node = tree.get(sponsor)
  if (!node) {
    return {
      action: 'Register sponsor first',
      priority: 'critical',
      reason: 'Sponsor address not found',
    }
  }

  if (!node.leftChild) {
    return {
      action: 'Fill LEFT position',
      priority: 'critical',
      reason: 'Left side empty - achieve 1:1 match',
    }
  }

  if (!node.rightChild) {
    return {
      action: 'Fill RIGHT position',
      priority: 'critical',
      reason: 'Complete 1:1 matching immediately',
    }
  }

  const stats = getTreeStats(sponsor, tree)
  if (!stats.isBalanced) {
    const side = stats.leftSubtreeSize > stats.rightSubtreeSize ? 'right' : 'left'
    return {
      action: `Prioritize ${side.toUpperCase()} subtree`,
      priority: 'high',
      reason: `Tree imbalanced (${stats.leftSubtreeSize} L vs ${stats.rightSubtreeSize} R)`,
    }
  }

  return {
    action: 'Continue balanced growth',
    priority: 'normal',
    reason: 'Tree well-balanced - continue natural DFS growth',
  }
}

/**
 * ============================================================================
 * UTILITY FUNCTIONS
 * ============================================================================
 */

/**
 * Find path from root to target node
 */
export function findPath(
  sponsor: string | null,
  target: string,
  tree: Map<string, BinaryTreeNode>,
  path: string[] = []
): string[] | null {
  if (!sponsor) return null

  const node = tree.get(sponsor)
  if (!node) return null

  path.push(node.address)

  if (node.address === target) {
    return path
  }

  let result = findPath(node.leftChild, target, tree, [...path])
  if (result) return result

  result = findPath(node.rightChild, target, tree, [...path])
  if (result) return result

  return null
}

/**
 * Count nodes at each level
 */
export function countByLevel(sponsor: string | null, tree: Map<string, BinaryTreeNode>): Map<number, number> {
  const counts = new Map<number, number>()

  function traverse(node: string | null, level: number) {
    if (!node) return
    const treeNode = tree.get(node)
    if (!treeNode) return

    counts.set(level, (counts.get(level) || 0) + 1)
    traverse(treeNode.leftChild, level + 1)
    traverse(treeNode.rightChild, level + 1)
  }

  traverse(sponsor, 0)
  return counts
}

/**
 * Format DFS placement result as string
 */
export function formatPlacementResult(result: DFSPlacementResult): string {
  return `
DFS PLACEMENT RESULT
═════════════════════
Parent: ${result.parentAddress.substring(0, 10)}...
Side: ${result.side.toUpperCase()}
Depth: ${result.depth}
Path: ${result.path.map(p => p.substring(0, 6)).join(' → ')}
Reason: ${result.reason}
  `.trim()
}
