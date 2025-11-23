/**
 * Global Matrix Placement - BFS Algorithm
 * 5-Level Matrix Structure (Unlimited Growth)
 * Each node has 3 children (left, middle, right)
 * First available spot filling using BFS
 */

export interface MatrixNode {
  address: string
  sponsor: string | null
  level: number
  position: number // Position index in level
  children: string[] // [left, middle, right] child addresses
  parentPosition: number
  joinedAt: number
}

export interface MatrixRegistry {
  totalUsers: number
  levelDistribution: Map<number, number>
  totalSpots: number
  firstAvailableLevel: number
  firstAvailablePosition: number
}

/**
 * Find next available position in matrix using BFS
 * Returns: [level, position, parentAddress]
 */
export function findNextAvailablePositionBFS(
  matrixTree: Map<string, MatrixNode>,
  rootAddress: string
): {
  level: number
  position: number
  parentAddress: string
  childPosition: number // 0=left, 1=middle, 2=right
  path: string[]
} {
  if (!matrixTree.has(rootAddress)) {
    return {
      level: 1,
      position: 0,
      parentAddress: rootAddress,
      childPosition: 0,
      path: [rootAddress],
    }
  }

  // BFS queue: track [address, level, position, path]
  const queue: Array<[string, number, number, string[]]> = [
    [rootAddress, 1, 0, [rootAddress]],
  ]

  while (queue.length > 0) {
    const [currentAddr, currentLevel, currentPos, path] = queue.shift()!
    const node = matrixTree.get(currentAddr)!

    // Check all 3 positions for availability
    for (let childPos = 0; childPos < 3; childPos++) {
      if (childPos >= node.children.length || !node.children[childPos]) {
        return {
          level: currentLevel + 1,
          position: currentPos * 3 + childPos,
          parentAddress: currentAddr,
          childPosition: childPos,
          path: [...path, currentAddr],
        }
      }
    }

    // All positions filled, add children to queue
    for (let childPos = 0; childPos < 3; childPos++) {
      if (childPos < node.children.length && node.children[childPos]) {
        const childAddr = node.children[childPos]
        queue.push([
          childAddr,
          currentLevel + 1,
          currentPos * 3 + childPos,
          [...path, currentAddr],
        ])
      }
    }
  }

  // Should never reach here
  return {
    level: 6,
    position: 0,
    parentAddress: rootAddress,
    childPosition: 0,
    path: [rootAddress],
  }
}

/**
 * Place user in matrix at available position
 */
export function placeUserInMatrix(
  user: string,
  parentAddress: string,
  childPosition: number,
  level: number,
  position: number,
  matrixTree: Map<string, MatrixNode>,
  timestamp: number
): MatrixNode {
  // Ensure parent exists
  if (!matrixTree.has(parentAddress)) {
    matrixTree.set(parentAddress, {
      address: parentAddress,
      sponsor: null,
      level: 1,
      position: 0,
      children: [],
      parentPosition: 0,
      joinedAt: timestamp,
    })
  }

  // Create new node
  const newNode: MatrixNode = {
    address: user,
    sponsor: parentAddress,
    level,
    position,
    children: [],
    parentPosition: childPosition,
    joinedAt: timestamp,
  }

  // Add to parent's children
  const parent = matrixTree.get(parentAddress)!
  parent.children[childPosition] = user

  // Add to tree
  matrixTree.set(user, newNode)

  return newNode
}

/**
 * Get matrix registry statistics
 */
export function getMatrixRegistry(matrixTree: Map<string, MatrixNode>): MatrixRegistry {
  const levelDistribution = new Map<number, number>()
  let totalSpots = 0
  let firstAvailableLevel = 0
  let firstAvailablePosition = 0

  for (const [, node] of matrixTree) {
    const count = levelDistribution.get(node.level) || 0
    levelDistribution.set(node.level, count + 1)
    totalSpots++

    // Calculate first available
    if (node.children.filter(c => c).length < 3) {
      if (firstAvailableLevel === 0 || node.level < firstAvailableLevel) {
        firstAvailableLevel = node.level
        firstAvailablePosition = node.position
      }
    }
  }

  return {
    totalUsers: matrixTree.size,
    levelDistribution,
    totalSpots,
    firstAvailableLevel,
    firstAvailablePosition,
  }
}

/**
 * Get all users at specific level
 */
export function getUsersByLevel(
  matrixTree: Map<string, MatrixNode>,
  level: number
): string[] {
  return Array.from(matrixTree.values())
    .filter(node => node.level === level)
    .map(node => node.address)
}

/**
 * Get user's upline (all sponsors up to root)
 */
export function getUserUpline(
  user: string,
  matrixTree: Map<string, MatrixNode>
): string[] {
  const upline: string[] = []
  let current: string | null = user

  while (current) {
    const node = matrixTree.get(current)
    if (!node) break
    upline.push(current)
    current = node.sponsor
  }

  return upline
}

/**
 * Get user's downline (all children recursively)
 */
export function getUserDownline(
  user: string,
  matrixTree: Map<string, MatrixNode>,
  includeUser: boolean = false
): string[] {
  const downline: string[] = []
  if (includeUser) downline.push(user)

  const node = matrixTree.get(user)
  if (!node) return downline

  for (const childAddr of node.children) {
    if (childAddr) {
      downline.push(childAddr)
      downline.push(...getUserDownline(childAddr, matrixTree, false))
    }
  }

  return downline
}

/**
 * Get users per level in matrix
 */
export function getMatrixStructure(
  matrixTree: Map<string, MatrixNode>
): Map<number, string[]> {
  const structure = new Map<number, string[]>()

  for (const [, node] of matrixTree) {
    if (!structure.has(node.level)) {
      structure.set(node.level, [])
    }
    structure.get(node.level)!.push(node.address)
  }

  return structure
}

/**
 * Validate matrix structure integrity
 */
export function validateMatrixStructure(matrixTree: Map<string, MatrixNode>): {
  isValid: boolean
  errors: string[]
} {
  const errors: string[] = []

  for (const [addr, node] of matrixTree) {
    // Validate level
    if (node.level < 1) {
      errors.push(`${addr}: Invalid level ${node.level}`)
    }

    // Validate sponsor relationship
    if (node.sponsor && matrixTree.has(node.sponsor)) {
      const parent = matrixTree.get(node.sponsor)!
      if (!parent.children.includes(addr)) {
        errors.push(`${addr}: Not in parent's children list`)
      }
    }

    // Validate children are level+1
    for (const childAddr of node.children) {
      if (childAddr && matrixTree.has(childAddr)) {
        const child = matrixTree.get(childAddr)!
        if (child.level !== node.level + 1) {
          errors.push(`${addr}: Child level mismatch`)
        }
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}
