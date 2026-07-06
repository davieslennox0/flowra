// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract HandleRegistry {
    mapping(bytes32 => address) public handles;
    mapping(address => string) public addressToHandle;

    event HandleRegistered(string handle, address owner);

    function register(string calldata handle) external {
        bytes32 key = keccak256(abi.encodePacked(handle));
        require(handles[key] == address(0), "Handle taken");
        handles[key] = msg.sender;
        addressToHandle[msg.sender] = handle;
        emit HandleRegistered(handle, msg.sender);
    }

    function resolve(string calldata handle) external view returns (address) {
        return handles[keccak256(abi.encodePacked(handle))];
    }
}
