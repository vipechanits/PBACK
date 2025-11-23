# Re-Entry System - Infinity Cycling (Updated)

## Overview
PBACK implements an infinity cycling mechanism where users can continuously re-enter the system with accumulated commissions. All earnings flow to a separate re-entry wallet, enabling automatic cycle progression.

## How It Works

### Cycle 1 (Initial Joining)
1. User joins with minimum 10 USDT
2. Placed in binary tree (DFS, left-first)
3. Placed in global matrix (BFS, first available)
4. Earns all 4 commission types (100% total)
5. **100% of earnings → Re-entry wallet**

### Cycle 2+ (Re-Entry)
1. Re-entry wallet accumulates 10+ USDT
2. User triggers re-entry
3. Same sponsor maintained (no sponsor change)
4. **Binary bubble count increases** (no new tree - same binary position, matching count increases)
5. New matrix position assigned in global matrix
6. Earns all 4 commission types again
7. **100% of new earnings → Cycle 2 re-entry wallet**
8. Process repeats infinitely

## Commission Flow (Re-Entry Example)

**Cycle 1:**
- Transaction: 100 USDT
- Commission Earned: 100 USDT (20% + 20% + 50% + 10%)
- Destination: **Re-Entry Wallet (not paid out)**

**User Re-Enters:**
- Re-Entry Wallet: 100+ USDT
- Triggers re-entry → Creates Cycle 2
- User re-joins with same sponsor
- Binary bubble count: 1 (increased from 0)
- New matrix position assigned

**Cycle 2:**
- Transaction: 100 USDT
- Commission Earned: 100 USDT
- Destination: **Cycle 2 Re-Entry Wallet**

## Key Features

✅ **Same Sponsor Always**
- Sponsor relationship maintained across all cycles
- Enables team growth continuation

✅ **Binary Bubble Count (No Separate Trees)**
- Binary bubble count increases with each re-entry
- Same binary position maintained
- Matching count accumulates for binary commission calculation

✅ **Separate Matrix Trees**
- Each cycle gets new matrix position
- BFS algorithm for fair placement
- Unlimited matrix growth

✅ **Automatic Cycle Tracking**
- Track current cycle (1, 2, 3, ...)
- Store cycle history with timestamps
- Commission earned/deducted per cycle

✅ **Infinite Growth**
- No maximum cycle limit
- Users can re-enter forever
- Lifetime commission accumulation

## Data Structure

### ReEntryUser
```typescript
address: string
sponsor: string (never changes)
currentCycle: number
totalCycles: number
reEntryWallet: number
binaryBubbleCount: number // Binary matching count (increases per cycle)
cycleHistory: CycleData[]
lastReEntryTimestamp: number
```

### CycleData (per cycle)
```typescript
cycle: number (1, 2, 3, ...)
joinTimestamp: number
binaryBubbleCount: number // Bubble count for this cycle
matrixLevel: number
matrixPosition: number
commissionEarned: number (cycle 1: 100 USDT, cycle 2: 150 USDT, etc.)
commissionDeducted: number (100% of earned)
```

## Smart Contract Functions

### `initializeForReEntry(address user, address sponsor)`
- Sets up user for re-entry system
- Creates initial cycle (Cycle 1)
- Stores sponsor permanently

### `addCommissionToReEntryWallet(address user, uint256 amount)`
- Routes all earned commissions to wallet
- Updates cycle commission data
- Called automatically after each transaction

### `processReEntry(address user)`
- Validates minimum 10 USDT requirement
- Clears re-entry wallet
- Increments cycle counter
- **Increments binary bubble count**
- Creates new cycle entry
- Transfers USDT to user for re-joining

### `recordCycleData(...)`
- Records matrix placement per cycle (binary position not needed)
- Stores bubble count and matrix info for analytics
- Enables history tracking

## Frontend Component

### ReEntryManagement.tsx
Features:
- **View Wallet Status**: Current cycle, wallet balance, total earned, bubble count
- **Check Eligibility**: Auto-check if 10+ USDT accumulated
- **Process Re-Entry**: One-click cycle advancement
- **Cycle History**: View all cycles with bubble counts and earnings
- **Same Sponsor Display**: Confirm sponsor not changing

## Example Scenario

### Year 1 - User Alice
- **Cycle 1**: Joins (100 USDT) → Bubble Count: 0 → Earns 100 USDT → Re-entry wallet: 100
- **Cycle 2**: Re-enters → Bubble Count: 1 → New matrix → Earns 150 USDT → Re-entry wallet: 150
- **Cycle 3**: Re-enters → Bubble Count: 2 → New matrix → Earns 200 USDT → Re-entry wallet: 200
- **Cycle 4**: Re-enters → Bubble Count: 3 → New matrix → Re-entry wallet: 250

**Total Earned**: 650 USDT (across 4 cycles)
**Lifetime Sponsor**: Same person (Bob)
**Current Position**: Cycle 4 (Bubble Count: 3, new matrix position)

## Revenue Model

### Network Level
- Each re-entry increases binary bubble count (multiplier effect)
- Sponsor benefits from cycle 2+ re-entrants
- Commission multiplier effect per cycle via bubble count

### User Level
- Unlimited earning potential
- Cycling cost = just transaction fees
- No additional investment needed
- Only re-entry wallet threshold (10 USDT minimum)

## Dashboard Integration

New "Re-Entry Cycles" tab shows:
- Current cycle number
- Binary bubble count (increases per re-entry)
- Re-entry wallet balance
- Total lifetime earned
- Sponsor (static)
- Eligibility status
- Action button to process re-entry
- History of all cycles with bubble counts

## Binary Bubble Count Mechanism

**How Bubble Count Works:**
- Cycle 1: User placed in binary position (left or right), Bubble Count = 0
- Re-entry: Binary position stays same, bubble count increases by 1
- Matching: Binary commission uses cumulative bubble count for calculations

**Example - 4 Cycles:**
```
Cycle 1: Bubble Count = 0 → Baseline matching
Cycle 2: Bubble Count = 1 → Matching count increases
Cycle 3: Bubble Count = 2 → Matching count increases
Cycle 4: Bubble Count = 3 → Matching count increases exponentially

Result: Exponentially growing binary commission potential
```

## Commission Growth Example

**Single User - 4 Cycles (with bubble count multiplier)**
```
Cycle 1: 100 × 1.0 = 100 USDT (bubble count: 0)
Cycle 2: 100 × 1.5 = 150 USDT (bubble count: 1)
Cycle 3: 100 × 2.0 = 200 USDT (bubble count: 2)
Cycle 4: 100 × 2.5 = 250 USDT (bubble count: 3)

Total: 700 USDT from single user across 4 cycles
Binary Commission Multiplier: Increased by cumulative bubble count
```

## Technical Implementation

### TypeScript Library (`lib/reEntrySystem.ts`)
- 230+ lines
- Core data structures with bubble count tracking
- Calculation functions
- Formatting utilities with bubble count display
- Statistics aggregation

### Smart Contract (`contracts/ReEntryStructure.sol`)
- 280+ lines
- On-chain wallet management
- Cycle tracking with bubble count
- Reentrancy guards
- Event logging

### Frontend Component (`components/ReEntryManagement.tsx`)
- 250+ lines
- Real-time wallet display with bubble count
- Re-entry confirmation modal
- Cycle history view with bubble counts
- Eligibility checker

## Status

✅ **Production Ready**
- All re-entry logic implemented (no separate binary trees)
- Smart contracts ready with bubble count mechanism
- Frontend component ready
- Integration with Dashboard complete
- Binary bubble count increases per cycle for exponential growth
