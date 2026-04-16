// Aiua Vault — client-side journal encryption.
//
// Extracted from the Aiua platform (version 2026-04-15). Runs in the user's
// browser using the Web Crypto API. The passphrase never leaves the tab:
// we derive a key from (email + passphrase + salt), encrypt with
// AES-256-GCM, and send only ciphertext + iv to the server. Plaintext is
// never persisted server-side.
//
// Key derivation:  PBKDF2-SHA256, 600,000 iterations (OWASP 2023 minimum).
// Salt:            32 random bytes per account, stored server-side.
// Cipher:          AES-256-GCM with a fresh 12-byte IV per encryption.
// Integrity check: a known plaintext ("vault-test-ok") is encrypted at
//                  setup and decrypted on unlock; if the result matches,
//                  the passphrase is correct.

const TEST_STRING = 'vault-test-ok';
const PBKDF2_ITERATIONS = 600000;

function assertBrowser() {
  if (typeof window === 'undefined' || !window.crypto?.subtle) {
    throw new Error('Vault requires a modern browser with Web Crypto support');
  }
}

/** ArrayBuffer / Uint8Array -> base64 */
function bufferToBase64(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

/** base64 -> Uint8Array */
function base64ToBuffer(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/**
 * Derive an AES-256-GCM key from (email, passphrase, salt).
 * @param {string} email
 * @param {string} passphrase
 * @param {string} saltBase64 server-stored salt
 * @returns {Promise<CryptoKey>}
 */
export async function deriveKey(email, passphrase, saltBase64) {
  assertBrowser();
  const encoder = new TextEncoder();
  const salt = base64ToBuffer(saltBase64);
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode((email || '').toLowerCase() + ':' + (passphrase || '')),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

/** Generate a new base64-encoded 32-byte salt. */
export function generateSalt() {
  assertBrowser();
  const salt = crypto.getRandomValues(new Uint8Array(32));
  return bufferToBase64(salt);
}

/**
 * Encrypt UTF-8 text with the derived key.
 * @returns {Promise<{ ciphertext: string, iv: string }>} both base64
 */
export async function encryptText(key, plaintext) {
  assertBrowser();
  const encoder = new TextEncoder();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoder.encode(plaintext || ''),
  );
  return {
    ciphertext: bufferToBase64(new Uint8Array(encrypted)),
    iv: bufferToBase64(iv),
  };
}

/** Decrypt ciphertext with the derived key. Throws if the key is wrong. */
export async function decryptText(key, ciphertextBase64, ivBase64) {
  assertBrowser();
  const decoder = new TextDecoder();
  const ciphertext = base64ToBuffer(ciphertextBase64);
  const iv = base64ToBuffer(ivBase64);
  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    ciphertext,
  );
  return decoder.decode(decrypted);
}

/**
 * Try to unlock with the given passphrase. Returns the derived CryptoKey
 * on success or null on any failure (wrong passphrase, corrupt data).
 */
export async function tryUnlock(email, passphrase, saltBase64, testCiphertext, testIv) {
  try {
    const key = await deriveKey(email, passphrase, saltBase64);
    const result = await decryptText(key, testCiphertext, testIv);
    return result === TEST_STRING ? key : null;
  } catch {
    return null;
  }
}

/**
 * Build the payload needed to set up a new Vault: a fresh salt, an
 * encryption of the sentinel string, and the derived key (held in memory
 * by the caller). Server persists { salt, testCiphertext, testIv } plus
 * an optional hint.
 */
export async function buildSetupPayload(email, passphrase, hint) {
  const salt = generateSalt();
  const key = await deriveKey(email, passphrase, salt);
  const { ciphertext, iv } = await encryptText(key, TEST_STRING);
  return {
    key,
    payload: { salt, hint: hint || '', testCiphertext: ciphertext, testIv: iv },
  };
}
