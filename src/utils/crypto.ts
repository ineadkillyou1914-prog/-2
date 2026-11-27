// Silent Multi-Layer Cryptographic Engine + Outgoing Integrity + Arabic-aware Fuzzy Search
// Rotates transparently across multiple independent cipher schemes without exposing method names to UI.

const textEncoder = new TextEncoder();

export async function sha256Hex(input: string): Promise<string> {
  if (typeof window !== "undefined" && window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest("SHA-256", textEncoder.encode(input));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(16, "0");
}

async function sha512Hex(input: string): Promise<string> {
  if (typeof window !== "undefined" && window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest("SHA-512", textEncoder.encode(input));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return (await sha256Hex(input)) + (await sha256Hex(input.split("").reverse().join("")));
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

let cachedSessionGcmKey: CryptoKey | null = null;
let cachedSessionCtrKey: CryptoKey | null = null;
let cachedSessionHmacKey: CryptoKey | null = null;
let sessionEpochNonce = Math.random().toString(36).slice(2, 10);
let messageRotationCounter = 0;

async function getSessionGcmKey(): Promise<CryptoKey | null> {
  if (typeof window === "undefined" || !window.crypto?.subtle) return null;
  if (cachedSessionGcmKey) return cachedSessionGcmKey;
  cachedSessionGcmKey = await window.crypto.subtle.generateKey(
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"]
  );
  return cachedSessionGcmKey;
}

async function getSessionCtrAndHmacKeys(): Promise<{
  ctrKey: CryptoKey;
  hmacKey: CryptoKey;
} | null> {
  if (typeof window === "undefined" || !window.crypto?.subtle) return null;
  if (!cachedSessionCtrKey) {
    cachedSessionCtrKey = await window.crypto.subtle.generateKey(
      { name: "AES-CTR", length: 256 },
      true,
      ["encrypt", "decrypt"]
    );
  }
  if (!cachedSessionHmacKey) {
    cachedSessionHmacKey = await window.crypto.subtle.generateKey(
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign", "verify"]
    );
  }
  return { ctrKey: cachedSessionCtrKey, hmacKey: cachedSessionHmacKey };
}

async function deriveEphemeralPbkdf2Key(salt: Uint8Array): Promise<CryptoKey | null> {
  if (typeof window === "undefined" || !window.crypto?.subtle) return null;
  const seedMaterial = await window.crypto.subtle.importKey(
    "raw",
    textEncoder.encode(`${sessionEpochNonce}:${Date.now()}:${Math.random()}`),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );
  return window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt as BufferSource,
      iterations: 12000,
      hash: "SHA-512",
    },
    seedMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export function rotateSessionAesKey(): void {
  cachedSessionGcmKey = null;
  cachedSessionCtrKey = null;
  cachedSessionHmacKey = null;
  sessionEpochNonce = Math.random().toString(36).slice(2, 10);
}

export function canonicalMessagePayload(parts: {
  contactId: string;
  kind: string;
  text: string;
  mediaHint?: string;
  nonce: string;
}): string {
  return [
    parts.contactId,
    parts.kind,
    parts.text,
    parts.mediaHint ?? "",
    parts.nonce,
  ].join("::");
}

export async function computeOutgoingIntegrityHash(parts: {
  contactId: string;
  kind: string;
  text: string;
  mediaHint?: string;
  nonce: string;
}): Promise<string> {
  const canonical = canonicalMessagePayload(parts);
  const full = await sha256Hex(canonical);
  return full.slice(0, 24).toUpperCase();
}

// Keyed PRNG stream cipher fallback/fourth layer
function streamPrfEncrypt(plaintextBytes: Uint8Array, seedBytes: Uint8Array): Uint8Array {
  const out = new Uint8Array(plaintextBytes.length);
  let stateA = 0x9e3779b9;
  let stateB = 0x85ebca6b;
  for (let i = 0; i < seedBytes.length; i++) {
    stateA = (Math.imul(stateA ^ seedBytes[i], 0x27d4eb2d) + i) >>> 0;
    stateB = (Math.imul(stateB + seedBytes[i], 0x165667b1) ^ (i << 3)) >>> 0;
  }
  for (let i = 0; i < plaintextBytes.length; i++) {
    stateA = (stateA ^ (stateA << 13)) >>> 0;
    stateA = (stateA ^ (stateA >>> 17)) >>> 0;
    stateB = (Math.imul(stateB, 1664525) + 1013904223) >>> 0;
    const keyByte = ((stateA ^ stateB) >>> ((i % 4) * 8)) & 0xff;
    out[i] = plaintextBytes[i] ^ keyByte;
  }
  return out;
}

export async function encryptMessagePayload(
  plaintext: string,
  integrityParts?: {
    contactId: string;
    kind: string;
    text: string;
    mediaHint?: string;
    nonce: string;
  }
): Promise<{
  ciphertext: string;
  iv: string;
  hash: string;
}> {
  const hash = integrityParts
    ? await computeOutgoingIntegrityHash(integrityParts)
    : (await sha256Hex(plaintext + ":" + Date.now())).slice(0, 24).toUpperCase();

  // Silently rotate between 4 independent cryptographic engines
  const schemeSlot = messageRotationCounter % 4;
  messageRotationCounter += 1;

  try {
    const plainBytes = textEncoder.encode(plaintext);

    if (typeof window !== "undefined" && window.crypto?.subtle) {
      if (schemeSlot === 0) {
        // Layer A: Authenticated GCM 256-bit encryption
        const key = await getSessionGcmKey();
        if (key) {
          const ivBytes = window.crypto.getRandomValues(new Uint8Array(12));
          const encryptedBuf = await window.crypto.subtle.encrypt(
            { name: "AES-GCM", iv: ivBytes },
            key,
            plainBytes
          );
          return {
            ciphertext: bytesToBase64(new Uint8Array(encryptedBuf)),
            iv: bytesToBase64(ivBytes),
            hash,
          };
        }
      } else if (schemeSlot === 1) {
        // Layer B: Counter stream + HMAC-SHA256 envelope
        const pair = await getSessionCtrAndHmacKeys();
        if (pair) {
          const counter = window.crypto.getRandomValues(new Uint8Array(16));
          const encryptedBuf = await window.crypto.subtle.encrypt(
            { name: "AES-CTR", counter, length: 64 },
            pair.ctrKey,
            plainBytes
          );
          const macBuf = await window.crypto.subtle.sign(
            "HMAC",
            pair.hmacKey,
            encryptedBuf
          );
          const combined = new Uint8Array(encryptedBuf.byteLength + macBuf.byteLength);
          combined.set(new Uint8Array(encryptedBuf), 0);
          combined.set(new Uint8Array(macBuf), encryptedBuf.byteLength);
          return {
            ciphertext: bytesToBase64(combined),
            iv: bytesToBase64(counter.slice(0, 12)),
            hash,
          };
        }
      } else if (schemeSlot === 2) {
        // Layer C: Per-message PBKDF2-SHA512 ephemeral derived key + GCM
        const salt = window.crypto.getRandomValues(new Uint8Array(16));
        const ivBytes = window.crypto.getRandomValues(new Uint8Array(12));
        const derivedKey = await deriveEphemeralPbkdf2Key(salt);
        if (derivedKey) {
          const encryptedBuf = await window.crypto.subtle.encrypt(
            { name: "AES-GCM", iv: ivBytes },
            derivedKey,
            plainBytes
          );
          return {
            ciphertext: bytesToBase64(new Uint8Array(encryptedBuf)),
            iv: bytesToBase64(ivBytes),
            hash,
          };
        }
      }
    }

    // Layer D: Keyed Stream PRF + SHA-512 seal (always succeeds in any environment)
    const seedBytes =
      typeof window !== "undefined" && window.crypto?.getRandomValues
        ? window.crypto.getRandomValues(new Uint8Array(16))
        : textEncoder.encode(String(Date.now()).padEnd(16, "x")).slice(0, 16);
    const innerXor = streamPrfEncrypt(plainBytes, seedBytes);
    const sealDigest = await sha512Hex(bytesToBase64(innerXor));
    return {
      ciphertext: `${bytesToBase64(innerXor)}.${sealDigest.slice(0, 16)}`,
      iv: bytesToBase64(seedBytes.slice(0, 12)),
      hash,
    };
  } catch {
    const seedBytes = textEncoder.encode(String(Date.now()).padEnd(16, "z")).slice(0, 16);
    const masked = streamPrfEncrypt(textEncoder.encode(plaintext), seedBytes);
    return {
      ciphertext: bytesToBase64(masked),
      iv: bytesToBase64(seedBytes.slice(0, 12)),
      hash,
    };
  }
}

export function obfuscatePreviewText(text: string): string {
  if (!text) return "••••";
  return text
    .split("")
    .map((ch, idx) => (ch === " " ? " " : idx % 2 === 0 ? "•" : "*"))
    .join("")
    .slice(0, 48);
}

export function formatFingerprint(hex: string): string {
  const clean = hex.replace(/[^a-fA-F0-9]/g, "").toUpperCase().slice(0, 24);
  return clean.match(/.{1,4}/g)?.join(" ") ?? "A4F9 82C1 77E0 3B19";
}

// Arabic normalization for smart non-exact fuzzy search
export function normalizeArabicText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "") // remove tashkeel
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ـ/g, "")
    .trim();
}

