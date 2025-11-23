// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/**
 * @title Re-Entry Structure - Infinity Cycling System
 * @notice 100% commission to re-entry wallet, cycle management
 * - All commissions deducted to separate wallet
 * - Same sponsor maintained across cycles
 * - Binary bubble count increases per cycle (no new trees)
 * - New matrix trees per cycle
 * - Infinite re-entry capability
 */
contract ReEntryStructure is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    IERC20 public usdt;
    uint256 public minimumReEntryAmount = 10 * 10**6; // 10 USDT

    struct ReEntryUser {
        address sponsor;
        uint256 currentCycle;
        uint256 totalCycles;
        uint256 reEntryWallet;
        uint256 binaryBubbleCount; // Cumulative binary matching count
        uint256 lastReEntryTimestamp;
    }

    struct CycleData {
        uint256 cycle;
        uint256 joinTimestamp;
        uint256 binaryBubbleCount; // Binary matching count (increases per re-entry, no new tree)
        uint256 matrixLevel;
        uint256 matrixPosition;
        uint256 commissionEarned;
        uint256 commissionDeducted;
    }

    mapping(address => ReEntryUser) public reEntryUsers;
    mapping(address => CycleData[]) public userCycles;
    mapping(address => bool) public isReEntryRegistered;

    uint256 public totalReEntries;
    uint256 public totalReEntryWalletBalance;

    event UserInitializedForReEntry(
        address indexed user,
        address indexed sponsor,
        uint256 timestamp
    );

    event CommissionAddedToReEntry(
        address indexed user,
        uint256 amount,
        uint256 newWalletBalance,
        uint256 timestamp
    );

    event ReEntryProcessed(
        address indexed user,
        uint256 cycle,
        uint256 reEntryAmount,
        address indexed sameSponsor,
        uint256 timestamp
    );

    event CycleDataRecorded(
        address indexed user,
        uint256 cycle,
        uint256 binaryBubbleCount,
        uint256 matrixLevel,
        uint256 matrixPosition,
        uint256 timestamp
    );

    constructor(address _usdt) {
        require(_usdt != address(0), "Invalid USDT");
        usdt = IERC20(_usdt);
    }

    /**
     * @notice Initialize user for re-entry system
     */
    function initializeForReEntry(address _user, address _sponsor) external onlyOwner {
        require(_user != address(0) && _sponsor != address(0), "Invalid address");
        require(_user != _sponsor, "Cannot self-reference");

        reEntryUsers[_user] = ReEntryUser({
            sponsor: _sponsor,
            currentCycle: 1,
            totalCycles: 1,
            reEntryWallet: 0,
            binaryBubbleCount: 0,
            lastReEntryTimestamp: 0
        });

        userCycles[_user].push(
            CycleData({
                cycle: 1,
                joinTimestamp: block.timestamp,
                binaryBubbleCount: 0,
                matrixLevel: 0,
                matrixPosition: 0,
                commissionEarned: 0,
                commissionDeducted: 0
            })
        );

        isReEntryRegistered[_user] = true;

        emit UserInitializedForReEntry(_user, _sponsor, block.timestamp);
    }

    /**
     * @notice Add commission to re-entry wallet (100% deduction)
     */
    function addCommissionToReEntryWallet(address _user, uint256 _amount) 
        external 
        onlyOwner 
    {
        require(isReEntryRegistered[_user], "User not registered");
        require(_amount > 0, "Invalid amount");

        ReEntryUser storage user = reEntryUsers[_user];
        user.reEntryWallet += _amount;
        totalReEntryWalletBalance += _amount;

        // Record in current cycle
        uint256 cycleIndex = user.currentCycle - 1;
        CycleData storage currentCycle = userCycles[_user][cycleIndex];
        currentCycle.commissionEarned += _amount;
        currentCycle.commissionDeducted += _amount;

        emit CommissionAddedToReEntry(
            _user,
            _amount,
            user.reEntryWallet,
            block.timestamp
        );
    }

    /**
     * @notice Process re-entry: same sponsor, new cycle, increment bubble count
     */
    function processReEntry(address _user) external onlyOwner nonReentrant {
        require(isReEntryRegistered[_user], "User not registered");

        ReEntryUser storage user = reEntryUsers[_user];
        require(
            user.reEntryWallet >= minimumReEntryAmount,
            "Insufficient re-entry wallet"
        );

        uint256 reEntryAmount = user.reEntryWallet;
        address sameSponsor = user.sponsor;

        // Deduct from wallet
        user.reEntryWallet = 0;
        totalReEntryWalletBalance -= reEntryAmount;

        // Increment cycle
        user.currentCycle++;
        user.totalCycles++;
        user.lastReEntryTimestamp = block.timestamp;
        totalReEntries++;

        // Increment binary bubble count (no new tree, only count increase)
        user.binaryBubbleCount++;

        // Create new cycle
        userCycles[_user].push(
            CycleData({
                cycle: user.currentCycle,
                joinTimestamp: block.timestamp,
                binaryBubbleCount: user.binaryBubbleCount,
                matrixLevel: 0,
                matrixPosition: 0,
                commissionEarned: 0,
                commissionDeducted: 0
            })
        );

        // Transfer USDT back to user for same sponsor re-entry
        usdt.safeTransfer(_user, reEntryAmount);

        emit ReEntryProcessed(
            _user,
            user.currentCycle,
            reEntryAmount,
            sameSponsor,
            block.timestamp
        );
    }

    /**
     * @notice Record cycle data (matrix placement only, no binary position)
     */
    function recordCycleData(
        address _user,
        uint256 _matrixLevel,
        uint256 _matrixPosition
    ) external onlyOwner {
        require(isReEntryRegistered[_user], "User not registered");

        ReEntryUser storage user = reEntryUsers[_user];
        uint256 cycleIndex = user.currentCycle - 1;
        CycleData storage currentCycle = userCycles[_user][cycleIndex];

        currentCycle.matrixLevel = _matrixLevel;
        currentCycle.matrixPosition = _matrixPosition;

        emit CycleDataRecorded(
            _user,
            user.currentCycle,
            user.binaryBubbleCount,
            _matrixLevel,
            _matrixPosition,
            block.timestamp
        );
    }

    /**
     * @notice Get user's re-entry info
     */
    function getReEntryInfo(address _user)
        external
        view
        returns (
            uint256 currentCycle,
            uint256 totalCycles,
            uint256 walletBalance,
            address sponsor,
            bool canReEnter
        )
    {
        require(isReEntryRegistered[_user], "User not registered");

        ReEntryUser storage user = reEntryUsers[_user];
        return (
            user.currentCycle,
            user.totalCycles,
            user.reEntryWallet,
            user.sponsor,
            user.reEntryWallet >= minimumReEntryAmount
        );
    }

    /**
     * @notice Get user's cycle history
     */
    function getUserCycles(address _user)
        external
        view
        returns (CycleData[] memory)
    {
        require(isReEntryRegistered[_user], "User not registered");
        return userCycles[_user];
    }

    /**
     * @notice Get current cycle data
     */
    function getCurrentCycleData(address _user)
        external
        view
        returns (CycleData memory)
    {
        require(isReEntryRegistered[_user], "User not registered");

        ReEntryUser storage user = reEntryUsers[_user];
        uint256 cycleIndex = user.currentCycle - 1;
        return userCycles[_user][cycleIndex];
    }
}
