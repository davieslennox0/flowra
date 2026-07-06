import { createPublicClient, http, type Chain } from "viem";

// Arc mainnet — chain id and RPC URL must be fetched from https://docs.arc.io
// before this app can talk to a real network. Falls back to a clearly-invalid
// placeholder so missing config fails loudly instead of silently.
const chainId = Number(process.env.EXPO_PUBLIC_ARC_CHAIN_ID || 0);
const rpcUrl = process.env.EXPO_PUBLIC_ARC_RPC_URL || "";

export const arc: Chain = {
  id: chainId,
  name: "Arc",
  nativeCurrency: { name: "USD Coin", symbol: "USDC", decimals: 6 },
  rpcUrls: {
    default: { http: [rpcUrl] },
  },
};

export const arcClient = createPublicClient({
  chain: arc,
  transport: http(rpcUrl),
});

export function isArcConfigured() {
  return chainId > 0 && rpcUrl.length > 0;
}
