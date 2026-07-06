import type { Address } from "viem";
import { arcClient, isArcConfigured } from "./arc";
import { ERC20_ABI, USDC_ADDRESS } from "./contracts";

export async function getUsdcBalance(address: Address): Promise<number> {
  if (!isArcConfigured()) return 0;
  const raw = await arcClient.readContract({
    address: USDC_ADDRESS,
    abi: ERC20_ABI,
    functionName: "balanceOf",
    args: [address],
  });
  return Number(raw) / 1e6;
}
