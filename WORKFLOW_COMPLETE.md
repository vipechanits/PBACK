# PBACK Complete Workflow Documentation

## System Architecture Overview

```
User Flow → Wallet Connect → Dashboard → Commission Processing → Immediate Transfer
     ↓           ↓                ↓                  ↓                    ↓
Register    Polygon          7 Tabs          PBACKOptimized.sol    User Wallets
               USDT         Management        Event Logging        (20%+20%+50%+10%)
```

## 1. USER REGISTRATION WORKFLOW

### Step 1.1: New User Joins
```
User → Landing Page → "Connect Wallet" (MetaMask)
                    ↓
                Polygon Network Auto-Switch
                    ↓
                User Connected (Display Address)
                    ↓
                Registration Form
                    ├─ Enter Optional Referrer Address
                    └─ Click "Register"
                    ↓
                Smart Contract: activateNewUser()
                    ├─ sponsor = referrer address
                    ├─ isActive = true
                    ├─ binaryBubbleCount = 0
                    ├─ reEntryCount = 0
                    └─ emit UserActivated event
                    ↓
            Dashboard Unlocked - User Ready
```

### Data Stored After Registration:
- User address
- Sponsor address (referrer)
- Join timestamp
- Status: ACTIVE
- Binary bubble count: 0

---

## 2. COMMISSION PROCESSING WORKFLOW

### Step 2.1: User Makes Payment
```
User 1 Sends USDT to User 2 (via Dashboard)
            ↓
    Smart Contract: processCommission()
            ├─ Pull USDT from User 1
            ├─ Calculate all commissions
            └─ IMMEDIATE TRANSFERS (all in same tx)
                    ↓
    ┌───────────────┼───────────────┬───────────────┐
    ↓               ↓               ↓               ↓
 Direct(20%)    Binary(20%)    Matrix(50%)    Top Reward(10%)
    ↓               ↓               ↓               ↓
Sponsor         User 1          5-Level       TopReferrer
 +20 USDT        +20 USDT       Upline        or Creator
           [IMMEDIATE]         +10 each USDT   +10 USDT
```

### Step 2.2: Commission Breakdown Example (100 USDT Transaction)
```
Transaction Amount: 100 USDT
├─ Direct Referral (20%): 20 USDT → Sponsor [IMMEDIATE ✓]
├─ Binary (20%): 20 USDT → User [IMMEDIATE ✓]
├─ Matrix 5-Level (50%):
│  ├─ Level 1: 10 USDT → Upline Level 1 [IMMEDIATE ✓]
│  ├─ Level 2: 10 USDT → Upline Level 2 [IMMEDIATE ✓]
│  ├─ Level 3: 10 USDT → Upline Level 3 [IMMEDIATE ✓]
│  ├─ Level 4: 10 USDT → Upline Level 4 [IMMEDIATE ✓]
│  └─ Level 5: 10 USDT → Upline Level 5 [IMMEDIATE ✓]
├─ Top Referral (10%): 10 USDT → TopReferrer or Creator [IMMEDIATE ✓]
└─ Total Distributed: 100 USDT (100%)
```

### Step 2.3: Real-Time Events Logged
```
Events emitted for reporting:
1. TransactionProcessed(user, 100, 20, 20, 50, 10, 100, ts)
2. CommissionTransferred(sponsor, 20, "DIRECT_REFERRAL", ts)
3. CommissionTransferred(user, 20, "BINARY", ts)
4. MatrixCommissionDistributed([5 upline], [10,10,10,10,10], 50, ts)
5. TopReferralAwarded(topRef, 10, true, ts)
```

---

## 3. BINARY COMMISSION WORKFLOW

### Binary Bubble Count Mechanic
```
Cycle 1:
├─ User placed in Binary Position (DFS)
├─ Bubble Count: 0
├─ Binary Commission: 20% of transaction
└─ Matching: min(left_team, right_team) pairs

Re-Entry Cycle 2:
├─ SAME Binary Position (No new tree)
├─ Bubble Count: 1 (increased)
├─ Binary Commission: 20% × bubble multiplier
└─ Matching: Uses count for calculation

Re-Entry Cycle 3:
├─ SAME Binary Position
├─ Bubble Count: 2
├─ Binary Commission: 20% × increased multiplier
└─ Exponential growth per cycle
```

