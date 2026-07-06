const apiUrl = process.env.EXPO_PUBLIC_API_URL || "http://localhost:8001";

// Uploads/fetches go through the FastAPI relay (backend/routes/walrus_relay.py)
// rather than hitting Walrus publisher/aggregator endpoints directly from the
// client, so the publisher URL never needs to be trusted by the app.
export async function walrusStore(blob: Uint8Array): Promise<string> {
  const res = await fetch(`${apiUrl}/walrus/store`, {
    method: "POST",
    headers: { "Content-Type": "application/octet-stream" },
    body: blob,
  });
  if (!res.ok) throw new Error("Walrus store failed");
  const { blobId } = await res.json();
  return blobId as string;
}

export async function walrusFetch(blobId: string): Promise<Uint8Array> {
  const res = await fetch(`${apiUrl}/walrus/fetch/${blobId}`);
  if (!res.ok) throw new Error("Walrus fetch failed");
  const buf = await res.arrayBuffer();
  return new Uint8Array(buf);
}
