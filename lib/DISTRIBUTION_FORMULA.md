# Binary Distribution Formula

## Equal Distribution Logic

### Formula Breakdown
```
Matched Volume: V USDT
Matched Pairs: P
Commission Rate: 20%

Step 1: Total Commission
        Commission = V × 20%

Step 2: Distributed Amount (50%)
        Distributed = Commission × 50%
        
Step 3: Per Pair Amount
        Per Pair = Distributed ÷ P

Step 4: Accumulated (50%)
        Accumulated = Commission × 50%
        (Carries forward to next cycle)
```

## Example: 5 Pairs, 100 USDT

```
Input:
├─ Total Volume:    100 USDT
├─ Matched Pairs:   5
└─ Commission Rate: 20%

Calculation:
├─ Total Commission:    100 × 20% = 20 USDT
├─ Distributed (50%):   20 × 50% = 10 USDT
├─ Per Pair Amount:     10 ÷ 5 = 2 USDT each
└─ Accumulated (50%):   20 × 50% = 10 USDT (carry forward)

Output:
├─ Each pair gets:      2 USDT total (user 1 + sponsor 1 = 2)
├─ User receives:       1 USDT
├─ Sponsor receives:    1 USDT
└─ Next cycle add:      10 USDT spillover
```

## Scenarios

### Scenario 1: 1 Pair, 100 USDT
- Commission: 100 × 20% = 20 USDT
- Distributed: 20 × 50% = 10 USDT
- Per Pair: 10 ÷ 1 = **10 USDT each**
- Accumulated: 10 USDT

### Scenario 2: 2 Pairs, 100 USDT
- Commission: 100 × 20% = 20 USDT
- Distributed: 20 × 50% = 10 USDT
- Per Pair: 10 ÷ 2 = **5 USDT each**
- Accumulated: 10 USDT

### Scenario 3: 3 Pairs, 100 USDT
- Commission: 100 × 20% = 20 USDT
- Distributed: 20 × 50% = 10 USDT
- Per Pair: 10 ÷ 3 = **3.33 USDT each**
- Accumulated: 10 USDT

### Scenario 4: 5 Pairs, 100 USDT
- Commission: 100 × 20% = 20 USDT
- Distributed: 20 × 50% = 10 USDT
- Per Pair: 10 ÷ 5 = **2 USDT each**
- Accumulated: 10 USDT

### Scenario 5: 10 Pairs, 100 USDT
- Commission: 100 × 20% = 20 USDT
- Distributed: 20 × 50% = 10 USDT
- Per Pair: 10 ÷ 10 = **1 USDT each**
- Accumulated: 10 USDT

## Per-Pair Distribution Breakdown

Each matched pair receives equal distribution:
```
Total Distributed / Number of Pairs = Per Pair Amount

Per Pair = Commission × 50% / Pairs

For each pair:
├─ User earns:     Per Pair / 2
└─ Sponsor earns:  Per Pair / 2
```

## Carried Forward Amount

```
Accumulated for next cycle = Commission × 50%

This amount:
├─ Carries forward to next matching cycle
├─ Adds to new volume (left or right side)
├─ Continues matching process
└─ Never lost - always benefits future payouts
```

## Multi-Cycle Example

### Cycle 1: 5 Pairs, 100 USDT
- Distributed: 10 USDT (2 per pair)
- Carry Forward: 10 USDT

### Cycle 2: 5 Pairs, 100 USDT + 10 Spillover
- Total Volume: 110 USDT
- Commission: 110 × 20% = 22 USDT
- Distributed: 22 × 50% = 11 USDT
- Per Pair: 11 ÷ 5 = 2.2 USDT each
- Carry Forward: 11 USDT

## Smart Contract Implementation

```solidity
// Calculate per-pair distribution
function calculatePerPairAmount(
    uint256 totalVolume,
    uint256 matchedPairs
) internal pure returns (uint256) {
    uint256 commission = (totalVolume * 20) / 100;
    uint256 distributed = (commission * 50) / 100;
    return distributed / matchedPairs;  // Per pair
}

// Example: 5 pairs, 100 USDT
// commission = 100 * 20 / 100 = 20
// distributed = 20 * 50 / 100 = 10
// perPair = 10 / 5 = 2 USDT
```

## Key Points

✅ **50% Distributed**: Divided equally among matched pairs
✅ **50% Accumulated**: Carries forward automatically
✅ **Per Pair Split**: User and Sponsor each get half the per-pair amount
✅ **Spillover Automatic**: No manual carry-forward needed
✅ **Compounding**: Spillover + new volume = more future payouts