**Exponential Growth Example:**
```
Cycle 1: 100 USDT transaction → 20 USDT commission (bubble: 0)
Cycle 2: 100 USDT transaction → 30 USDT commission (bubble: 1)
Cycle 3: 100 USDT transaction → 40 USDT commission (bubble: 2)
Cycle 4: 100 USDT transaction → 50 USDT commission (bubble: 3)
```

---

## 4. MATRIX PLACEMENT WORKFLOW

### BFS Placement Algorithm
```
Global Matrix Structure (Unlimited):
                    Root
                  /  |  \
              L    M    R    ← Level 2 (3 spots)
            / | \  / | \ / | \ 
           *  *  * *  *  * *  * *  ← Level 3 (9 spots, partially filled)
           
First Available Spot Placement:
1. Check level 2, position 1 (left) → EMPTY → PLACE
2. Next user: check position 2 (middle) → EMPTY → PLACE
3. Next user: check position 3 (right) → EMPTY → PLACE
4. Next user: all positions filled → check level 3
5. Continue level by level (BFS)
```

### Matrix Commission Flow
```
User makes 100 USDT transaction
        ↓
Matrix Commission (50%): 50 USDT
        ↓
Distributed across 5 levels:
├─ Level 1 Upline: 10 USDT (10%)
├─ Level 2 Upline: 10 USDT (10%)
├─ Level 3 Upline: 10 USDT (10%)
├─ Level 4 Upline: 10 USDT (10%)
└─ Level 5 Upline: 10 USDT (10%)
        ↓
All IMMEDIATE transfers [✓]
```

---

## 5. RE-ENTRY CYCLING WORKFLOW

### Complete Re-Entry Flow
```
Cycle 1: User Joins
├─ activateNewUser(user, sponsor)
├─ Binary bubble count: 0
├─ Placed in binary position (DFS)
├─ Placed in matrix position (BFS)
├─ All commissions earned (100 USDT)
└─ All commissions → Re-entry wallet

Commission Accumulation:
├─ Week 1: 100 USDT in re-entry wallet
├─ Week 2: 150 USDT in re-entry wallet
├─ Week 3: 200 USDT in re-entry wallet
└─ Minimum 10 USDT to trigger re-entry

Cycle 2: User Re-Enters
├─ activateReEntry(user, 200)
├─ Binary bubble count: 1 (increased)
├─ Binary commission now multiplied
├─ NEW matrix position assigned
├─ Same sponsor maintained
├─ All new commissions earned (150 USDT)
└─ All new commissions → Cycle 2 re-entry wallet

Cycle 3: Same Process Repeats
├─ activateReEntry(user, 150)
├─ Binary bubble count: 2
├─ Binary commission multiplied again
├─ NEW matrix position
├─ Same sponsor maintained
└─ INFINITE CYCLES continue...
```

---

## 6. TOP REFERRAL WORKFLOW

### Top Referrer Eligibility
```
Admin Mark User as Top Referrer:
├─ setTopReferrer(user_address)
├─ isTopReferrer[user] = true
└─ emit TopReferrerUpdated event

When Transaction Processed:
├─ Check: isTopReferrer[referrer]?
│   ├─ YES → 10% goes to TOP REFERRER [IMMEDIATE ✓]
│   └─ NO → 10% goes to CREATOR WALLET [IMMEDIATE ✓]
└─ FALLBACK ensures no commission lost
```

### Creator Fallback Mechanism
```
Scenario: No top referrer eligible
├─ Transaction: 100 USDT
├─ Top reward calculation: 10 USDT
├─ isTopReferrer[referrer]? NO
├─ Fallback triggered:
│   └─ 10 USDT → Creator wallet [IMMEDIATE ✓]
└─ Result: 100% commission always distributed
```

---

## 7. DASHBOARD WORKFLOW

