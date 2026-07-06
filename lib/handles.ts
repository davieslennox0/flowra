const apiUrl = process.env.EXPO_PUBLIC_API_URL || "http://localhost:8001";

export interface ResolvedHandle {
  handle: string;
  address: string;
}

// Resolves against the FastAPI cache (backend/routes/handles.py) for instant
// lookups; the on-chain HandleRegistry remains the source of truth and is
// what PaymentRouter.send() actually checks at transfer time.
export async function resolveHandle(handle: string): Promise<ResolvedHandle | null> {
  const clean = handle.replace(/^@/, "").trim();
  if (!clean) return null;
  const res = await fetch(`${apiUrl}/handles/resolve/${clean}`);
  if (!res.ok) return null;
  const { address } = await res.json();
  return { handle: clean, address };
}

export async function registerHandle(handle: string, address: string): Promise<void> {
  const res = await fetch(`${apiUrl}/handles/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ handle: handle.replace(/^@/, ""), address }),
  });
  if (!res.ok) throw new Error("Handle registration failed");
}
