# PBACK Registration System

## Overview

The registration system handles user onboarding on the PBACK platform with optional referrer setup for commission earning.

## How It Works

### 1. Connect Wallet
User connects MetaMask wallet to the application.

### 2. Registration Flow
If user is not already registered:
- Displays registration form
- User enters optional referrer address
- User confirms registration

### 3. Smart Contract Integration
- Registration is recorded on Polygon blockchain
- User becomes eligible for commission earnings
- Referrer relationship is established

## User Registration Steps

1. **Connect Wallet**
   - Click "Connect Wallet" button
   - Approve connection in MetaMask
   - Wallet address displays in header

2. **Register Account**
   - Enter referrer address (optional)
   - Click "Register"
   - MetaMask prompts for transaction approval
   - Wait for transaction confirmation

3. **Access Dashboard**
   - After registration, dashboard unlocks
   - User can make payments
   - Commission tracking begins

## Registration Form Fields

### Your Wallet
- Display-only field showing connected wallet address
- Format: 0x1234...5678

### Referrer Address (Optional)
- Ethereum address of the referrer
- Can be left blank for no referrer
- Must be a valid Ethereum address
- Cannot be same as user's address

## Smart Contract Functions

### registerUser(address _referrer)
```solidity
// Register with referrer
registerUser("0xReferrerAddress")

// Register without referrer
registerUser("0x0000000000000000000000000000000000000000")
```

### Registration Requirements
- User must have MetaMask installed
- Must be on Polygon network (or will be prompted to switch)
- Referrer address must be valid Ethereum format (or blank)
- Sufficient MATIC for gas fees

## Frontend Integration

### Registration Component
Located at: `components/Registration.tsx`

Props:
- `walletAddress: string` - Connected user's address
- `onRegistrationComplete: () => void` - Callback after successful registration

### Web3 Integration
Located at: `lib/web3.ts`

Key functions:
- `registerUserOnChain(referrer)` - Submit registration to contract
- `isUserRegistered(address)` - Check registration status
- `switchToPolygon()` - Switch network if needed
- `formatAddress(address)` - Format address for display

## Registration Flow Diagram

```
Landing Page
    ↓
Connect Wallet → Check if registered?
    ↓                    ↓
  YES → Dashboard    NO → Registration Form
                         ↓
                    Enter Referrer (optional)
                         ↓
                    Submit to Smart Contract
                         ↓
                    MetaMask Approval
                         ↓
                    Transaction Confirmed
                         ↓
                    Dashboard Unlocked
```

## Error Handling

### Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| "MetaMask not installed" | User doesn't have MetaMask | Install MetaMask extension |
| "Invalid referrer address" | Referrer field has invalid format | Enter valid address or leave blank |
| "Cannot set yourself as referrer" | User entered their own address | Use a different address |
| "Failed to switch network" | Cannot switch to Polygon | Add Polygon network manually in MetaMask |
| "User already registered" | Address already has account | Use different wallet or login |

## User Data Storage

On successful registration:
- User address stored in smart contract
- Referrer relationship recorded
- User status set to active
- Matrix/binary positions initialized to empty

## Next Steps After Registration

1. **Set Binary Positions**
   - Mark left and right positions in network
   - Required for binary commission earning

2. **Update Top Referral Status**
   - Admin marks top referrers
   - Unlock 10% bonus on transactions

3. **Start Making Payments**
   - Minimum 10 USDT per transaction
   - Earn commissions based on structure

## Testing

### Local Testing
```bash
# Deploy to local network
npm test

# Check registration flow
npx hardhat run scripts/test-registration.js
```

### Testnet (Mumbai)
```bash
# Deploy to Mumbai testnet
npm run deploy:mumbai

# Test registration via frontend
# 1. Connect wallet (use Mumbai testnet)
# 2. Get test USDT from faucet
# 3. Complete registration
# 4. Check status on Mumbai Polygonscan
```

## Security Considerations

✅ Only valid Ethereum addresses accepted
✅ User cannot reference themselves
✅ Referrer must be pre-registered
✅ Transaction signed by user's wallet
✅ Smart contract validates all inputs
✅ Gas fees paid by user

## Support

For issues during registration:
1. Ensure MetaMask is installed
2. Check network is Polygon (137)
3. Verify referrer address format
4. Check gas balance (MATIC)
5. Try refreshing page and reconnecting

---

**Ready to register? Connect your wallet and join PBACK! 🚀**