### Tab Navigation
```
Connected Wallet
        ↓
    Dashboard
        ├─ 📊 Statistics Tab
        │  ├─ Total earned
        │  ├─ Direct income
        │  ├─ Binary income
        │  ├─ Matrix income (5 levels)
        │  └─ Top referral income
        │
        ├─ 💳 Direct Payment
        │  ├─ Enter recipient
        │  ├─ Enter amount (min 10)
        │  ├─ See commission breakdown
        │  └─ Click "Process Payment"
        │
        ├─ 🔄 Auto Distribution
        │  ├─ Same as direct payment
        │  └─ Auto-calculates commissions
        │
        ├─ 🎯 Binary Structure
        │  ├─ View left/right volumes
        │  ├─ Check eligibility (1L+1R)
        │  ├─ View matching pairs
        │  └─ Add volume
        │
        ├─ 🌳 DFS Placement
        │  ├─ Find next position
        │  ├─ View placement steps
        │  └─ Visualize tree
        │
        ├─ 🌍 Matrix Placement
        │  ├─ View 63-spot tracker
        │  ├─ Check position
        │  ├─ Show downline
        │  └─ View level distribution
        │
        └─ ♻️ Re-Entry Cycles
           ├─ Check re-entry wallet
           ├─ View cycle number
           ├─ Check eligibility
           ├─ View bubble count
           └─ Process re-entry
```

---

## 8. COMPLETE TRANSACTION FLOW DIAGRAM

```
┌─────────────────────────────────────────────────────────────────┐
│ USER MAKES TRANSACTION (100 USDT)                               │
└──────────────────────────┬──────────────────────────────────────┘
                           ↓
              ┌────────────────────────┐
              │ SMART CONTRACT PROCESS │
              └────────────┬───────────┘
                           ↓
        ┌──────────────────────────────────────┐
        │ Calculate 4 Commission Types:         │
        ├──────────────────────────────────────┤
        │ Direct (20%): 20 USDT                │
        │ Binary (20%): 20 USDT                │
        │ Matrix (50%): 50 USDT (÷5 levels)   │
        │ TopRef (10%): 10 USDT                │
        └──────────────────┬───────────────────┘
                           ↓
        ┌──────────────────────────────────────┐
        │ IMMEDIATE TRANSFERS (Same Block):    │
        ├──────────────────────────────────────┤
        │ ✓ Direct → Sponsor: +20 USDT        │
        │ ✓ Binary → User: +20 USDT           │
        │ ✓ Matrix L1 → Upline 1: +10 USDT   │
        │ ✓ Matrix L2 → Upline 2: +10 USDT   │
        │ ✓ Matrix L3 → Upline 3: +10 USDT   │
        │ ✓ Matrix L4 → Upline 4: +10 USDT   │
        │ ✓ Matrix L5 → Upline 5: +10 USDT   │
        │ ✓ TopRef → TopReferrer/Creator: +10 │
        └──────────────────┬───────────────────┘
                           ↓
        ┌──────────────────────────────────────┐
        │ EVENTS LOGGED (All 8 Events):        │
        ├──────────────────────────────────────┤
        │ 1. TransactionProcessed              │
        │ 2-8. CommissionTransferred (×7)      │
        │ 9. MatrixCommissionDistributed       │
        │ 10. TopReferralAwarded               │
        └──────────────────┬───────────────────┘
                           ↓
        ┌──────────────────────────────────────┐
        │ TRANSACTION COMPLETE:                │
        ├──────────────────────────────────────┤
        │ ✓ 100% Commission Distributed       │
        │ ✓ All Transfers Immediate           │
        │ ✓ All Events Logged                 │
        │ ✓ Balance Updates Reflect           │
        └──────────────────────────────────────┘
```

---

## 9. STATE TRANSITIONS

```
User Lifecycle:
┌─────────┐    Register    ┌────────┐   Re-Entry   ┌────────┐
│ NEW     │ ─────────────> │ACTIVE  │ ──────────>  │CYCLE2  │
│ USER    │    NEW         │CYCLE1  │    RE-ENTRY  │ ACTIVE │
└─────────┘  ACTIVATION    └────────┘   ACTIVATION └────────┘
                                             ↓
                                          CYCLE 3...N

Commission Distribution Per Transaction:
┌──────────────────────────────────────────────────────────────┐
│ EVERY 100 USDT TRANSACTION = 100% COMMISSION DISTRIBUTED    │
│                                                              │
│ Direct (20%):   20 USDT ────────> Sponsor                   │
│ Binary (20%):   20 USDT ────────> User                      │
│ Matrix (50%):   50 USDT ────────> 5-Level Upline            │
│ TopRef (10%):   10 USDT ────────> TopReferrer or Creator    │
│                                                              │
│ Result: 0 USDT lost, 100% distributed immediately          │
└──────────────────────────────────────────────────────────────┘
```
