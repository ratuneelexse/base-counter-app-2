// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract TipJar {
    address public immutable OWNER;
    uint256 public totalTips;

    event TipSent(address indexed sender, uint256 amount, string message);
    event Withdrawn(address indexed recipient, uint256 amount);

    constructor() {
        OWNER = msg.sender;
    }

    function tip(string calldata message) external payable {
        require(msg.value > 0, "TipJar: empty tip");
        totalTips += msg.value;
        emit TipSent(msg.sender, msg.value, message);
    }

    function withdraw() external {
        require(msg.sender == OWNER, "TipJar: not owner");

        uint256 balance = address(this).balance;
        require(balance > 0, "TipJar: no balance");

        (bool success,) = OWNER.call{value: balance}("");
        require(success, "TipJar: withdraw failed");

        emit Withdrawn(OWNER, balance);
    }
}
