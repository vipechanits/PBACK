# Binary Distribution - Your Example Clarified

## Your Example: 5 Pairs from 100 USDT

✅ **Correct Calculation:**

```
Total Volume:     100 USDT
Matched Pairs:    5
Commission Rate:  20%

Step 1: Calculate Total Commission
        100 USDT × 20% = 20 USDT total commission

Step 2: Split 50/50
        Distributed (50%):  20 × 50% = 10 USDT distributed
        Accumulated (50%):  20 × 50% = 10 USDT carry forward

Step 3: Distribute Equally Among 5 Pairs
        10 USDT ÷ 5 pairs = 2 USDT per pair ✓

Result Per Pair:
├─ User receives:    1 USDT
├─ Sponsor gets:     1 USDT
└─ Pair total:       2 USDT
```

## Implementation

### Smart Contract (BinaryStructure.sol)
```solidity
// 5 pairs matched from 100 USDT
uint256 totalVolume = 100e6;      // 100 USDT (6 decimals)
uint256 commission = (totalVolume * 20) / 100;  // 20 USDT
uint256 distributed = (commission * 50) / 100;  // 10 USDT (50%)
uint256 perPair = distributed / 5;              // 2 USDT per pair

// For each matched pair:
uint256 userShare = perPair / 2;    // 1 USDT
uint256 sponsorShare = perPair / 2; // 1 USDT

binaryCommissionBalance[user] += userShare;        // +1 USDT
binaryCommissionBalance[sponsor] += sponsorShare;  // +1 USDT
```

### Frontend Calculator
```typescript
import { calculateEqualDistribution } from '@/lib/binaryDistribution'

// 5 pairs matched, 100 USDT volume
const result = calculateEqualDistribution(100, 5)

// Output:
// - totalCommission: 20 USDT
// - totalDistributed: 10 USDT
// - perPairAmount: 2 USDT ✓
// - accumulatedAmount: 10 USDT (next cycle)
```

## Multi-Scenario Reference

| Pairs | Volume | Commission | Distributed | Per Pair | Accumulated |
|-------|--------|------------|-------------|----------|-------------|
| 1 | 100 USDT | 20 USDT | 10 USDT | **10 USDT** | 10 USDT |
| 2 | 100 USDT | 20 USDT | 10 USDT | **5 USDT** | 10 USDT |
| 3 | 100 USDT | 20 USDT | 10 USDT | **3.33 USDT** | 10 USDT |
| **5** | **100 USDT** | **20 USDT** | **10 USDT** | **2 USDT** | **10 USDT** |
| 10 | 100 USDT | 20 USDT | 10 USDT | **1 USDT** | 10 USDT |

## Flow for Next Cycle

### Cycle 1 (Your Example)
- Input: 100 USDT, 5 pairs
- Distributed: 10 USDT (2 per pair)
- Carry Forward: 10 USDT

### Cycle 2
- New Volume: 100 USDT (left)
- + Spillover: 10 USDT
- Total: 110 USDT
- 5 pairs matched
- Commission: 110 × 20% = 22 USDT
- Distributed: 22 × 50% = 11 USDT
- **Per Pair: 11 ÷ 5 = 2.2 USDT** (increased!)
- Carry Forward: 11 USDT

## Key Takeaways

✅ **50% Equal Distribution** - Divided evenly among matched pairs
✅ **50% Carry Forward** - Accumulates for next cycle
✅ **Per Pair Formula** - (Commission × 50%) ÷ Number of Pairs
✅ **No Loss** - Accumulated amount always benefits future payouts
✅ **Compounding** - Spillover + new volume = increasing per-pair payouts over time
