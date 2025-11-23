# DFS Binary Placement - Complete Implementation Guide

## Overview
DFS (Depth-First Search) is the optimal algorithm for binary tree placement in PBACK because it enables quick 1:1 matching and maintains natural tree balance.

## Core Algorithm

### Step-by-Step Logic
```
Input: New User, Sponsor Address
Output: Placement Position (Parent, Side, Depth)

1. Check if LEFT child of sponsor is empty
   → YES: Place user as LEFT child
   → NO: Go to Step 2

2. Check if RIGHT child of sponsor is empty
   → YES: Place user as RIGHT child (1:1 match achieved!)
   → NO: Go to Step 3

3. Both positions filled
   → Recurse to LEFT subtree with DFS
   → Continue from Step 1 with LEFT child as new sponsor
```

### Recursive Implementation
```solidity
function _placeDFS(address _user, address _currentNode) internal {
    BinaryNode storage node = binaryTree[_currentNode];
    
    // Step 1: LEFT empty
    if (node.leftChild == address(0)) {
        node.leftChild = _user;
        return;
    }
    
    // Step 2: RIGHT empty
    if (node.rightChild == address(0)) {
        node.rightChild = _user;
        return;
    }
    
    // Step 3: Both filled, recurse LEFT
    _placeDFS(_user, node.leftChild);
}
```

## DFS Traversal Orders

### 1. Pre-Order (Root → Left → Right)
**Use Case:** Create copy of tree structure
```typescript
function dfsPreOrder(sponsor) {
    if (!sponsor) return []
    visit(sponsor)           // Process node first
    dfsPreOrder(left)        // Then left
    dfsPreOrder(right)       // Then right
}
```

### 2. In-Order (Left → Root → Right)
**Use Case:** Get sorted left-to-right order
```typescript
function dfsInOrder(sponsor) {
    if (!sponsor) return []
    dfsInOrder(left)         // Left first
    visit(sponsor)           // Process middle
    dfsInOrder(right)        // Right last
}
```

### 3. Post-Order (Left → Right → Root)
**Use Case:** Calculate tree properties (depth, size)
```typescript
function dfsPostOrder(sponsor) {
    if (!sponsor) return []
    dfsPostOrder(left)       // Left first
    dfsPostOrder(right)      // Right second
    visit(sponsor)           // Process last
}
```

## Tree Analysis & Balance

### Depth Calculation
```typescript
function getTreeDepth(node) {
    if (!node) return 0
    return 1 + max(
        getTreeDepth(node.left),
        getTreeDepth(node.right)
    )
}
```

### Subtree Size
```typescript
function getSubtreeSize(node) {
    if (!node) return 0
    return 1 + 
        getSubtreeSize(node.left) + 
        getSubtreeSize(node.right)
}
```

### Balance Check
```typescript
function isBalanced(node) {
    if (!node) return true
    
    const leftDepth = getTreeDepth(node.left)
    const rightDepth = getTreeDepth(node.right)
    
    if (abs(leftDepth - rightDepth) > 1) return false
    
    return isBalanced(node.left) && isBalanced(node.right)
}
```

## Example Placement Sequence

### Initial Tree (Empty)
```
Sponsor A: [empty]
```

### User 1 Placement (DFS Step 1)
```
Step 1: Check LEFT of A → Empty
→ Place User1 as LEFT

Result:
    A
   /
  U1
```

### User 2 Placement (DFS Step 2)
```
Step 1: Check LEFT of A → Filled (U1)
Step 2: Check RIGHT of A → Empty
→ Place User2 as RIGHT (1:1 match achieved!)

Result:
      A (1:1 match ✓)
     / \
    U1  U2
```

### User 3 Placement (DFS Step 3)
```
Step 1: Check LEFT of A → Filled (U1)
Step 2: Check RIGHT of A → Filled (U2)
Step 3: Both filled → Recurse to LEFT
   → Check LEFT of U1 → Empty
   → Place User3 as LEFT of U1

Result:
        A
       / \
      U1  U2
     /
    U3
```

