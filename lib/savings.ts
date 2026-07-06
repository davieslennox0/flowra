import { getContract, type Address, type WalletClient } from "viem";
import { arcClient } from "./arc";
import { SAVINGS_ABI, SAVINGS_ADDRESS, USDC_ADDRESS, ERC20_ABI } from "./contracts";

async function approveUSDC(spender: Address, amount: bigint, walletClient: WalletClient) {
  const account = walletClient.account;
  if (!account) throw new Error("Wallet client has no account");
  const usdc = getContract({ address: USDC_ADDRESS, abi: ERC20_ABI, client: { wallet: walletClient } });
  return usdc.write.approve([spender, amount], { account, chain: walletClient.chain });
}

export async function depositSavings(amount: bigint, walletClient: WalletClient) {
  await approveUSDC(SAVINGS_ADDRESS, amount, walletClient);

  const account = walletClient.account;
  if (!account) throw new Error("Wallet client has no account");
  const savings = getContract({ address: SAVINGS_ADDRESS, abi: SAVINGS_ABI, client: { wallet: walletClient } });
  return savings.write.deposit([amount], { account, chain: walletClient.chain });
}

export async function withdrawSavings(amount: bigint, walletClient: WalletClient) {
  const account = walletClient.account;
  if (!account) throw new Error("Wallet client has no account");
  const savings = getContract({ address: SAVINGS_ADDRESS, abi: SAVINGS_ABI, client: { wallet: walletClient } });
  return savings.write.withdraw([amount], { account, chain: walletClient.chain });
}

export async function getSavingsBalance(address: Address): Promise<bigint> {
  const savings = getContract({ address: SAVINGS_ADDRESS, abi: SAVINGS_ABI, client: arcClient });
  return savings.read.principal([address]);
}

export async function getEarnedYield(address: Address): Promise<bigint> {
  const savings = getContract({ address: SAVINGS_ADDRESS, abi: SAVINGS_ABI, client: arcClient });
  return savings.read.earnedYield([address]);
}

export async function getApy(): Promise<number> {
  const apiUrl = process.env.EXPO_PUBLIC_API_URL || "http://localhost:8001";
  const res = await fetch(`${apiUrl}/savings/apy`);
  if (!res.ok) throw new Error("Failed to fetch APY");
  const { apy } = await res.json();
  return apy as number;
}
