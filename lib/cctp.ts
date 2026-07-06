import { encodeFunctionData, parseAbi, type Address, type WalletClient } from "viem";

// Circle CCTP bridge: burn USDC on the source chain, mint on Arc.
// TokenMessenger / MessageTransmitter addresses + Arc's CCTP domain must be
// fetched from Circle's CCTP docs before this can run against real contracts.
const TOKEN_MESSENGER_ADDRESS = process.env.EXPO_PUBLIC_CCTP_TOKEN_MESSENGER_ADDRESS as Address | undefined;
const ARC_DOMAIN = Number(process.env.EXPO_PUBLIC_CCTP_ARC_DOMAIN || 0);

const TOKEN_MESSENGER_ABI = parseAbi([
  "function depositForBurn(uint256 amount, uint32 destinationDomain, bytes32 mintRecipient, address burnToken) returns (uint64)",
]);

const MESSAGE_TRANSMITTER_ABI = parseAbi(["function receiveMessage(bytes message, bytes attestation) returns (bool)"]);

function addressToBytes32(address: Address): `0x${string}` {
  return `0x${"0".repeat(24)}${address.slice(2)}` as `0x${string}`;
}

export async function bridgeToArc(
  amount: bigint,
  sourceUsdcAddress: Address,
  recipient: Address,
  walletClient: WalletClient
): Promise<`0x${string}`> {
  if (!TOKEN_MESSENGER_ADDRESS || !ARC_DOMAIN) {
    throw new Error("CCTP TokenMessenger address / Arc domain not configured — fetch from Circle CCTP docs");
  }

  // 1. Approve TokenMessenger to spend USDC (call site handles the ERC20 approve)
  // 2. Burn on source chain via depositForBurn
  const data = encodeFunctionData({
    abi: TOKEN_MESSENGER_ABI,
    functionName: "depositForBurn",
    args: [amount, ARC_DOMAIN, addressToBytes32(recipient), sourceUsdcAddress],
  });

  const account = walletClient.account;
  if (!account) throw new Error("Wallet client has no account");

  return walletClient.sendTransaction({
    account,
    chain: walletClient.chain,
    to: TOKEN_MESSENGER_ADDRESS,
    data,
  });
}

// 3. Fetch attestation from Circle's Iris API, then 4. call
// MessageTransmitter.receiveMessage on Arc with (message, attestation).
// Left as a backend job (backend/routes) since it needs to poll Circle's
// attestation service until status === "complete".
export const MessageTransmitterAbi = MESSAGE_TRANSMITTER_ABI;
