// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

interface IHandleRegistry {
    function resolve(string calldata handle) external view returns (address);
}

contract PaymentRouter {
    IERC20 public immutable usdc;
    IHandleRegistry public immutable registry;

    event Payment(
        address indexed sender,
        address indexed recipient,
        uint256 amount,
        bytes32 blobId,
        string note,
        bool encrypted
    );

    constructor(address _usdc, address _registry) {
        usdc = IERC20(_usdc);
        registry = IHandleRegistry(_registry);
    }

    function send(
        string calldata toHandle,
        uint256 amount,
        bytes32 blobId,
        string calldata note,
        bool encrypted
    ) external {
        address recipient = registry.resolve(toHandle);
        require(recipient != address(0), "Handle not found");
        usdc.transferFrom(msg.sender, recipient, amount);
        emit Payment(msg.sender, recipient, amount, blobId, note, encrypted);
    }
}
