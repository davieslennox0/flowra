// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

// Interface for lending protocol (Aave V3 or Compound V3)
// If no lending protocol on Arc yet, use mock yield logic below
interface ILendingPool {
    function supply(address asset, uint256 amount, address onBehalfOf, uint16 referralCode) external;
    function withdraw(address asset, uint256 amount, address to) external returns (uint256);
    function getReserveData(address asset) external view returns (uint256 liquidityRate);
}

contract FlowraSavings {
    IERC20 public immutable usdc;
    ILendingPool public immutable lendingPool;

    mapping(address => uint256) public principal;   // user => amount deposited
    mapping(address => uint256) public depositTime; // user => timestamp of deposit

    // Fallback: mock APY in basis points (420 = 4.20%) if no live lending pool
    uint256 public mockAPY = 420;
    bool public useMockYield;

    event Deposited(address indexed user, uint256 amount);
    event Withdrawn(address indexed user, uint256 amount);

    constructor(address _usdc, address _lendingPool, bool _useMockYield) {
        usdc = IERC20(_usdc);
        lendingPool = ILendingPool(_lendingPool);
        useMockYield = _useMockYield;
    }

    function deposit(uint256 amount) external {
        usdc.transferFrom(msg.sender, address(this), amount);
        principal[msg.sender] += amount;
        depositTime[msg.sender] = block.timestamp;

        if (!useMockYield) {
            usdc.approve(address(lendingPool), amount);
            lendingPool.supply(address(usdc), amount, address(this), 0);
        }

        emit Deposited(msg.sender, amount);
    }

    function withdraw(uint256 amount) external {
        require(principal[msg.sender] >= amount, "Insufficient balance");
        principal[msg.sender] -= amount;

        if (!useMockYield) {
            lendingPool.withdraw(address(usdc), amount, msg.sender);
        } else {
            usdc.transfer(msg.sender, amount);
        }

        emit Withdrawn(msg.sender, amount);
    }

    // Returns estimated earned yield for mock mode
    function earnedYield(address user) external view returns (uint256) {
        if (!useMockYield) return 0; // real yield tracked by lending protocol
        uint256 elapsed = block.timestamp - depositTime[user];
        uint256 yearly = (principal[user] * mockAPY) / 10000;
        return (yearly * elapsed) / 365 days;
    }
}
