// Offline verification primitive; not a deployed webhook.
export async function verifySignature(body: Uint8Array, header: string | null, secret: string): Promise<boolean> {
  if (!secret || !header || !/^sha256=[0-9a-f]{64}$/.test(header) || body.byteLength > 262144) return false;
  const signature = Uint8Array.from(header.slice(7).match(/../g)!, x => parseInt(x,16));
  const key = await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["verify"]);
  return crypto.subtle.verify("HMAC",key,signature,body);
}
