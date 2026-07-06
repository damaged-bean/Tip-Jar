/**
 * TipJar contract — deployed on Sepolia.
 * Replace CONTRACT_ADDRESS with your actual deployed address.
 *
 * Matching Solidity (reference):
 * ─────────────────────────────
 * // SPDX-License-Identifier: MIT
 * pragma solidity ^0.8.20;
 * contract TipJar {
 *   struct Tip { address tipper; uint256 amount; string note; uint256 timestamp; }
 *   address public owner;
 *   uint256 public totalRaised;
 *   Tip[] private _tips;
 *   constructor() { owner = msg.sender; }
 *   function tip(string calldata note) external payable {
 *     require(msg.value > 0, "Send ETH");
 *     _tips.push(Tip(msg.sender, msg.value, note, block.timestamp));
 *     totalRaised += msg.value;
 *   }
 *   function getTips() external view returns (Tip[] memory) { return _tips; }
 *   function withdraw() external {
 *     require(msg.sender == owner, "Not owner");
 *     payable(owner).transfer(address(this).balance);
 *   }
 * }
 */

export const CONTRACT_ADDRESS =
  '0x1aded53CDB7F2520276a722f979a3E8147731387' as `0x${string}`

export const TIP_JAR_ABI = [
    {
      "inputs": [],
      "stateMutability": "nonpayable",
      "type": "constructor"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "address",
          "name": "from",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "amount",
          "type": "uint256"
        },
        {
          "indexed": false,
          "internalType": "string",
          "name": "note",
          "type": "string"
        }
      ],
      "name": "Tipped",
      "type": "event"
    },
    {
      "inputs": [],
      "name": "getTips",
      "outputs": [
        {
          "components": [
            {
              "internalType": "address",
              "name": "from",
              "type": "address"
            },
            {
              "internalType": "uint256",
              "name": "amount",
              "type": "uint256"
            },
            {
              "internalType": "string",
              "name": "note",
              "type": "string"
            },
            {
              "internalType": "uint256",
              "name": "timestamp",
              "type": "uint256"
            }
          ],
          "internalType": "struct TipJar.Tip[]",
          "name": "",
          "type": "tuple[]"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "owner",
      "outputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "string",
          "name": "note",
          "type": "string"
        }
      ],
      "name": "tip",
      "outputs": [],
      "stateMutability": "payable",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "totalRaised",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "withdraw",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    }
  ] as const
