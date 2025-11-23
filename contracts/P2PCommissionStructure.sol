// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/security/Pausable.sol";

/**
 * @title P2P Commission Structure - Polygon DeFi
 * @notice Commission Distribution:
 * - Direct Referral: 20%
 * - Binary (1:1 matching): 20%
 * - 5-Level Matrix: 50%
 * - Top Referral Reward: 10%
 * Minimum: 10 USDT per transaction
 */
contract P2PCommissionStructure is Ownable, ReentrancyGuard, Pausable {
    using SafeERC20 for IERC20;

    IERC20 public usdtPolygon;
    uint256 public minTransactionAmount = 10 * 10**6; // 10 USDT (6 decimals)
    
    // Commission percentages (total = 100)
    uint256 public constant DIRECT_PERCENT = 20;
    uint256 public constant BINARY_PERCENT = 20;
    uint256 public constant MATRIX_PERCENT = 50;
    uint256 public constant TOP_REFERRAL_PERCENT = 10;

    address public adminWallet;
    
    struct User {
        address referrer;
        address[] leftBinary;
        address[] rightBinary;
        uint256 directReferrals;
        uint256 totalCommissions;
        bool isActive;
    }

    struct MatrixUser {
        uint256 level1;
        uint256 level2;
        uint256 level3;
        uint256 level4;
        uint256 level5;
    }

    mapping(address => User) public users;
    mapping(address => MatrixUser) public matrixIncome;
    mapping(address => bool) public topReferrals; // Top 10 referrers
    mapping(address => uint256) public commissionEarned;

    event UserRegistered(address indexed user, address indexed referrer);
    event CommissionDistributed(
        address indexed payer,
        uint256 amount,
        uint256 directComm,
        uint256 binaryComm,
        uint256 matrixComm,
        uint256 topRefComm
    );
    event BinaryMatched(address indexed user, bool isLeft);
    event TopReferralUpdated(address indexed user, bool isTop);

    constructor(address _usdt) {
        require(_usdt != address(0), "Invalid USDT");
        usdtPolygon = IERC20(_usdt);
    }

    function setAdminWallet(address _admin) external onlyOwner {
        require(_admin != address(0), "Invalid admin");
        adminWallet = _admin;
    }

    function registerUser(address _referrer) external {
        require(!users[msg.sender].isActive, "Already registered");
        require(_referrer == address(0) || users[_referrer].isActive, "Invalid referrer");

        users[msg.sender].referrer = _referrer;
        users[msg.sender].isActive = true;

        if (_referrer != address(0)) {
            users[_referrer].directReferrals++;
            emit UserRegistered(msg.sender, _referrer);
        }
    }

    function placeBinaryPosition(address _user, bool _isLeft) external onlyOwner {
        require(users[_user].isActive, "User not active");
        
        if (_isLeft) {
            users[msg.sender].leftBinary.push(_user);
        } else {
            users[msg.sender].rightBinary.push(_user);
        }
        
        emit BinaryMatched(_user, _isLeft);
    }

    function processPayment(
        address _referrer,
        uint256 _amountUSDT
    ) external nonReentrant whenNotPaused {
        require(_amountUSDT >= minTransactionAmount, "Below minimum");
        require(users[msg.sender].isActive, "User not registered");

        // Pull USDT from payer
        usdtPolygon.safeTransferFrom(msg.sender, address(this), _amountUSDT);

        uint256 directComm = (_amountUSDT * DIRECT_PERCENT) / 100;
        uint256 binaryComm = (_amountUSDT * BINARY_PERCENT) / 100;
        uint256 matrixComm = (_amountUSDT * MATRIX_PERCENT) / 100;
        uint256 topRefComm = (_amountUSDT * TOP_REFERRAL_PERCENT) / 100;

        // 1. Direct Referral Commission (20%)
        if (_referrer != address(0) && users[_referrer].isActive) {
            usdtPolygon.safeTransfer(_referrer, directComm);
            commissionEarned[_referrer] += directComm;
        }

        // 2. Binary Commission (20%) - only if 1:1 matched
        if (users[msg.sender].leftBinary.length > 0 && users[msg.sender].rightBinary.length > 0) {
            usdtPolygon.safeTransfer(msg.sender, binaryComm);
            commissionEarned[msg.sender] += binaryComm;
        }

        // 3. Matrix Commission (50%) - distribute to 5 levels
        _distributeMatrixCommission(msg.sender, matrixComm);

        // 4. Top Referral Reward (10%)
        if (topReferrals[_referrer]) {
            if (_referrer != address(0)) {
                usdtPolygon.safeTransfer(_referrer, topRefComm);
                commissionEarned[_referrer] += topRefComm;
            }
        }

        emit CommissionDistributed(
            msg.sender,
            _amountUSDT,
            directComm,
            binaryComm,
            matrixComm,
            topRefComm
        );
    }

    function _distributeMatrixCommission(address _user, uint256 _amount) internal {
        uint256 perLevel = _amount / 5;
        address current = _user;

        // Distribute to 5 levels up the tree
        for (uint256 i = 0; i < 5; i++) {
            if (users[current].referrer != address(0)) {
                current = users[current].referrer;
                if (perLevel > 0) {
                    usdtPolygon.safeTransfer(current, perLevel);
                    commissionEarned[current] += perLevel;

                    if (i == 0) matrixIncome[current].level1 += perLevel;
                    else if (i == 1) matrixIncome[current].level2 += perLevel;
                    else if (i == 2) matrixIncome[current].level3 += perLevel;
                    else if (i == 3) matrixIncome[current].level4 += perLevel;
                    else if (i == 4) matrixIncome[current].level5 += perLevel;
                }
            }
        }
    }

    function updateTopReferrals(address[] calldata _topReferrers) external onlyOwner {
        for (uint256 i = 0; i < _topReferrers.length; i++) {
            topReferrals[_topReferrers[i]] = true;
            emit TopReferralUpdated(_topReferrers[i], true);
        }
    }

    function removeTopReferral(address _user) external onlyOwner {
        topReferrals[_user] = false;
        emit TopReferralUpdated(_user, false);
    }

    function getMatrixIncome(address _user) external view returns (MatrixUser memory) {
        return matrixIncome[_user];
    }

    function getUserInfo(address _user) external view returns (
        address referrer,
        uint256 directReferrals,
        uint256 totalComm,
        bool isActive
    ) {
        User storage u = users[_user];
        return (u.referrer, u.directReferrals, commissionEarned[_user], u.isActive);
    }

    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }
}
