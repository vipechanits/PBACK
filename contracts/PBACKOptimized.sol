// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/security/Pausable.sol";

/**
 * @title PBACK Optimized - Event-Based Commission Distribution
 * @notice Complete commission platform with immediate transfers
 * - Direct Referral: 20%
 * - Binary (bubble count): 20%
 * - 5-Level Matrix: 50%
 * - Top Referral: 10%
 * - NEW & RE-ENTRY activation with immediate commission transfer
 */
contract PBACKOptimized is Ownable, ReentrancyGuard, Pausable {
    using SafeERC20 for IERC20;

    // =====================================================================
    // Core Configuration
    // =====================================================================
    IERC20 public usdt;
    address public creatorWallet;
    
    uint256 public constant MINIMUM_TRANSACTION = 10 * 10**6; // 10 USDT
    uint256 public constant DIRECT_PERCENT = 20;
    uint256 public constant BINARY_PERCENT = 20;
    uint256 public constant MATRIX_PERCENT = 50;
    uint256 public constant TOP_REFERRAL_PERCENT = 10;
    uint256 public constant MATRIX_LEVELS = 5;

    // =====================================================================
    // Data Structures
    // =====================================================================
    struct User {
        address sponsor;
        bool isActive;
        uint256 joinTimestamp;
        uint256 totalEarned;
        uint256 totalDeducted;
        uint256 reEntryCount;
        uint256 binaryBubbleCount;
    }

    struct CommissionReport {
        uint256 directCommission;
        uint256 binaryCommission;
        uint256 matrixCommission;
        uint256 topReferralCommission;
        uint256 totalCommission;
        address topReferralRecipient;
    }

    struct TransactionRecord {
        address user;
        address sponsor;
        uint256 amount;
        uint256 directComm;
        uint256 binaryComm;
        uint256 matrixComm;
        uint256 topRefComm;
        uint256 timestamp;
        bool isReEntry;
    }

    // =====================================================================
    // State Variables
    // =====================================================================
    mapping(address => User) public users;
    mapping(address => bool) public isTopReferrer;
    mapping(address => address[5]) public matrixUpline;
    
    uint256 public totalUsers;
    uint256 public totalTransactions;
    uint256 public totalCommissionsDistributed;
    uint256 public topReferrerThreshold = 10;

    // =====================================================================
    // Events - Comprehensive Reporting
    // =====================================================================
    
    // User Lifecycle
    event UserActivated(
        indexed address user,
        indexed address sponsor,
        uint256 timestamp,
        string activationType
    );

    event UserReEntered(
        indexed address user,
        uint256 cycle,
        uint256 bubbleCount,
        uint256 timestamp
    );

    // Commission Distribution - IMMEDIATE TRANSFER
    event CommissionTransferred(
        indexed address recipient,
        uint256 amount,
        string commissionType,
        uint256 timestamp
    );

    event BatchCommissionTransferred(
        indexed address[] recipients,
        uint256[] amounts,
        string[] types,
        uint256 timestamp
    );

    // Transaction Processing
    event TransactionProcessed(
        indexed address user,
        uint256 transactionAmount,
        uint256 directComm,
        uint256 binaryComm,
        uint256 matrixComm,
        uint256 topRefComm,
        uint256 totalComm,
        uint256 timestamp
    );

    // Matrix Placement
    event MatrixPlaced(
        indexed address user,
        uint256 level,
        uint256 position,
        uint256 timestamp
    );

    event MatrixCommissionDistributed(
        indexed address[] recipients,
        uint256[] amounts,
        uint256 totalAmount,
        uint256 timestamp
    );

    // Top Referral
    event TopReferralAwarded(
        indexed address recipient,
        uint256 amount,
        bool isTopReferrer,
        uint256 timestamp
    );

    event TopReferrerUpdated(
        indexed address user,
        bool status,
        uint256 timestamp
    );

    // System Events
    event TopReferrerThresholdUpdated(uint256 newThreshold);
    event CreatorWalletUpdated(address newCreator);
    event USDT TokenSet(address newUSDT);

    // =====================================================================
    // Constructor
    // =====================================================================
    constructor(address _usdt, address _creatorWallet) {
        require(_usdt != address(0), "Invalid USDT");
        require(_creatorWallet != address(0), "Invalid creator");
        usdt = IERC20(_usdt);
        creatorWallet = _creatorWallet;
    }

    // =====================================================================
    // User Activation - NEW
    // =====================================================================
    function activateNewUser(address _user, address _sponsor)
        external
        onlyOwner
        nonReentrant
    {
        require(_user != address(0), "Invalid user");
        require(_sponsor != address(0), "Invalid sponsor");
        require(!users[_user].isActive, "Already active");

        users[_user] = User({
            sponsor: _sponsor,
            isActive: true,
            joinTimestamp: block.timestamp,
            totalEarned: 0,
            totalDeducted: 0,
            reEntryCount: 0,
            binaryBubbleCount: 0
        });

        totalUsers++;

        emit UserActivated(_user, _sponsor, block.timestamp, "NEW_ACTIVATION");
    }

    // =====================================================================
    // Re-Entry Activation
    // =====================================================================
    function activateReEntry(address _user, uint256 _reEntryAmount)
        external
        onlyOwner
        nonReentrant
    {
        require(users[_user].isActive, "User not registered");
        require(_reEntryAmount >= MINIMUM_TRANSACTION, "Min 10 USDT");

        // Increment cycle
        users[_user].reEntryCount++;
        users[_user].binaryBubbleCount++;

        // Pull USDT
        usdt.safeTransferFrom(msg.sender, address(this), _reEntryAmount);

        emit UserReEntered(
            _user,
            users[_user].reEntryCount,
            users[_user].binaryBubbleCount,
            block.timestamp
        );
    }

    // =====================================================================
    // IMMEDIATE Commission Processing & Transfer
    // =====================================================================
    function processCommission(
        address _user,
        address _sponsor,
        uint256 _amount
    ) external onlyOwner nonReentrant whenNotPaused {
        require(users[_user].isActive, "User not active");
        require(users[_sponsor].isActive, "Sponsor not active");
        require(_amount >= MINIMUM_TRANSACTION, "Min 10 USDT");

        // Pull USDT
        usdt.safeTransferFrom(msg.sender, address(this), _amount);

        // Calculate all commissions
        CommissionReport memory report = _calculateCommissions(_user, _sponsor, _amount);

        // IMMEDIATE TRANSFERS
        _processImmediateTransfers(_user, _sponsor, report);

        // Record transaction
        totalTransactions++;
        totalCommissionsDistributed += report.totalCommission;
        users[_user].totalEarned += report.totalCommission;

        emit TransactionProcessed(
            _user,
            _amount,
            report.directCommission,
            report.binaryCommission,
            report.matrixCommission,
            report.topReferralCommission,
            report.totalCommission,
            block.timestamp
        );
    }

    // =====================================================================
    // Internal Commission Calculation
    // =====================================================================
    function _calculateCommissions(
        address _user,
        address _sponsor,
        uint256 _amount
    ) internal view returns (CommissionReport memory) {
        CommissionReport memory report;

        // 20% Direct Referral
        report.directCommission = (_amount * DIRECT_PERCENT) / 100;

        // 20% Binary (if eligible)
        report.binaryCommission = (_amount * BINARY_PERCENT) / 100;

        // 50% Matrix (5-level)
        report.matrixCommission = (_amount * MATRIX_PERCENT) / 100;

        // 10% Top Referral
        if (isTopReferrer[_sponsor]) {
            report.topReferralCommission = (_amount * TOP_REFERRAL_PERCENT) / 100;
            report.topReferralRecipient = _sponsor;
        } else {
            report.topReferralCommission = (_amount * TOP_REFERRAL_PERCENT) / 100;
            report.topReferralRecipient = creatorWallet; // Fallback to creator
        }

        report.totalCommission = report.directCommission +
            report.binaryCommission +
            report.matrixCommission +
            report.topReferralCommission;

        return report;
    }

    // =====================================================================
    // IMMEDIATE Transfer Processing
    // =====================================================================
    function _processImmediateTransfers(
        address _user,
        address _sponsor,
        CommissionReport memory _report
    ) internal {
        // 1. Direct Referral → Sponsor (IMMEDIATE)
        if (_report.directCommission > 0) {
            usdt.safeTransfer(_sponsor, _report.directCommission);
            emit CommissionTransferred(
                _sponsor,
                _report.directCommission,
                "DIRECT_REFERRAL",
                block.timestamp
            );
        }

        // 2. Binary Commission → User (IMMEDIATE)
        if (_report.binaryCommission > 0) {
            usdt.safeTransfer(_user, _report.binaryCommission);
            emit CommissionTransferred(
                _user,
                _report.binaryCommission,
                "BINARY",
                block.timestamp
            );
        }

        // 3. Matrix Commission → Upline (IMMEDIATE)
        _distributeMatrixImmediate(_user, _report.matrixCommission);

        // 4. Top Referral → Recipient (IMMEDIATE)
        if (_report.topReferralCommission > 0) {
            usdt.safeTransfer(
                _report.topReferralRecipient,
                _report.topReferralCommission
            );
            emit TopReferralAwarded(
                _report.topReferralRecipient,
                _report.topReferralCommission,
                isTopReferrer[_report.topReferralRecipient],
                block.timestamp
            );
        }
    }

    // =====================================================================
    // Matrix Distribution - IMMEDIATE
    // =====================================================================
    function _distributeMatrixImmediate(address _user, uint256 _totalAmount)
        internal
    {
        address[] memory upline = matrixUpline[_user];
        uint256[] memory amounts = new uint256[](MATRIX_LEVELS);
        uint256 perLevel = _totalAmount / MATRIX_LEVELS;

        for (uint256 i = 0; i < MATRIX_LEVELS; i++) {
            amounts[i] = perLevel;

            if (upline[i] != address(0)) {
                // IMMEDIATE TRANSFER
                usdt.safeTransfer(upline[i], perLevel);
            } else {
                // Fallback to creator
                usdt.safeTransfer(creatorWallet, perLevel);
            }
        }

        emit MatrixCommissionDistributed(upline, amounts, _totalAmount, block.timestamp);
    }

    // =====================================================================
    // Top Referrer Management
    // =====================================================================
    function setTopReferrer(address _user) external onlyOwner {
        isTopReferrer[_user] = true;
        emit TopReferrerUpdated(_user, true, block.timestamp);
    }

    function removeTopReferrer(address _user) external onlyOwner {
        isTopReferrer[_user] = false;
        emit TopReferrerUpdated(_user, false, block.timestamp);
    }

    function setTopReferrerThreshold(uint256 _threshold) external onlyOwner {
        topReferrerThreshold = _threshold;
        emit TopReferrerThresholdUpdated(_threshold);
    }

    // =====================================================================
    // Matrix Upline Setup
    // =====================================================================
    function setMatrixUpline(address _user, address[5] calldata _upline)
        external
        onlyOwner
    {
        matrixUpline[_user] = _upline;
        emit MatrixPlaced(_user, 5, 0, block.timestamp);
    }

    // =====================================================================
    // Getters & Reporting
    // =====================================================================
    function getUserInfo(address _user)
        external
        view
        returns (User memory)
    {
        return users[_user];
    }

    function getCommissionReport(
        address _user,
        address _sponsor,
        uint256 _amount
    ) external view returns (CommissionReport memory) {
        return _calculateCommissions(_user, _sponsor, _amount);
    }

    function getNetworkStats()
        external
        view
        returns (
            uint256 users_,
            uint256 transactions_,
            uint256 distributed_
        )
    {
        return (totalUsers, totalTransactions, totalCommissionsDistributed);
    }

    // =====================================================================
    // Admin Functions
    // =====================================================================
    function setCreatorWallet(address _creator) external onlyOwner {
        require(_creator != address(0), "Invalid address");
        creatorWallet = _creator;
        emit CreatorWalletUpdated(_creator);
    }

    function setUSDT(address _usdt) external onlyOwner {
        require(_usdt != address(0), "Invalid address");
        usdt = IERC20(_usdt);
        emit USDT(_usdt);
    }

    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }

    function emergencyWithdraw() external onlyOwner {
        uint256 balance = usdt.balanceOf(address(this));
        usdt.safeTransfer(creatorWallet, balance);
    }
}
