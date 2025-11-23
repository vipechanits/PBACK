# PBACK - Polygon DeFi Commission Platform

## Overview
PBACK is a Web3 DeFi application built on Polygon Network that implements a sophisticated multi-tier commission structure for peer-to-peer blockchain payments and distributions.

**Minimum Transaction**: 10 USDT

## Commission Structure

### 1. **Direct Referral (20%)**
- Earned on all transactions from direct referrals
- Simple linear structure
- **Paid immediately upon transaction**

### 2. **Binary Commission (20%)**
- Team-wide matching with one-time lifetime eligibility (sponsor 1L + 1R once)
- Formula: (Total Volume × 20%) ÷ Matched Pairs = Per Pair Amount
- Equal distribution: User (50%) + Sponsor (50%) per pair
- Example: 100 USDT, 5 pairs matched = 4 USDT per pair
- DFS left-first automatic placement for optimal tree building
- **Re-Entry: Binary bubble count increases (no new tree)**

### 3. **5-Level Matrix (50%)**
- Distributed evenly across 5 levels: 10% per level
- **Level 1**: 10% from first level upline
- **Level 2**: 10% from second level upline
- **Level 3**: 10% from third level upline
- **Level 4**: 10% from fourth level upline
- **Level 5**: 10% from fifth level upline
- Global unlimited matrix with BFS (breadth-first) placement
- 3-child structure (left, middle, right) per user
- First-available-spot filling with automatic level advancement
- 63-spot tracking across 5 levels
- **Re-Entry: New matrix position assigned per cycle**

### 4. **Top Referral Reward (10%)**
- Bonus for top performers
- Requires qualifying as top referrer
- Additional 10% earned on eligible transactions
- **If no eligible referrer: Amount goes to creator wallet (fallback)**

**Total Distributed**: 100% per transaction

**Note**: All earnings route to re-entry wallet for infinity cycling

## Project Structure

```
.
├── app/                          # Next.js App Router
│   ├── layout.tsx               # Root layout with metadata
│   ├── page.tsx                 # Main page with registration flow
│   └── globals.css              # Global styles
├── components/                   # React components
│   ├── Navigation.tsx           # Header with wallet connect
│   ├── Registration.tsx         # Registration form with referrer
│   ├── HeroSection.tsx          # Landing page hero
│   ├── FeaturesSection.tsx      # Feature cards
│   ├── Dashboard.tsx            # Main dashboard with all tabs
│   ├── UserAccountStats.tsx     # User account stats & reporting (NEW)
│   ├── BinaryManagement.tsx     # Binary structure UI
│   ├── BinaryPlacement.tsx      # Binary DFS placement UI
│   ├── MatrixView.tsx           # Matrix structure UI
│   ├── ReEntryManagement.tsx    # Re-entry cycles UI
│   ├── PaymentForm.tsx          # Payment processing form
│   ├── TransactionHistory.tsx   # Tx history table
│   └── Footer.tsx               # Footer
├── lib/
│   ├── web3.ts                  # Web3 integration & wallet functions
│   ├── commissionCalculator.ts  # Commission calculation logic
│   ├── commissionDistribution.ts # Root & creator wallet fallback (NEW)
│   ├── binaryCalculator.ts      # Binary matching calculation
│   ├── binaryDistribution.ts    # Binary 100% equal distribution
│   ├── binaryPlacement.ts       # DFS placement algorithm (453 lines)
│   ├── matrixPlacement.ts       # BFS placement algorithm
│   ├── matrixCommission.ts      # 5-level commission distribution
│   ├── matrixRegistry.ts        # Global matrix registry
│   ├── reEntrySystem.ts         # Re-entry wallet & cycle management
│   ├── topReferralLogic.ts      # Top referral & creator fallback
│   ├── rootWalletIncome.ts      # Root wallet income tracking
│   ├── adminSettings.ts         # Admin configuration & settings
│   ├── userAccountStats.ts      # User account stats & reporting (NEW)
│   └── referralLinks.ts         # Dual-leg referral URL generation
├── contracts/
│   ├── PBACKCommissions.sol      # Main commission distribution
│   ├── BinaryStructure.sol       # Binary tree with lifetime eligibility
│   ├── MatrixStructure.sol       # 5-level matrix placement
│   ├── ReEntryStructure.sol      # Re-entry wallet & cycle management
│   └── PBACKOptimized.sol        # Optimized event-based contract (NEW)
├── package.json                 # Dependencies
├── tsconfig.json               # TypeScript config with path aliases
└── next.config.js              # Next.js configuration
```

