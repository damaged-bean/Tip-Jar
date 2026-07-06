// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract TipJar {
    struct Tip { address from; uint256 amount; string note; uint256 timestamp; }
    address public owner;
    Tip[] private tips;
    uint256 public totalRaised;
    event Tipped(address indexed from, uint256 amount, string note);

    constructor() { owner = msg.sender; }
    function tip(string calldata note) external payable {
        require(msg.value > 0, "send ETH");
        require(bytes(note).length <= 200, "note too long");
        tips.push(Tip(msg.sender, msg.value, note, block.timestamp));
        totalRaised += msg.value;
        emit Tipped(msg.sender, msg.value, note);
    }
    function getTips() external view returns (Tip[] memory) { return tips; }
    function withdraw() external {
        require(msg.sender == owner, "not owner");
        uint256 bal = address(this).balance;
        require(bal > 0, "empty");
        (bool ok, ) = owner.call{value: bal}("");
        require(ok, "transfer failed");
    }
}