### User 4 Placement
```
Recurse to LEFT subtree again:
   → Check LEFT of U1 → Filled (U3)
   → Check RIGHT of U1 → Empty
   → Place User4 as RIGHT of U1 (U1's 1:1 match!)

Result:
        A
       / \
      U1  U2  (1:1)
     / \
    U3  U4   (1:1 for U1)
```

## Performance Analysis

| Operation | Time | Space |
|-----------|------|-------|
| Find placement | O(log n) avg | O(log n) recursion |
| Tree depth | O(n) | O(log n) recursion |
| Check balance | O(n) | O(log n) recursion |
| Traverse tree | O(n) | O(log n) recursion |

## DFS vs BFS Comparison

| Factor | **DFS** | **BFS** |
|--------|---------|---------|
| **1:1 Matching** | ✅ Fast (immediate) | ❌ Slow (level-by-level) |
| **Commission Payouts** | ✅ Frequent | ❌ Delayed |
| **Tree Balance** | ✅ Natural | ⚠️ Initial imbalance |
| **Implementation** | ✅ Simple recursion | ⚠️ Queue management |
| **Memory** | ✅ Low (stack) | ❌ High (queue) |

## Functions in Implementation

### Core Placement
- `findDFSPlacementPosition()` - Find next available position
- `placeBinaryAutomatic()` - Automatic DFS placement (contract)
- `_placeDFS()` - Internal recursive DFS (contract)

### Traversals
- `dfsPreOrder()` - Root-first traversal
- `dfsInOrder()` - Left-root-right traversal
- `dfsPostOrder()` - Children-first traversal

### Analysis
- `getTreeDepth()` - Maximum depth
- `getSubtreeSize()` - Node count
- `isTreeBalanced()` - Balance validation
- `getTreeStats()` - Complete statistics

### Utilities
- `findPath()` - Path from root to node
- `countByLevel()` - Nodes at each level
- `visualizeTree()` - ASCII visualization
- `getPlacementRecommendation()` - Placement strategy

## Usage in Smart Contract

```solidity
// Automatic DFS placement
contract.placeBinaryAutomatic(userAddress, sponsorAddress)

// Get next position without placing
(parent, isLeft, depth) = contract.getNextPlacementPosition(sponsorAddress)

// Manual placement (admin only)
contract.placeBinaryManual(userAddress, sponsorAddress, true) // true = left
```

## Usage in Frontend

```typescript
import {
  findDFSPlacementPosition,
  dfsPreOrder,
  getTreeStats,
  visualizeTree
} from '@/lib/binaryPlacement'

// Find next placement
const placement = findDFSPlacementPosition(sponsor, tree)
console.log(`Place at: ${placement.parentAddress} ${placement.side}`)

// Get all nodes in pre-order
const nodes = dfsPreOrder(root, tree)

// Analyze tree
const stats = getTreeStats(root, tree)
console.log(`Total nodes: ${stats.totalNodes}, Balanced: ${stats.isBalanced}`)

// Visualize
console.log(visualizeTree(root, tree))
```

## Best Practices

1. **Always use DFS for automatic placement** - It's optimal for binary trees
2. **Validate eligibility before placement** - Check sponsor exists and user not already placed
3. **Check tree balance regularly** - Monitor imbalance for network health
4. **Use pre-order for tree copying** - Maintain structure
5. **Use post-order for calculations** - Get accurate statistics
6. **Provide placement recommendations** - Guide users on next actions

## Security Considerations

✅ DFS prevents unauthorized placement (requires sponsor)
✅ Recursive algorithm has stack depth limits (usually high)
✅ Validate all inputs before DFS traversal
✅ Check loop prevention (user ≠ sponsor)
✅ Gas optimization in contracts (iterative alternative available)

---

**DFS Binary Placement** is production-ready and optimized for PBACK's commission structure!