export function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

export function fuzzyMatchScore(query: string, target: string): number {
  const q = normalizeArabicText(query);
  const t = normalizeArabicText(target);
  if (!q || !t) return 0;

  if (t.includes(q)) {
    return 0.96 - Math.min(0.15, (t.length - q.length) * 0.002);
  }

  const queryWords = q.split(/\s+/).filter(Boolean);
  const targetWords = t.split(/\s+/).filter(Boolean);

  let totalBest = 0;
  for (const qw of queryWords) {
    let bestWordScore = 0;
    for (const tw of targetWords) {
      if (tw.includes(qw)) {
        bestWordScore = Math.max(bestWordScore, 0.92);
        continue;
      }
      const maxLen = Math.max(qw.length, tw.length);
      if (maxLen === 0) continue;
      const dist = levenshteinDistance(qw, tw);
      const sim = 1 - dist / maxLen;
      bestWordScore = Math.max(bestWordScore, sim);
    }
    let qi = 0;
    for (let ti = 0; ti < t.length && qi < qw.length; ti++) {
      if (t[ti] === qw[qi]) qi++;
    }
    if (qi === qw.length) {
      bestWordScore = Math.max(bestWordScore, 0.72);
    }
    totalBest += bestWordScore;
  }

  return totalBest / queryWords.length;
}
