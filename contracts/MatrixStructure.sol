// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/**
 * @title Matrix Structure - 5-Level BFS Placement
 * @notice Global unlimited matrix with BFS breadth-first placement
 * - 3 children per node (left, middle, right)
 * - 5-level commission distribution (10% per level = 50% total)
 * - First available spot filling
 */
contract MatrixStructure is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    IERC20 public usdt;
    uint256 public matrixCommissionPercent = 50;

    struct MatrixNode {
        address sponsor;
        address[3] children; // [left, middle, right]
        uint256 level;
        uint256 position;
        uint256 matrixIncome;
        uint256 joinedAt;
    }

    struct MatrixCommissionData {
        uint256 level1Amount;
        uint256 level2Amount;
        uint256 level3Amount;
        uint256 level4Amount;
        uint256 level5Amount;
        uint256 totalAmount;
    }

    mapping(address => MatrixNode) public matrixTree;
    mapping(address => bool) public isRegistered;
    mapping(address => uint256) public matrixCommissionBalance;
    mapping(address => uint256) public matrixDownlineCount;

    uint256 public totalMatrixCommissionsDistributed;
    address public rootUser;

    event UserPlacedInMatrix(
        address indexed user,
        address indexed sponsor,
        uint256 level,
        uint256 position,
        uint256 childPosition,
        uint256 timestamp
    );

    event MatrixCommissionDistributed(
        address indexed user,
        uint256 totalAmount,
        uint256 level1,
        uint256 level2,
        uint256 level3,
        uint256 level4,
        uint256 level5,
        uint256 timestamp
    );

    event MatrixCommissionClaimed(
        address indexed user,
        uint256 amount,
        uint256 timestamp
    );

    constructor(address _usdt, address _rootUser) {
        require(_usdt != address(0), "Invalid USDT");
        require(_rootUser != address(0), "Invalid root user");
        usdt = IERC20(_usdt);
        rootUser = _rootUser;
        
        // Register root user
        matrixTree[_rootUser] = MatrixNode({
            sponsor: address(0),
            children: [address(0), address(0), address(0)],
            level: 1,
            position: 0,
            matrixIncome: 0,
            joinedAt: block.timestamp
        });
        isRegistered[_rootUser] = true;
    }

    /**
     * @notice Register user in matrix using BFS
     */
    function registerInMatrix(address _user, address _sponsor) external onlyOwner {
        require(_user != address(0) && _sponsor != address(0), "Invalid address");
        require(_user != _sponsor, "Cannot self-reference");
        require(isRegistered[_sponsor], "Sponsor not registered");
        require(!isRegistered[_user], "User already registered");

        (address parent, uint256 childPos, uint256 level, uint256 pos) = _findNextBFSPosition(_sponsor);

        MatrixNode storage sponsorNode = matrixTree[parent];
        sponsorNode.children[childPos] = _user;

        matrixTree[_user] = MatrixNode({
            sponsor: parent,
            children: [address(0), address(0), address(0)],
            level: level,
            position: pos,
            matrixIncome: 0,
            joinedAt: block.timestamp
        });

        isRegistered[_user] = true;

        emit UserPlacedInMatrix(_user, parent, level, pos, childPos, block.timestamp);
    }

    /**
     * @notice Find next available position using BFS
     */
    function _findNextBFSPosition(address _root) 
        internal 
        view 
        returns (address parent, uint256 childPos, uint256 level, uint256 position) 
    {
        MatrixNode memory node = matrixTree[_root];

        // Check all 3 positions
        for (uint256 i = 0; i < 3; i++) {
            if (node.children[i] == address(0)) {
                return (_root, i, node.level + 1, node.position * 3 + i);
            }
        }

        // All positions filled, recurse to children using BFS
        for (uint256 i = 0; i < 3; i++) {
            if (node.children[i] != address(0)) {
                (parent, childPos, level, position) = _findNextBFSPosition(node.children[i]);
                if (parent != address(0)) {
                    return (parent, childPos, level, position);
                }
            }
        }

        return (address(0), 0, 0, 0);
    }

    /**
     * @notice Process matrix transaction and distribute commissions
     */
    function processMatrixTransaction(address _user, uint256 _amount) 
        external 
        nonReentrant 
    {
        require(isRegistered[_user], "User not registered");
        require(_amount >= 10 * 10**6, "Minimum 10 USDT");

        // Pull USDT
        usdt.safeTransferFrom(msg.sender, address(this), _amount);

        // Get upline
        address[5] memory upline = _getMatrixUpline(_user);

        // Calculate and distribute commissions
        MatrixCommissionData memory commissionData = _calculateMatrixCommission(_amount);

        address[5] memory recipients = upline;
        uint256[5] memory amounts = [
            commissionData.level1Amount,
            commissionData.level2Amount,
            commissionData.level3Amount,
            commissionData.level4Amount,
            commissionData.level5Amount
        ];

        for (uint256 i = 0; i < 5; i++) {
            if (recipients[i] != address(0) && amounts[i] > 0) {
                matrixCommissionBalance[recipients[i]] += amounts[i];
                matrixTree[recipients[i]].matrixIncome += amounts[i];
            }
        }

        totalMatrixCommissionsDistributed += commissionData.totalAmount;

        emit MatrixCommissionDistributed(
            _user,
            commissionData.totalAmount,
            commissionData.level1Amount,
            commissionData.level2Amount,
            commissionData.level3Amount,
            commissionData.level4Amount,
            commissionData.level5Amount,
            block.timestamp
        );
    }

    /**
     * @notice Get user's upline (5 levels)
     */
    function _getMatrixUpline(address _user) 
        internal 
        view 
        returns (address[5] memory upline) 
    {
        address current = _user;
        for (uint256 i = 0; i < 5; i++) {
            MatrixNode memory node = matrixTree[current];
            if (node.sponsor == address(0)) break;
            upline[i] = node.sponsor;
            current = node.sponsor;
        }
        return upline;
    }

    /**
     * @notice Calculate 5-level matrix commission (10% per level = 50% total)
     */
    function _calculateMatrixCommission(uint256 _amount) 
        internal 
        view 
        returns (MatrixCommissionData memory) 
    {
        uint256 levelAmount = (_amount * 10) / 100; // 10% per level

        return MatrixCommissionData({
            level1Amount: levelAmount,
            level2Amount: levelAmount,
            level3Amount: levelAmount,
            level4Amount: levelAmount,
            level5Amount: levelAmount,
            totalAmount: levelAmount * 5
        });
    }

    /**
     * @notice Claim matrix commission
     */
    function claimMatrixCommission() external nonReentrant {
        uint256 amount = matrixCommissionBalance[msg.sender];
        require(amount > 0, "No commission to claim");

        matrixCommissionBalance[msg.sender] = 0;
        usdt.safeTransfer(msg.sender, amount);

        emit MatrixCommissionClaimed(msg.sender, amount, block.timestamp);
    }

    /**
     * @notice Get user's matrix node
     */
    function getMatrixNode(address _user) external view returns (MatrixNode memory) {
        return matrixTree[_user];
    }

    /**
     * @notice Get user's upline
     */
    function getMatrixUpline(address _user) 
        external 
        view 
        returns (address[5] memory) 
    {
        return _getMatrixUpline(_user);
    }

    /**
     * @notice Get commission balance
     */
    function getCommissionBalance(address _user) external view returns (uint256) {
        return matrixCommissionBalance[_user];
    }
}
