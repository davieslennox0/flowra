// Seal SDK (@mysten/seal) is a Sui-ecosystem access-control encryption
// layer, not just a client-side encrypt/decrypt call. Decrypting requires:
//  - a SuiClient (separate from Arc's EVM client in lib/arc.ts)
//  - a Move package deployed on Sui exposing `seal_approve*` functions that
//    gate which identities may decrypt
//  - a SessionKey + signed transaction bytes calling that function
// None of that exists yet for Flowra (no Move package, no Sui wallet flow).
// This is left as a documented gap rather than a fake working integration —
// see https://docs.walrus.site and the Seal SDK docs before building it out.

export async function sealEncrypt(_plaintext: string): Promise<Uint8Array> {
  throw new Error(
    "Seal encryption is not wired up yet — requires a Sui Move package + SessionKey, see lib/seal.ts"
  );
}

export async function sealDecrypt(_ciphertext: Uint8Array): Promise<string> {
  throw new Error(
    "Seal decryption is not wired up yet — requires a Sui Move package + SessionKey, see lib/seal.ts"
  );
}
