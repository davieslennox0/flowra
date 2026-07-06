import { sealEncrypt, sealDecrypt } from "./seal";
import { walrusStore, walrusFetch } from "./walrus";

export const ZERO_BLOB_ID = ("0x" + "0".repeat(64)) as `0x${string}`;

export interface PreparedPayment {
  blobId: `0x${string}`;
  note: string;
  encrypted: boolean;
}

export async function preparePayment(note: string, privacyOn: boolean): Promise<PreparedPayment> {
  if (!privacyOn) {
    return { blobId: ZERO_BLOB_ID, note, encrypted: false };
  }

  const encrypted = await sealEncrypt(note);
  const blobId = await walrusStore(encrypted);
  return { blobId: blobId as `0x${string}`, note: "", encrypted: true };
}

export async function decryptNote(blobId: string, encrypted: boolean): Promise<string | null> {
  if (!encrypted || blobId === ZERO_BLOB_ID) return null;
  const blob = await walrusFetch(blobId);
  return sealDecrypt(blob);
}
