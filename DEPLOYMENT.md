# 🚀 PBACK DeFi Platform - Production Deployment Guide

## Quick Start: Deploy to Production

Your PBACK application is production-ready! Follow these steps to deploy:

### Step 1: Click "Publish" Button
1. In Replit, click the **"Publish"** button (top right)
2. Create a public URL or connect your custom domain
3. Your app will be deployed to production

### Step 2: Configure Environment Variables (Production)

Add these environment variables in the **Secrets** tab:

```
# Blockchain Configuration
NEXT_PUBLIC_POLYGON_RPC=https://polygon-rpc.com
NEXT_PUBLIC_POLYGON_CHAIN_ID=137
NEXT_PUBLIC_USDT_ADDRESS=0xc2132D05D31c914a87C6611C10748AEb04B58e8F
NEXT_PUBLIC_CONTRACT_ADDRESS=0x...your_contract_address

# Admin Wallets
NEXT_PUBLIC_ROOT_WALLET=0x...root_sponsoring_wallet
NEXT_PUBLIC_CREATOR_WALLET=0x...creator_fallback_wallet

# Optional: Analytics
NEXT_PUBLIC_ANALYTICS_ID=your_analytics_id
```

### Step 3: Deploy Smart Contracts (Manual)

The contracts are production-ready. Deploy to Polygon mainnet:

```bash
# Deploy using Hardhat (in your contracts folder)
npx hardhat run scripts/deploy.js --network polygon
```

**Recommended Contract: PBACKOptimized.sol**
- Event-based comprehensive reporting
- IMMEDIATE commission transfers
- All 4 commission types (20+20+50+10)
- Gas-optimized for Polygon
- Production-ready

### Step 4: Verify Deployment

Once live, test:
1. **Wallet Connection** - MetaMask connects to Polygon network
2. **Registration** - Users can register with referrer
3. **Commissions** - Real-time breakdown displays correctly
4. **Dashboard** - My Account stats show binary tree data
5. **User Account Stats** - Left/right team stats calculate properly

---

## Production Checklist

✅ **Code Quality**
- TypeScript type safety enabled
- All ethers v6 imports corrected
- Zero compilation errors
- Dev server runs cleanly

✅ **Features Complete**
- 20% Direct Referral Commission
- 20% Binary Commission (1:1 lifetime matching)
- 50% 5-Level Matrix Commission
- 10% Top Referral with Creator Fallback
- Root Wallet receives 100% from root-placed users
- User Account Stats with binary tree analysis
- DFS placement with right-leg-first option
- Dual-leg referral links
- Infinity re-entry system

✅ **Security**
- No hardcoded private keys
- Secrets management ready
- SafeERC20 transfers in contracts
- Reentrancy guards active
- Admin-only functions protected

✅ **Performance**
- Next.js 14 with optimized builds
- Ethers.js v6 for minimal bundle
- Real-time calculations
- Responsive design works on all devices

---

## Architecture

### Frontend
- **Framework**: Next.js 14 (React 18)
- **Web3**: Ethers.js v6 with MetaMask
- **Network**: Polygon (137)
- **UI**: Custom CSS with purple gradient theme

### Smart Contracts
- **PBACKOptimized.sol** - Main contract (recommended)
  - Direct Referral Commission (20%)
  - Binary Tree Matching (20%)
  - 5-Level Matrix (50%)
  - Top Referral Reward (10%)
  - Event-based reporting

### Key Components
- `UserAccountStats.tsx` - Binary tree analysis dashboard
- `Dashboard.tsx` - Main command center (7 tabs)
- `PaymentForm.tsx` - Commission processing
- `BinaryPlacement.tsx` - DFS placement UI

### Commission Logic
- `commissionDistribution.ts` - Root + Creator wallet routing
- `binaryPlacement.ts` - DFS algorithm (454 lines)
- `matrixPlacement.ts` - BFS algorithm
- `userAccountStats.ts` - Binary stats calculation

---

## Environment Variables Reference

### Required
| Variable | Value | Example |
|----------|-------|---------|
| NEXT_PUBLIC_POLYGON_RPC | Polygon RPC | https://polygon-rpc.com |
| NEXT_PUBLIC_POLYGON_CHAIN_ID | Chain ID | 137 |
| NEXT_PUBLIC_USDT_ADDRESS | USDT Token | 0xc2132D05D31c914a87C6611C10748AEb04B58e8F |
| NEXT_PUBLIC_CONTRACT_ADDRESS | PBACK Contract | 0x... |
| NEXT_PUBLIC_ROOT_WALLET | Root sponsoring wallet | 0x... |
| NEXT_PUBLIC_CREATOR_WALLET | Creator/fallback wallet | 0x... |

### Optional
| Variable | Purpose |
|----------|---------|
| NEXT_PUBLIC_ANALYTICS_ID | Google Analytics tracking |
| NEXT_PUBLIC_NETWORK_NAME | Display network name |

---

## Troubleshooting

### MetaMask Connection Issues
- Ensure Polygon network is added to MetaMask
- Check RPC endpoint is responsive
- Verify contract addresses are correct

### Commission Calculation Errors
- Verify USDT decimals (6 on Polygon)
- Confirm minimum transaction (10 USDT)
- Check referrer address validity

### Binary Tree Not Showing
- Ensure user is registered in contract
- Verify left/right children are placed
- Check binary tree traversal logic

### Creator Wallet Not Receiving Fallback
- Confirm creator wallet address is set
- Verify no referrer is configured
- Check binary match status (unmatched = fallback)

---

## Support & Resources

- **Polygon Docs**: https://polygon.technology/developers/
- **Ethers.js Docs**: https://docs.ethers.org/v6/
- **Next.js Docs**: https://nextjs.org/docs
- **MetaMask Docs**: https://docs.metamask.io/

---

## Post-Deployment

1. **Monitor Transactions**
   - Watch for commission distributions
   - Verify root wallet income flows
   - Check creator wallet fallback activation

2. **Update Admin Settings**
   - Set top referrer thresholds
   - Configure matching ratios (1:1, 2:2, 3:3)
   - Manage daily matching caps

3. **Marketing**
   - Share dual-leg referral links
   - Promote user account stats feature
   - Highlight binary tree visualization

---

## Production Ready ✅

Your PBACK platform is fully prepared for Polygon mainnet deployment with:
- Complete commission system (20-20-50-10)
- Root wallet + Creator wallet fallbacks
- User account stats with binary analysis
- Professional UI with gradient theme
- Secure Web3 integration
- Production-optimized smart contracts

**Deploy now and start earning commissions!**
