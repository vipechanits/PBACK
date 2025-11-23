// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/security/Pausable.sol";

/**
 * @title PBACK - P2P Blockchain Payment Commission Platform
 * @notice Commission Distribution on Polygon:
 * - Direct Referral: 20%
 * - Binary (1:1 matching): 20%
 * - 5-Level Matrix: 50% (10% per level)
 * - Top Referral Reward: 10%
 * Total: 100% per transaction
 * Minimum: 10 USDT per transaction
 */
contract PBACKCommissions is Ownable, ReentrancyGuard, Pausable {
    using SafeERC20 for IERC20;

    // =====================================================================
    // Constants & Configuration
    // =====================================================================
    IERC20 public usdtPolygon;
    uint256 public constant MIN_TRANSACTION = 10 * 10**6; // 10 USDT (6 decimals)

    // Commission percentages (total = 100%)
    uint256 public constant DIRECT_PERCENT = 20;
    uint256 public constant BINARY_PERCENT = 20;
    uint256 public constant MATRIX_PERCENT = 50;
    uint256 public constant TOP_REFERRAL_PERCENT = 10;
    uint256 public constant MATRIX_LEVELS = 5;
    uint256 public constant PERCENT_PER_LEVEL = 10; // 50% / 5 levels

    // Admin wallet for fees and fallback top reward recipient
    address public adminWallet;
    
    // Top referral tracking
    mapping(address => bool) public isTopReferrer;
    mapping(address => uint256) public topReferrerTransactionCount;
    uint256 public topReferrerThreshold = 10; // Minimum transactions to qualify

    // =====================================================================
    // Data Structures
    // =====================================================================
    struct User {
        address referrer;
        bool leftBinaryFilled;
        bool rightBinaryFilled;
        uint256 directReferralCount;
        uint256 totalCommissionsEarned;
        bool isActive;
    }

    struct MatrixIncome {
        uint256 level1;
        uint256 level2;
        uint256 level3;
        uint256 level4;
        uint256 level5;
    }

    struct CommissionRecord {
        address payer;
        uint256 transactionAmount;
        uint256 directCommission;
        uint256 binaryCommission;
        uint256 matrixCommission;
        uint256 topReferralCommission;
        uint256 timestamp;
        bool processed;
    }

    // =====================================================================
    // State Variables
    // =====================================================================
    mapping(address => User) public users;
    mapping(address => MatrixIncome) public matrixIncome;
    mapping(address => uint256) public commissionsEarned;
    mapping(address => bool) public isTopReferral;
    mapping(bytes32 => CommissionRecord) public commissionHistory;

    uint256 public totalTransactionsProcessed;
    uint256 public totalCommissionsDistributed;

    // =====================================================================
    // Events
    // =====================================================================
    event UserRegistered(
        address indexed user,
        address indexed referrer,
        uint256 timestamp
    );

    event BinaryPositionSet(
        address indexed user,
        bool isLeft,
        uint256 timestamp
    );

    event CommissionsProcessed(
        address indexed payer,
        uint256 transactionAmount,
        uint256 directComm,
        uint256 binaryComm,
        uint256 matrixComm,
        uint256 topRefComm,
        uint256 timestamp
    );

    event MatrixIncomeDistributed(
        address indexed recipient,
        uint256 level,
        uint256 amount,
        uint256 timestamp
    );

    event TopReferralUpdated(
        address indexed user,
        bool isTop,
        uint256 timestamp
    );

    event TopRewardDistributed(
        address indexed recipient,
        uint256 amount,
        bool toTopReferrer,
        uint256 timestamp
    );

    event DirectCommissionPaid(
        address indexed referrer,
        uint256 amount,
        uint256 timestamp
    );

    event BinaryCommissionPaid(
        address indexed user,
        uint256 amount,
        uint256 timestamp
    );

    // =====================================================================
    // Constructor
    // =====================================================================
    constructor(address _usdt, address _admin) {
        require(_usdt != address(0), "Invalid USDT address");
        require(_admin != address(0), "Invalid admin address");
        usdtPolygon = IERC20(_usdt);
        adminWallet = _admin;
    }

    // =====================================================================
    // User Management
    // =====================================================================

    /**
     * @notice Register a new user with optional referrer
     * @param _referrer Address of the referrer (0x0 for no referrer)
     */
    function registerUser(address _referrer) external {
        require(!users[msg.sender].isActive, "User already registered");
        require(
            _referrer == address(0) || users[_referrer].isActive,
            "Invalid referrer"
        );

        users[msg.sender].referrer = _referrer;
        users[msg.sender].isActive = true;

        if (_referrer != address(0)) {
            users[_referrer].directReferralCount++;
        }

        emit UserRegistered(msg.sender, _referrer, block.timestamp);
    }

    /**
     * @notice Set binary position for a user (left or right)
     * @param _isLeft True for left position, false for right
     */
    function setBinaryPosition(bool _isLeft) external {
        require(users[msg.sender].isActive, "User not registered");

        if (_isLeft) {
            users[msg.sender].leftBinaryFilled = true;
        } else {
            users[msg.sender].rightBinaryFilled = true;
        }

        emit BinaryPositionSet(msg.sender, _isLeft, block.timestamp);
    }

    /**
     * @notice Check if user has complete binary match (1:1)
     * @param _user User address to check
     */
    function hasBinaryMatch(address _user) public view returns (bool) {
        return users[_user].leftBinaryFilled && users[_user].rightBinaryFilled;
    }

    /**
     * @notice Update top referrals list
     * @param _topReferrers Array of addresses to mark as top referrers
     */
    function updateTopReferrals(address[] calldata _topReferrers)
        external
        onlyOwner
    {
        for (uint256 i = 0; i < _topReferrers.length; i++) {
            require(
                users[_topReferrers[i]].isActive,
                "User not registered"
            );
            isTopReferral[_topReferrers[i]] = true;
            emit TopReferralUpdated(_topReferrers[i], true, block.timestamp);
        }
    }

    /**
     * @notice Remove user from top referrals
     * @param _user User address to remove
     */
    function removeTopReferral(address _user) external onlyOwner {
        isTopReferral[_user] = false;
        emit TopReferralUpdated(_user, false, block.timestamp);
    }

    // =====================================================================
    // Payment Processing
    // =====================================================================

    /**
     * @notice Process payment and distribute commissions
     * @param _referrer Address of the referrer receiving direct commission
     * @param _amountUSDT Amount in USDT (6 decimals)
     */
    function processPayment(address _referrer, uint256 _amountUSDT)
        external
        nonReentrant
        whenNotPaused
    {
        require(users[msg.sender].isActive, "Payer not registered");
        require(_amountUSDT >= MIN_TRANSACTION, "Below minimum transaction");
        require(_referrer != address(0), "Invalid referrer");
        require(users[_referrer].isActive, "Referrer not registered");

        // Pull USDT from payer
        usdtPolygon.safeTransferFrom(msg.sender, address(this), _amountUSDT);

        // Calculate commissions
        uint256 directComm = (_amountUSDT * DIRECT_PERCENT) / 100;
        uint256 binaryComm = hasBinaryMatch(msg.sender)
            ? (_amountUSDT * BINARY_PERCENT) / 100
            : 0;
        uint256 matrixComm = (_amountUSDT * MATRIX_PERCENT) / 100;
        uint256 topRefComm = isTopReferral[_referrer]
            ? (_amountUSDT * TOP_REFERRAL_PERCENT) / 100
            : 0;

        // Create commission record
        bytes32 txHash = keccak256(
            abi.encodePacked(msg.sender, _referrer, _amountUSDT, block.timestamp)
        );
        CommissionRecord storage record = commissionHistory[txHash];
        record.payer = msg.sender;
        record.transactionAmount = _amountUSDT;
        record.directCommission = directComm;
        record.binaryCommission = binaryComm;
        record.matrixCommission = matrixComm;
        record.topReferralCommission = topRefComm;
        record.timestamp = block.timestamp;
        record.processed = true;

        // 1. Distribute Direct Referral Commission (20%)
        if (directComm > 0) {
            usdtPolygon.safeTransfer(_referrer, directComm);
            commissionsEarned[_referrer] += directComm;
            emit DirectCommissionPaid(_referrer, directComm, block.timestamp);
        }

        // 2. Distribute Binary Commission (20%) - if 1:1 matched
        if (binaryComm > 0) {
            usdtPolygon.safeTransfer(msg.sender, binaryComm);
            commissionsEarned[msg.sender] += binaryComm;
            emit BinaryCommissionPaid(msg.sender, binaryComm, block.timestamp);
        }

        // 3. Distribute 5-Level Matrix Commission (50%)
        _distributeMatrixCommission(msg.sender, matrixComm);

        // 4. Distribute Top Referral Reward (10%)
        if (topRefComm > 0) {
            usdtPolygon.safeTransfer(_referrer, topRefComm);
            commissionsEarned[_referrer] += topRefComm;
        }

        // Update totals
        totalTransactionsProcessed++;
        totalCommissionsDistributed +=
            directComm +
            binaryComm +
            matrixComm +
            topRefComm;

        emit CommissionsProcessed(
            msg.sender,
            _amountUSDT,
            directComm,
            binaryComm,
            matrixComm,
            topRefComm,
            block.timestamp
        );
    }

    // =====================================================================
    // Matrix Commission Distribution
    // =====================================================================

    /**
     * @notice Distribute commissions across 5-level matrix
     * @param _user Starting user in the hierarchy
     * @param _totalMatrixAmount Total amount to distribute (50%)
     */
    function _distributeMatrixCommission(address _user, uint256 _totalMatrixAmount)
        internal
    {
        uint256 perLevel = _totalMatrixAmount / MATRIX_LEVELS;
        address current = _user;

        for (uint256 level = 0; level < MATRIX_LEVELS; level++) {
            address upline = users[current].referrer;

            if (upline == address(0)) break;

            // Transfer commission to upline
            if (perLevel > 0) {
                usdtPolygon.safeTransfer(upline, perLevel);
                commissionsEarned[upline] += perLevel;

                // Record matrix income by level
                if (level == 0) {
                    matrixIncome[upline].level1 += perLevel;
                } else if (level == 1) {
                    matrixIncome[upline].level2 += perLevel;
                } else if (level == 2) {
                    matrixIncome[upline].level3 += perLevel;
                } else if (level == 3) {
                    matrixIncome[upline].level4 += perLevel;
                } else if (level == 4) {
                    matrixIncome[upline].level5 += perLevel;
                }

                emit MatrixIncomeDistributed(
                    upline,
                    level + 1,
                    perLevel,
                    block.timestamp
                );
            }

            current = upline;
        }
    }

    // =====================================================================
    // View Functions
    // =====================================================================

    /**
     * @notice Get user information
     * @param _user User address
     */
    function getUserInfo(address _user)
        external
        view
        returns (
            address referrer,
            bool leftFilled,
            bool rightFilled,
            uint256 directReferralCount,
            uint256 totalCommissions,
            bool isActive
        )
    {
        User storage user = users[_user];
        return (
            user.referrer,
            user.leftBinaryFilled,
            user.rightBinaryFilled,
            user.directReferralCount,
            commissionsEarned[_user],
            user.isActive
        );
    }

    /**
     * @notice Get matrix income breakdown for a user
     * @param _user User address
     */
    function getMatrixIncome(address _user)
        external
        view
        returns (MatrixIncome memory)
    {
        return matrixIncome[_user];
    }

    /**
     * @notice Get all commissions earned by a user
     * @param _user User address
     */
    function getCommissionsEarned(address _user)
        external
        view
        returns (uint256)
    {
        return commissionsEarned[_user];
    }

    /**
     * @notice Check if transaction was processed
     * @param _payer Payer address
     * @param _referrer Referrer address
     * @param _amount Amount in USDT
     */
    function isTransactionProcessed(
        address _payer,
        address _referrer,
        uint256 _amount
    ) external view returns (bool) {
        bytes32 txHash = keccak256(
            abi.encodePacked(_payer, _referrer, _amount, block.timestamp)
        );
        return commissionHistory[txHash].processed;
    }

    /**
     * @notice Calculate expected commissions for a payment
     * @param _amount USDT amount
     * @param _user User making payment
     * @param _referrer Referrer address
     */
    function calculateCommissions(
        uint256 _amount,
        address _user,
        address _referrer
    )
        external
        view
        returns (
            uint256 directComm,
            uint256 binaryComm,
            uint256 matrixComm,
            uint256 topRefComm,
            uint256 totalComm
        )
    {
        require(_amount >= MIN_TRANSACTION, "Below minimum");

        directComm = (_amount * DIRECT_PERCENT) / 100;
        binaryComm = hasBinaryMatch(_user)
            ? (_amount * BINARY_PERCENT) / 100
            : 0;
        matrixComm = (_amount * MATRIX_PERCENT) / 100;
        topRefComm = isTopReferral[_referrer]
            ? (_amount * TOP_REFERRAL_PERCENT) / 100
            : 0;
        totalComm = directComm + binaryComm + matrixComm + topRefComm;
    }

    // =====================================================================
    // Admin Functions
    // =====================================================================

    /**
     * @notice Update admin wallet address
     * @param _newAdmin New admin address
     */
    function setAdminWallet(address _newAdmin) external onlyOwner {
        require(_newAdmin != address(0), "Invalid address");
        adminWallet = _newAdmin;
    }

    /**
     * @notice Withdraw USDT from contract (emergency only)
     * @param _amount Amount to withdraw
     */
    function withdrawUSDT(uint256 _amount) external onlyOwner nonReentrant {
        usdtPolygon.safeTransfer(msg.sender, _amount);
    }

    /**
     * @notice Get contract USDT balance
     */
    function getBalance() external view returns (uint256) {
        return usdtPolygon.balanceOf(address(this));
    }

    /**
     * @notice Pause contract (emergency)
     */
    function pause() external onlyOwner {
        _pause();
    }

    /**
     * @notice Unpause contract
     */
    function unpause() external onlyOwner {
        _unpause();
    }

    /**
     * @notice Get contract statistics
     */
    function getStats()
        external
        view
        returns (
            uint256 transactionsProcessed,
            uint256 totalDistributed,
            uint256 contractBalance
        )
    {
        return (
            totalTransactionsProcessed,
            totalCommissionsDistributed,
            usdtPolygon.balanceOf(address(this))
        );
    }
}
