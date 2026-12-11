// src/lib/auth.ts
export const COOKIE_NAME = "estimation_session";

export type SessionPayload = {
  sub: string;
  username: string;
  iat: number;
};

const enc = new TextEncoder();

function b64urlDecode(str: string) {
  const pad = str.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(pad), (c) => c.charCodeAt(0));
}

function b64urlEncode(buf: ArrayBuffer) {
  return btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

// 1. Edge-compatible HMAC (Middleware ke liye)
async function hmac(secret: string, data: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  return b64urlEncode(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

// 2. Verify Token (Middleware verify karega)
export async function verifyToken(token: string): Promise<SessionPayload | null> {
  const [data, sig] = token.split(".");
  if (!data || !sig) return null;

  const expected = await hmac(process.env.AUTH_SECRET!, data);
  if (expected.length !== sig.length) return null;

  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ sig.charCodeAt(i);
  }
  if (diff !== 0) return null;

  try {
    return JSON.parse(new TextDecoder().decode(b64urlDecode(data)));
  } catch {
    return null;
  }
}

// 3. Sign Token (Login API ke liye - Node.js compatible)
import { createHmac } from "crypto";

export function signToken(payload: object) {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", process.env.AUTH_SECRET!)
    .update(data)
    .digest("base64url");
  return `${data}.${sig}`;
}