## Technology Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Blockchain**: Solidity, Ethers.js, Web3.js
- **Network**: Polygon (MATIC)
- **Token**: USDT (Polygon version with 6 decimals)
- **UI**: Custom CSS with gradient theme
- **State Management**: React Hooks (useState)

## Features

### User Flow
1. **Landing** - View features
2. **Connect Wallet** - MetaMask connection with Polygon auto-switch
3. **Registration** - Optional referrer input for commission earning
4. **Dashboard** - Full commission management

### Dashboard Tabs

1. **My Account** (NEW)
   - Direct sponsoring income & counts
   - Direct referral breakdown
   - Binary tree left/right team statistics
   - Team member counts and volumes
   - Spill from upline tracking
   - Binary match status & eligibility
   - Left vs right team comparison with recommendations
   - Downline children count
   - Comprehensive team strength analysis

2. **Statistics** 
   - Total commissions earned
   - Direct referral income (20%)
   - Binary commission (20%, lifetime 1:1 matching)
   - Matrix income (50%, 5-level)
   - Top referral earnings (10%)
   - Transaction count

3. **Direct Payment**
   - Single payment to one recipient
   - Auto-calculates commissions
   - Shows real-time breakdown
   - Minimum 10 USDT enforced

4. **Auto Distribution**
   - Similar to direct payment
   - Real-time commission preview
   - Minimum 10 USDT enforced

5. **Binary Structure**
   - Check lifetime eligibility status (1L+1R one-time achievement)
   - Add volume to left/right positions
   - Team-wide matching with direct distribution
   - Admin-configurable matching ratios (1:1, 2:2, 3:3, etc.)

6. **DFS Binary Placement**
   - Automatic left-first placement algorithm
   - Find next available position
   - DFS tree traversal visualization
   - Balanced tree building

7. **Matrix Placement**
   - Global unlimited matrix structure
   - BFS breadth-first placement (first available spot)
   - 3-child structure per user (left, middle, right)
   - 5-level matrix view with commission breakdown
   - 63-spot tracking and registry

8. **Re-Entry Cycles**
   - 100% commission deduction to separate wallet
   - Automatic infinity cycling (Cycle 1, 2, 3, ...)
   - Same sponsor maintained across all cycles
   - Binary bubble count increases per cycle (no new tree)
   - New matrix position per cycle (BFS placement)
   - Track cycle history and lifetime earnings

### Key Calculations

- All amounts in USDT (6 decimals on Polygon)
- Real-time breakdown with 5 levels for matrix
- Validation for minimum 10 USDT
- Binary match detection (only earned if both left + right set)
- Matrix upline commission calculation (all 5 levels)

## Smart Contracts

### PBACKOptimized.sol (RECOMMENDED - NEW)
- Event-based comprehensive reporting
- IMMEDIATE commission transfers
- NEW & RE-ENTRY activation support
- All 4 commission types (20% + 20% + 50% + 10%)
- Top referral with creator fallback
- Gas-optimized for Polygon
- **PRODUCTION READY**

### PBACKCommissions.sol (Original)
- User registration with optional referrer
- Commission distribution (all 4 types)
- Direct referral tracking
- Matrix income management
- Top referral admin controls

### BinaryStructure.sol
- One-time eligibility (1L + 1R achievement = LIFETIME matching)
- Team-wide matching with recursive counting
- 20% commission, 100% distributed among pairs
- Admin-configurable ratios (1:1, 2:2, 3:3)
- DFS automatic left-first placement

### MatrixStructure.sol
- BFS breadth-first placement algorithm
- 3-child structure per user
- 5-level commission distribution (10% each)
- Global registry tracking
- Upline commission distribution

### ReEntryStructure.sol
- 100% commission deduction to re-entry wallet
- Cycle management and tracking
- Binary bubble count increases per cycle
- New matrix position per cycle
- Same sponsor maintained

