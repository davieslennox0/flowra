import { Platform } from "react-native";

// Circle Programmable Wallets — user-controlled, no seed phrase ever shown.
// userToken / encryptionKey / challengeId come from the backend, which calls
// Circle's User-Controlled Wallets API with CIRCLE_API_KEY (server-side only,
// never bundled into the client).
export interface CircleAuthSession {
  userToken: string;
  encryptionKey: string;
  challengeId: string;
}

export async function startGoogleLogin(idToken: string): Promise<CircleAuthSession> {
  const apiUrl = process.env.EXPO_PUBLIC_API_URL || "http://localhost:8001";
  const res = await fetch(`${apiUrl}/auth/google`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
  });
  if (!res.ok) throw new Error("Google login failed");
  return res.json();
}

// W3SSdk is web-only today; native iOS/Android use Circle's mobile SDKs
// (not yet wired up — PWA is the primary deliverable).
export async function initCircleWallet(session: CircleAuthSession): Promise<void> {
  if (Platform.OS !== "web") {
    throw new Error("Circle wallet init is only wired up for web in this build");
  }
  const { W3SSdk } = await import("@circle-fin/w3s-pw-web-sdk");
  const sdk = new W3SSdk();
  sdk.setAuthentication({
    userToken: session.userToken,
    encryptionKey: session.encryptionKey,
  });
  await new Promise<void>((resolve, reject) => {
    sdk.execute(session.challengeId, (err: unknown) => {
      if (err) reject(err);
      else resolve();
    });
  });
}
