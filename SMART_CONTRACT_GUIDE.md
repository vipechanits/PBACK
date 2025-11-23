# PBACK Smart Contract Implementation Guide

## Quick Start

### 1. Setup Development Environment

```bash
# Install dependencies
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox dotenv

# Initialize Hardhat
npx hardhat
```

### 2. Configure Network

Create `.env` file from `.env.example`:
```
POLYGON_RPC_URL=https://polygon-rpc.com
PRIVATE_KEY=your_private_key
POLYGONSCAN_API_KEY=your_api_key
```

### 3. Deploy to Polygon

```bash
# Deploy to testnet (Mumbai)
npx hardhat run scripts/deploy.js --network mumbai

# Deploy to mainnet (Polygon)
npx hardhat run scripts/deploy.js --network polygon
```

## Contract Architecture

### PBACKCommissions.sol

**Main Features:**
- User registration with referrer hierarchy
- Binary position management
- Commission calculation and distribution
- Matrix level tracking
- Top referral management

### Commission Flow

```
Payment (100 USDT)
    ↓
┌───────────────────────────────────────┐
│  20% Direct Referral → Referrer       │
│  20% Binary Commission → User (if 1:1)│
│  50% 5-Level Matrix → Upline Tree     │
│  10% Top Referral → Top Referrer      │
└───────────────────────────────────────┘
    ↓
Total: 100 USDT Distributed
```

## Integration Steps

### Step 1: Deploy Contract

```javascript
const USDT = "0xc2132D05D31c914a87C6611C10748AEb04B58e8F";
const pback = await PBACKCommissions.deploy(USDT, adminWallet);
```

### Step 2: Register Users

```javascript
// Register with referrer
await pback.registerUser(referrerAddress);

// Or register without referrer
await pback.registerUser("0x0000000000000000000000000000000000000000");
```

### Step 3: Set Binary Positions

```javascript
// Set left position
await pback.setBinaryPosition(true);

// Set right position
await pback.setBinaryPosition(false);
```

### Step 4: Update Top Referrals

```javascript
await pback.updateTopReferrals([topReferrer1, topReferrer2, ...]);
```

### Step 5: Process Payments

```javascript
// User approves USDT
await usdt.approve(pbackAddress, 100 * 10**6);

// Process payment
await pback.processPayment(referrerAddress, 100 * 10**6); // 100 USDT
```

## Frontend Integration Example

```typescript
import { ethers } from "ethers";
import PBACKAbi from "./abi/PBACKCommissions.json";

const contractAddress = "0x...";
const provider = new ethers.providers.Web3Provider(window.ethereum);
const signer = provider.getSigner();

// Create contract instance
const pback = new ethers.Contract(contractAddress, PBACKAbi, signer);

// Register user
async function registerUser(referrer) {
  const tx = await pback.registerUser(referrer);
  return tx.wait();
}

// Process payment
async function makePayment(referrer, amount) {
  const amountWei = ethers.utils.parseUnits(amount, 6); // 6 decimals
  const tx = await pback.processPayment(referrer, amountWei);
  return tx.wait();
}

// Get commissions
async function getCommissions(userAddress) {
  return await pback.getCommissionsEarned(userAddress);
}

// Get matrix income
async function getMatrixIncome(userAddress) {
  return await pback.getMatrixIncome(userAddress);
}
```

## Testing

### Run Local Tests

```bash
# Start local Hardhat network
npx hardhat node

# In another terminal, run tests
npx hardhat test

# Test specific file
npx hardhat test test/pback.test.js
```

### Test Commission Calculation

```bash
npx hardhat run scripts/test-commission.js --network localhost
```

## Verification on Polygonscan

After deployment:

```bash
npx hardhat verify --network polygon <CONTRACT_ADDRESS> \
  <USDT_ADDRESS> \
  <ADMIN_WALLET>
```

## Security Considerations

### Implemented Safeguards
- ✅ Reentrancy protection (ReentrancyGuard)
- ✅ Emergency pause mechanism (Pausable)
- ✅ Access control (Ownable)
- ✅ Safe token transfers (SafeERC20)
- ✅ Input validation on all functions

### Best Practices
1. **Always test** on Mumbai testnet before mainnet
2. **Set reasonable limits** on top referrals
3. **Monitor gas usage** for matrix distributions
4. **Regular audits** recommended for production
5. **Emergency pause** ready if issues arise

## Gas Optimization

### Estimated Gas Costs

- **registerUser**: ~50,000 gas
- **setBinaryPosition**: ~30,000 gas
- **processPayment** (5 levels):
  - Direct + Binary: ~150,000 gas
  - With Matrix: ~200,000+ gas
  - With Top Referral: ~220,000+ gas

### Optimization Tips
- Use view functions for calculations
- Batch operations when possible
- Consider layer 2 scaling for high volume

## Troubleshooting

### Common Issues

**"User not registered"**
- Solution: Call `registerUser()` first

**"Below minimum transaction"**
- Solution: Ensure amount >= 10 USDT (10 * 10^6)

**"Referrer not registered"**
- Solution: Ensure referrer is already registered

**"Insufficient allowance"**
- Solution: Increase USDT approval for contract

### Debug Functions

```javascript
// Check user info
const info = await pback.getUserInfo(userAddress);
console.log(info);

// Check matrix income
const matrix = await pback.getMatrixIncome(userAddress);
console.log(matrix);

// Calculate expected commissions
const comms = await pback.calculateCommissions(amount, userAddress, referrer);
console.log(comms);

// Get contract stats
const stats = await pback.getStats();
console.log(stats);
```

## Production Checklist

- [ ] Deploy to mainnet
- [ ] Verify contract on Polygonscan
- [ ] Set admin wallet correctly
- [ ] Update top referrals
- [ ] Test all functions
- [ ] Monitor transactions
- [ ] Set up emergency contacts
- [ ] Document deployment
- [ ] Backup private keys safely
- [ ] Insurance/audit completed

## Support

For issues or questions:
1. Check the contract README
2. Review Solidity documentation
3. Test on Mumbai testnet first
4. Check transaction logs on Polygonscan
5. Review gas usage

---

**Ready to deploy? Let's build the future of P2P payments! 🚀**