## Running the App

### Development
```bash
npm install
npm run dev
```
App runs on `http://0.0.0.0:5000` with all hosts allowed for Replit compatibility.

### Production Deployment
```bash
npm run build
npm start
```

Deploy to production using **Replit Publish** button. See [DEPLOYMENT.md](./DEPLOYMENT.md) for complete setup guide.

## Environment

- **Chain**: Polygon (137)
- **USDT Address**: Configure via contract setter
- **Minimum**: 10 USDT
- **Decimals**: 6 (Polygon USDT standard)

## Re-Entry System (COMPLETE)

**100% Commission Deduction:**
- All earned commissions route to re-entry wallet
- No direct payout to user
- Minimum 10 USDT to trigger re-entry cycle

**Cycle Progression:**
- Cycle 1: User joins with sponsor, placed in binary tree + matrix
- Re-Entry: Binary bubble count increases (no new tree), new matrix position assigned
- Same Sponsor: Maintained across all cycles
- Infinite Cycles: No maximum limit

**Binary Bubble Count:**
- Starts at 0 in Cycle 1
- Increases by 1 per re-entry
- Used as multiplier for binary commission calculations
- Enables exponential growth without separate binary trees

## Top Referral System (COMPLETE)

**Eligibility:**
- Must be marked as top referrer by admin
- Receives 10% of transaction amounts from their referrals

**Creator Fallback:**
- If no top referrer is eligible, 10% goes to creator wallet
- Ensures no commission is lost
- Prevents dead capital scenarios

## User Account Stats System (NEW - COMPLETE)

**Features:**
- Direct sponsoring income tracking (20% from direct referrals)
- Direct referral counts and active status
- Complete binary tree structure visualization
- Left team vs right team statistics
- Member counts and volume per team
- Spill income tracking from upline
- Downline children count
- Binary match eligibility status
- Team strength comparison with recommendations
- Comprehensive user report generation

**Calculated Metrics:**
- Total binary volume (all team members)
- Total team members (left + right + self)
- Binary match status (matched/partial/unmatched)
- Team imbalance analysis
- Spill income from upline contributors
- Actionable recommendations for team building

## Wallet Integration

- MetaMask support for Polygon network
- Wallet connection state management
- Address display in truncated format
- Dashboard unlocks after connection

## Future Enhancements

- [ ] Real blockchain integration on Polygon mainnet
- [ ] Real-time balance updates from contract
- [ ] Transaction history persistence to backend
- [ ] Referral link generation system
- [ ] Mobile app version
- [ ] Multi-language support
- [ ] Withdrawal/cashout system
- [ ] Tax reporting export
- [ ] Admin dashboard for network management
- [ ] Withdrawal limits and KYC

## Security Features

- ✅ Reentrancy guards
- ✅ Pausable emergency brake
- ✅ SafeERC20 transfers
- ✅ Input validation
- ✅ Admin-only functions with Ownable
- ✅ Minimum transaction amount enforcement
- ✅ Emergency withdrawal function

## Recent Updates

**Current Session:**
- ✅ Root wallet & creator wallet fallback system (always active, complete)
- ✅ DFS right-leg-first feature for mirrored tree structure  
- ✅ Dual-leg referral link system for strategic placement
- ✅ No-sponsor alternating left/right placement under root wallet
- ✅ Ethers v6 compatibility fixed (import errors resolved)
- ✅ User account stats dashboard with complete binary reporting (NEW)
- ✅ Direct sponsoring income & referral count tracking (NEW)
- ✅ Left/right team statistics with spill analysis (NEW)

## Notes

- All calculations shown in real-time as user enters data
- Commission breakdown displays immediately
- Forms have input validation
- Responsive design works on all devices
- Purple gradient theme for professional look
- Binary placement achieves 1:1 matches quickly (DFS advantage)
- Matrix placement provides fair first-come-first-served spots (BFS advantage)
- Re-entry system enables infinite cycling with exponential growth via bubble count
- User dashboard shows complete team structure, income streams, and binary matching status
- Root wallet receives 100% from root-placed users (always active)
- Creator wallet catches all unelligible amounts (always active fallback)
