# Global Matrix - 5 Level Implementation

## Overview
Global unlimited matrix structure using BFS (Breadth-First Search) placement algorithm. Each node has 3 children. 5-level matrix distributes 50% commission (10% per level).

## Features

### 1. BFS Placement Algorithm
- Finds first available position in matrix
- Each user gets 3 spots: left, middle, right
- Returns: level, position, parent address, child position

```
findNextAvailablePositionBFS()
├─ Input: Matrix tree, root address
├─ Algorithm: Queue-based BFS traversal
└─ Output: Next available level/position
```

### 2. 63-Spot Matrix View
Tracks users across 5 levels:
- **Level 1**: 1 spot (root)
- **Level 2**: 3 spots (3 children)
- **Level 3**: 9 spots (3×3)
- **Level 4**: 27 spots (3×9)
- **Level 5**: 23 spots (to reach 63 total)

### 3. Commission Distribution
- **50% Total**: Matrix receives 50% of all commissions
- **5 Levels**: 10% per level
- **Upline Bonus**: Distributed to all upline members

### 4. Global Registry
Track every user's position, level, and metrics:
- Position in matrix (level + spot number)
- Sponsor relationship
- Downline count
- Commission earned

## Usage

### Frontend - Place User in Matrix
```typescript
import { findNextAvailablePositionBFS, placeUserInMatrix } from '@/lib/matrixPlacement'

// Find next spot
const nextSpot = findNextAvailablePositionBFS(matrixTree, rootAddress)

// Place user
const node = placeUserInMatrix(
  userAddress,
  nextSpot.parentAddress,
  nextSpot.childPosition,
  nextSpot.level,
  nextSpot.position,
  matrixTree,
  Date.now()
)
```

### Frontend - Calculate Matrix Commission
```typescript
import { calculateMatrixCommission } from '@/lib/matrixCommission'

// Get user's upline
const upline = getUserUpline(userAddress, matrixTree)

// Calculate commission
const commission = calculateMatrixCommission(100, upline)

// Output:
// - level1Commission: 10 USDT
// - level2Commission: 10 USDT
// - level3Commission: 10 USDT
// - level4Commission: 10 USDT
// - level5Commission: 10 USDT
// - totalCommission: 50 USDT
```

### Frontend - View Matrix Registry
```typescript
import { MatrixRegistry } from '@/lib/matrixRegistry'

const registry = new MatrixRegistry()

// Get stats
const stats = registry.getStats()

// Get 63-spot view
const view = registry.getMatrixSpotView()

// Get next available
const nextSpot = registry.getNextAvailableSpot()
```

## Smart Contract Integration

### Contract Functions Needed
```solidity
// Register user in matrix
function registerInMatrix(
    address _user,
    address _sponsor
) external onlyOwner

// Process matrix transaction
function processMatrixTransaction(
    address _user,
    uint256 _amount
) external

// Get user's upline
function getMatrixUpline(
    address _user
) external view returns (address[5] memory)

// Get user's position
function getUserMatrixPosition(
    address _user
) external view returns (
    uint256 level,
    uint256 position,
    uint256 spotNumber
)
```

## Example: Full Flow

**Step 1: User Registration**
```
User A joins → Placed in Level 1, Position 0
```

**Step 2: First 3 Users Join**
```
User B → Placed under A, Left (Level 2, Position 0)
User C → Placed under A, Middle (Level 2, Position 1)
User D → Placed under A, Right (Level 2, Position 2)
All 3 spots of A filled!
```

**Step 3: More Users Join**
```
User E → Placed under B, Left (Level 3, Position 0)
User F → Placed under B, Middle (Level 3, Position 1)
... and so on
```

**Step 4: Commission Distribution**
```
Transaction: 100 USDT
Upline: [A, Sponsor_A, Sponsor_Sponsor_A, ...]

Commission:
├─ Level 1 (A): 10 USDT
├─ Level 2: 10 USDT
├─ Level 3: 10 USDT
├─ Level 4: 10 USDT
└─ Level 5: 10 USDT
Total: 50 USDT distributed
```

## BFS Algorithm Explanation

**Breadth-First Search (BFS) Placement:**
1. Start at root node
2. Check all 3 children positions
3. If spot available, place user there
4. If all 3 filled, add to queue
5. Move to next level
6. Repeat until available spot found

**Result:**
- Fills level-by-level from left to right
- Balanced matrix structure
- Fair position distribution
- All users eventually placed (unlimited)

## Matrix Structure Examples

### Small Matrix (12 users)
```
              Level 1 (1 user)
                    A
              /      |      \
        B(L)    C(M)    D(R)     ← Level 2 (3 users)
        /|\      /|\      /|\
       ... (9 more)         ← Level 3 (9 spots, 8 filled)
```

### 63-Spot Capacity
```
Level 1:  1 spot   (1 total)
Level 2:  3 spots  (4 total)
Level 3:  9 spots  (13 total)
Level 4:  27 spots (40 total)
Level 5:  23 spots (63 total)
```

## Registry Display

```
GLOBAL MATRIX REGISTRY
═══════════════════════════════════
Total Users:        42
Max Level Reached:  4

Level Distribution:
  Level 1: 1 users
  Level 2: 3 users
  Level 3: 9 users
  Level 4: 27 users
  Level 5: 2 users

63-Spot Matrix View:
  Level 1: 1/1 spots filled (0 available)
  Level 2: 3/3 spots filled (0 available)
  Level 3: 9/9 spots filled (0 available)
  Level 4: 26/27 spots filled (1 available)
  Level 5: 2/23 spots filled (21 available)

Next Available Spot:
  Level 4, Position 26, Spot #40
```

## Key Characteristics

✅ **Unlimited Growth** - No maximum size, can keep growing
✅ **BFS Fairness** - Users placed in order received
✅ **Level-by-Level** - Balanced distribution across levels
✅ **Commission Bonus** - 10% per level up to 5 levels
✅ **Global Registry** - Track all users and positions
✅ **63-Spot Tracking** - Monitor matrix fill status

## Files Created

1. **`lib/matrixPlacement.ts`** - BFS placement algorithm
2. **`lib/matrixCommission.ts`** - 5-level commission distribution
3. **`lib/matrixRegistry.ts`** - Global matrix registry
4. **`MATRIX_IMPLEMENTATION.md`** - This guide

## Next Steps

1. Create Matrix smart contract (MatrixStructure.sol)
2. Create Matrix frontend component (MatrixView.tsx)
3. Integrate with Dashboard
4. Test with sample users
