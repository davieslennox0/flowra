import type { Address } from "viem";

export const HANDLE_REGISTRY_ADDRESS = (process.env.EXPO_PUBLIC_HANDLE_REGISTRY_ADDRESS ||
  "0x0000000000000000000000000000000000000000") as Address;
export const PAYMENT_ROUTER_ADDRESS = (process.env.EXPO_PUBLIC_PAYMENT_ROUTER_ADDRESS ||
  "0x0000000000000000000000000000000000000000") as Address;
export const SAVINGS_ADDRESS = (process.env.EXPO_PUBLIC_SAVINGS_ADDRESS ||
  "0x0000000000000000000000000000000000000000") as Address;
export const USDC_ADDRESS = (process.env.EXPO_PUBLIC_USDC_ADDRESS ||
  "0x0000000000000000000000000000000000000000") as Address;

export const ERC20_ABI = [
  {
    type: "function",
    name: "approve",
    inputs: [
      { name: "spender", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [{ type: "bool" }],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "balanceOf",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
  },
] as const;

export const HANDLE_REGISTRY_ABI = [
  {
    type: "function",
    name: "register",
    inputs: [{ name: "handle", type: "string" }],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "resolve",
    inputs: [{ name: "handle", type: "string" }],
    outputs: [{ type: "address" }],
    stateMutability: "view",
  },
] as const;

export const PAYMENT_ROUTER_ABI = [
  {
    type: "function",
    name: "send",
    inputs: [
      { name: "toHandle", type: "string" },
      { name: "amount", type: "uint256" },
      { name: "blobId", type: "bytes32" },
      { name: "note", type: "string" },
      { name: "encrypted", type: "bool" },
    ],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "event",
    name: "Payment",
    inputs: [
      { name: "sender", type: "address", indexed: true },
      { name: "recipient", type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
      { name: "blobId", type: "bytes32", indexed: false },
      { name: "note", type: "string", indexed: false },
      { name: "encrypted", type: "bool", indexed: false },
    ],
  },
] as const;

export const SAVINGS_ABI = [
  {
    type: "function",
    name: "deposit",
    inputs: [{ name: "amount", type: "uint256" }],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "withdraw",
    inputs: [{ name: "amount", type: "uint256" }],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "principal",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "earnedYield",
    inputs: [{ name: "user", type: "address" }],
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "mockAPY",
    inputs: [],
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
  },
] as const;
