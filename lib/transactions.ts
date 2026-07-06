import type { Transaction } from "@/store/transactions";

const apiUrl = process.env.EXPO_PUBLIC_API_URL || "http://localhost:8001";

export async function fetchTransactions(address: string): Promise<Transaction[]> {
  const res = await fetch(`${apiUrl}/txns/${address}`);
  if (!res.ok) throw new Error("Failed to fetch transactions");
  return res.json();
}

interface RecordTransactionInput {
  senderAddress: string;
  recipientAddress: string;
  senderHandle: string;
  recipientHandle: string;
  amount: number;
  note: string;
  encrypted: boolean;
  blobId: string;
}

export async function recordTransaction(input: RecordTransactionInput): Promise<void> {
  const res = await fetch(`${apiUrl}/txns`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sender_address: input.senderAddress,
      recipient_address: input.recipientAddress,
      sender_handle: input.senderHandle,
      recipient_handle: input.recipientHandle,
      amount: input.amount,
      note: input.note,
      encrypted: input.encrypted,
      blob_id: input.blobId,
    }),
  });
  if (!res.ok) throw new Error("Failed to record transaction");
}
