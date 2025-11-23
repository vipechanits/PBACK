// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/**
 * @title Binary Structure - Team-Wide Matching with Spillover
 * @notice Implements team-based binary tree matching
 * - Count entire team (left & right) including self
 * - 1:1 matching creates N pairs from min(leftCount, rightCount)
 * - 50% commission distributed evenly among matched pairs
 * - 50% accumulated + unmatched volume carries forward
 */
contract BinaryStructure is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    IERC20 public usdt;
    
    uint256 public matchingRatioLeft = 1;   // 1:1 default
    uint256 public matchingRatioRight = 1;
    uint256 public binaryCommissionPercent = 20;
    
    struct BinaryNode {
        address sponsor;
        address leftChild;
        address rightChild;
        uint256 leftVolume;
        uint256 rightVolume;
        uint256 binaryIncome;
        bool hasAchievedEligibility;
        uint256 lastMatchTimestamp;
        uint256 totalMatchesProcessed;
        uint256 spilloverBalance;  // Carry forward volume from previous cycles
    }

    struct TeamMatchingData {
        uint256 leftTeamCount;
        uint256 rightTeamCount;
        uint256 leftTeamVolume;
        uint256 rightTeamVolume;
        uint256 matchedPairs;
        uint256 totalMatchedVolume;
        uint256 totalCommission;
        uint256 distributedCommission;
        uint256 accumulatedCommission;
        uint256 carryForwardVolume;
        bool carryForwardIsLeft;
    }

    mapping(address => BinaryNode) public binaryTree;
    mapping(address => bool) public isRegistered;
    mapping(address => uint256) public binaryCommissionBalance;

    uint256 public totalBinaryCommissionsDistributed;

    event UserPlacedInBinary(
        address indexed user,
        address indexed sponsor,
        bool isLeft,
        uint256 timestamp
    );

    event EligibilityAchieved(
        address indexed user,
        uint256 timestamp
    );

    event TeamMatchProcessed(
        address indexed user,
        uint256 leftTeamCount,
        uint256 rightTeamCount,
        uint256 matchedPairs,
        uint256 distributedCommission,
        uint256 carryForwardAmount,
        uint256 timestamp
    );

    event BinaryCommissionClaimed(
        address indexed user,
        uint256 amount,
        uint256 timestamp
    );

    event MatchingRatioUpdated(
        uint256 newRatioLeft,
        uint256 newRatioRight,
        uint256 timestamp
    );

    constructor(address _usdt) {
        require(_usdt != address(0), "Invalid USDT");
        usdt = IERC20(_usdt);
    }

    // =====================================================================
    // Admin Configuration
    // =====================================================================

    function setBinaryCommissionPercent(uint256 _percent) external onlyOwner {
        require(_percent > 0 && _percent <= 100, "Invalid percentage");
        binaryCommissionPercent = _percent;
    }

    function setMatchingRatio(uint256 _ratioLeft, uint256 _ratioRight) 
        external 
        onlyOwner 
    {
        require(_ratioLeft > 0 && _ratioRight > 0, "Invalid ratio");
        matchingRatioLeft = _ratioLeft;
        matchingRatioRight = _ratioRight;
        emit MatchingRatioUpdated(_ratioLeft, _ratioRight, block.timestamp);
    }

    // =====================================================================
    // Registration & Placement
    // =====================================================================

    function registerInBinary(address _user, address _sponsor) external onlyOwner {
        require(_user != address(0) && _sponsor != address(0), "Invalid address");
        require(_user != _sponsor, "Cannot self-reference");
        require(isRegistered[_sponsor], "Sponsor not registered");
        require(!isRegistered[_user], "User already registered");

        binaryTree[_user].sponsor = _sponsor;
        isRegistered[_user] = true;
    }

    /**
     * @notice Place user manually at specific position
     * @param _user User to place
     * @param _sponsor User's sponsor
     * @param _isLeft True for left, false for right
     */
    function placeBinaryManual(
        address _user,
        address _sponsor,
        bool _isLeft
    ) external onlyOwner {
        require(isRegistered[_user], "User not registered");
        require(isRegistered[_sponsor], "Sponsor not registered");
        require(_user != _sponsor, "Cannot place self");

        if (_isLeft) {
            require(binaryTree[_sponsor].leftChild == address(0), "Left position filled");
            binaryTree[_sponsor].leftChild = _user;
        } else {
            require(binaryTree[_sponsor].rightChild == address(0), "Right position filled");
            binaryTree[_sponsor].rightChild = _user;
        }

        binaryTree[_user].sponsor = _sponsor;
        emit UserPlacedInBinary(_user, _sponsor, _isLeft, block.timestamp);
        _checkAndMarkEligibility(_sponsor);
    }

    /**
     * @notice Place user automatically using DFS (depth-first search)
     * DFS Strategy:
     * 1. If left empty → place LEFT
     * 2. If left filled, right empty → place RIGHT (achieve 1:1)
     * 3. If both filled → recurse to LEFT subtree (DFS left-first)
     */
    function placeBinaryAutomatic(
        address _user,
        address _sponsor
    ) external onlyOwner {
        require(isRegistered[_user], "User not registered");
        require(isRegistered[_sponsor], "Sponsor not registered");
        require(_user != _sponsor, "Cannot place self");

        _placeDFS(_user, _sponsor);
    }

    /**
     * @notice Internal DFS placement - Find first available position left-first
     */
    function _placeDFS(address _user, address _currentNode) internal {
        BinaryNode storage node = binaryTree[_currentNode];

        // Step 1: Left position empty - place LEFT
        if (node.leftChild == address(0)) {
            node.leftChild = _user;
            binaryTree[_user].sponsor = _currentNode;
            emit UserPlacedInBinary(_user, _currentNode, true, block.timestamp);
            _checkAndMarkEligibility(_currentNode);
            return;
        }

        // Step 2: Left filled, right empty - place RIGHT
        if (node.rightChild == address(0)) {
            node.rightChild = _user;
            binaryTree[_user].sponsor = _currentNode;
            emit UserPlacedInBinary(_user, _currentNode, false, block.timestamp);
            _checkAndMarkEligibility(_currentNode);
            return;
        }

        // Step 3: Both filled - recurse to LEFT subtree (DFS)
        _placeDFS(_user, node.leftChild);
    }

    /**
     * @notice Get next available placement position (DFS)
     */
    function getNextPlacementPosition(address _sponsor) 
        external 
        view 
        returns (
            address parentAddress,
            bool isLeft,
            uint256 treeDepth
        ) 
    {
        (parentAddress, isLeft, treeDepth) = _findDFSPosition(_sponsor, 0);
    }

    /**
     * @notice Internal function to find DFS placement position
     */
    function _findDFSPosition(address _node, uint256 _depth) 
        internal 
        view 
        returns (address parent, bool isLeft, uint256 depth) 
    {
        BinaryNode memory node = binaryTree[_node];

        // Left empty - place there
        if (node.leftChild == address(0)) {
            return (_node, true, _depth);
        }

        // Right empty - place there
        if (node.rightChild == address(0)) {
            return (_node, false, _depth);
        }

        // Both filled - recurse to left (DFS)
        return _findDFSPosition(node.leftChild, _depth + 1);
    }

    function _checkAndMarkEligibility(address _sponsor) internal {
        BinaryNode storage node = binaryTree[_sponsor];
        
        if (
            !node.hasAchievedEligibility &&
            node.leftChild != address(0) &&
            node.rightChild != address(0)
        ) {
            node.hasAchievedEligibility = true;
            emit EligibilityAchieved(_sponsor, block.timestamp);
        }
    }

    // =====================================================================
    // Team-Wide Binary Matching with Spillover
    // =====================================================================

    /**
     * @notice Process transaction for team-wide matching
     * Formula: (Joining Amount × 20%) ÷ Matched Pairs = Per Pair Amount
     * Counts entire team (left/right), calculates matched pairs
     * Distributes 100% of commission equally among matched pairs
     */
    function processTeamTransaction(
        address _user,
        uint256 _leftVolume,
        uint256 _rightVolume
    ) external nonReentrant {
        require(isRegistered[_user], "User not registered");
        require(binaryTree[_user].hasAchievedEligibility, "Not lifetime eligible");

        // Pull USDT from user
        uint256 totalVolume = _leftVolume + _rightVolume;
        require(totalVolume >= 10 * 10**6, "Minimum 10 USDT");
        usdt.safeTransferFrom(msg.sender, address(this), totalVolume);

        // Count team members
        uint256 leftCount = _countTeamMembers(binaryTree[_user].leftChild, true);
        uint256 rightCount = _countTeamMembers(binaryTree[_user].rightChild, false);

        // Add spillover from previous cycle
        BinaryNode storage node = binaryTree[_user];
        if (node.carryForwardIsLeft) {
            _leftVolume += node.spilloverBalance;
        } else {
            _rightVolume += node.spilloverBalance;
        }
        node.spilloverBalance = 0;

        // Calculate team matching
        TeamMatchingData memory matchData = _calculateTeamMatching(
            leftCount,
            rightCount,
            _leftVolume,
            _rightVolume
        );

        // Distribute commission
        if (matchData.matchedPairs > 0) {
            // 100% of commission distributed evenly among pairs
            // Formula: Total Commission ÷ Matched Pairs = Per Pair Amount
            // Each pair: User gets half, Sponsor gets half
            uint256 perPair = matchData.totalCommission / matchData.matchedPairs;
            uint256 userShare = perPair / 2;
            uint256 sponsorShare = perPair / 2;
            
            binaryCommissionBalance[_user] += userShare;
            binaryCommissionBalance[binaryTree[_user].sponsor] += sponsorShare;

            node.binaryIncome += matchData.totalCommission;
            node.totalMatchesProcessed++;
            node.lastMatchTimestamp = block.timestamp;
            totalBinaryCommissionsDistributed += matchData.totalCommission;

            emit TeamMatchProcessed(
                _user,
                leftCount,
                rightCount,
                matchData.matchedPairs,
                matchData.totalCommission,
                0,
                block.timestamp
            );
        }
    }

    /**
     * @notice Count entire team members recursively
     */
    function _countTeamMembers(address _root, bool _isLeft) internal view returns (uint256) {
        if (_root == address(0)) return 0;
        
        BinaryNode memory node = binaryTree[_root];
        uint256 count = 1; // Count self
        count += _countTeamMembers(node.leftChild, true);
        count += _countTeamMembers(node.rightChild, false);
        return count;
    }

    /**
     * @notice Calculate team-wide matching
     * Formula: (Total Volume × Commission%) ÷ Matched Pairs = Per Pair Amount
     * Matched Pairs = min(leftTeamCount, rightTeamCount)
     */
    function _calculateTeamMatching(
        uint256 _leftCount,
        uint256 _rightCount,
        uint256 _leftVolume,
        uint256 _rightVolume
    ) internal view returns (TeamMatchingData memory) {
        TeamMatchingData memory data;

        // Matched pairs = min(leftCount, rightCount)
        data.leftTeamCount = _leftCount;
        data.rightTeamCount = _rightCount;
        data.leftTeamVolume = _leftVolume;
        data.rightTeamVolume = _rightVolume;
        data.matchedPairs = _leftCount < _rightCount ? _leftCount : _rightCount;

        // Calculate total matched volume
        if (data.matchedPairs > 0) {
            // Per-pair volume from each side
            uint256 leftPerPair = _leftVolume / _leftCount;
            uint256 rightPerPair = _rightVolume / _rightCount;
            
            // Matched volume: minimum per-pair amount × matched pairs
            uint256 minPerPair = leftPerPair < rightPerPair ? leftPerPair : rightPerPair;
            data.totalMatchedVolume = data.matchedPairs * minPerPair;
            
            // Calculate total commission
            // Formula: Total Volume × 20% (binaryCommissionPercent)
            data.totalCommission = (data.totalMatchedVolume * binaryCommissionPercent) / 100;
            
            // 100% distributed (no carry forward)
            data.distributedCommission = data.totalCommission;
            data.accumulatedCommission = 0;
            data.carryForwardVolume = 0;
        }

        return data;
    }

    /**
     * @notice Claim binary commission
     */
    function claimBinaryCommission() external nonReentrant {
        uint256 amount = binaryCommissionBalance[msg.sender];
        require(amount > 0, "No commission to claim");

        binaryCommissionBalance[msg.sender] = 0;
        usdt.safeTransfer(msg.sender, amount);

        emit BinaryCommissionClaimed(msg.sender, amount, block.timestamp);
    }

    // =====================================================================
    // View Functions
    // =====================================================================

    function getBinaryNode(address _user) external view returns (BinaryNode memory) {
        return binaryTree[_user];
    }

    function hasLifetimeEligibility(address _user) external view returns (bool) {
        return binaryTree[_user].hasAchievedEligibility;
    }

    function getTeamCounts(address _user) 
        external 
        view 
        returns (uint256 leftCount, uint256 rightCount) 
    {
        BinaryNode memory node = binaryTree[_user];
        leftCount = _countTeamMembers(node.leftChild, true);
        rightCount = _countTeamMembers(node.rightChild, false);
    }

    function getCommissionBalance(address _user) external view returns (uint256) {
        return binaryCommissionBalance[_user];
    }

    function getSpilloverBalance(address _user) external view returns (uint256) {
        return binaryTree[_user].spilloverBalance;
    }
}
