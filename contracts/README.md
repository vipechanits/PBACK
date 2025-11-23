# PBACK Smart Contracts

## PBACKCommissions.sol

Production-ready Solidity smart contract for the PBACK platform implementing the complete commission structure on Polygon Network.

### Features

- **Direct Referral Commission (20%)**
  - Paid immediately on transactions from direct referrals
  - Simple transfer to referrer address

- **Binary Commission (20%)**
  - Requires 1:1 matching (left position + right position filled)
  - Paid to the user with complete binary structure
  - Encourages balanced downline building

- **5-Level Matrix Commission (50%)**
  - Distributed evenly across 5 levels (10% per level)
  - Passive income structure
  - Tracks income by level separately
  - Each level receives commission from their direct downline

- **Top Referral Reward (10%)**
  - Admin-controlled tier system
  - Additional 10% bonus for qualifying referrers
  - Requires being added to top referrals list

### Deployment

#### Network
- **Polygon (Chain ID: 137)**
- **USDT Address**: `0xc2132D05D31c914a87C6611C10748AEb04B58e8F` (standard Polygon USDT)

#### Constructor Parameters
```solidity
constructor(address _usdt, address _admin)
```
- `_usdt`: Polygon USDT token address
- `_admin`: Admin wallet address for fee management

#### Example Deployment
```bash
npx hardhat run scripts/deploy.js --network polygon
```

### Key Functions

#### User Management
```solidity
// Register new user with optional referrer
registerUser(address _referrer)

// Set binary position (left or right)
setBinaryPosition(bool _isLeft)

// Check if user has 1:1 binary match
hasBinaryMatch(address _user) returns bool

// Update top referrals list
updateTopReferrals(address[] calldata _topReferrers)

// Remove user from top referrals
removeTopReferral(address _user)
```

#### Payment Processing
```solidity
// Process payment and distribute all commissions
processPayment(address _referrer, uint256 _amountUSDT)
```

#### View/Query Functions
```solidity
// Get user information
getUserInfo(address _user) returns (...)

// Get matrix income breakdown by level
getMatrixIncome(address _user) returns (MatrixIncome)

// Get total commissions earned
getCommissionsEarned(address _user) returns uint256

// Calculate expected commissions
calculateCommissions(uint256 _amount, address _user, address _referrer) returns (...)

// Get contract statistics
getStats() returns (...)
```

#### Admin Functions
```solidity
// Update admin wallet
setAdminWallet(address _newAdmin)

// Withdraw USDT from contract
withdrawUSDT(uint256 _amount)

// Get contract balance
getBalance() returns uint256

// Pause/unpause contract
pause() / unpause()
```

### Commission Distribution Example

**Transaction: 100 USDT**

- **Direct Referral**: 20 USDT (20%)
- **Binary Commission**: 20 USDT (20%) - if 1:1 matched, else 0
- **5-Level Matrix**: 50 USDT (50%)
  - Level 1 (referrer): 10 USDT
  - Level 2: 10 USDT
  - Level 3: 10 USDT
  - Level 4: 10 USDT
  - Level 5: 10 USDT
- **Top Referral Reward**: 10 USDT (10%) - if qualified, else 0

**Total**: 100 USDT distributed

### Security Features

- ✅ **Reentrancy Guard**: Protected against reentrancy attacks
- ✅ **Pausable**: Emergency pause mechanism
- ✅ **SafeERC20**: Safe token transfer wrapper
- ✅ **Ownable**: Admin-only functions
- ✅ **Input Validation**: All inputs validated
- ✅ **Minimum Transaction**: 10 USDT enforced

### Events

All important state changes emit events:
- `UserRegistered`
- `BinaryPositionSet`
- `CommissionsProcessed`
- `MatrixIncomeDistributed`
- `DirectCommissionPaid`
- `BinaryCommissionPaid`
- `TopReferralUpdated`

### Testing

```bash
# Run tests
npm test

# Test on specific network
npx hardhat test --network polygon

# Gas estimation
npx hardhat run scripts/estimateGas.js
```

### Gas Optimization

- Minimal storage reads/writes
- Efficient loop for matrix distribution
- SafeERC20 for safe transfers
- View functions have no gas cost

### Audit Considerations

1. All percentage calculations round down to prevent over-distribution
2. Referrer address validation at each step
3. User active status checks
4. Transaction amount minimum validation
5. Pausable mechanism for emergency situations

### Future Enhancements

- [ ] Voting mechanism for top referral changes
- [ ] Slashing mechanism for inactive users
- [ ] Reward tier system for matrix depth
- [ ] Auto-compounding option
- [ ] Multi-token support
