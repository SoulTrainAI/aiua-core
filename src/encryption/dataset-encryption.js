// Server-side premium-field encryption for the Aiua Archive.
//
// Extracted from the Aiua platform (refreshed 2026-05-13). This module
// encrypts sensitive metadata fields that are published alongside the
// open dataset (e.g. the sanitized original, fine-grained location,
// demographic overlays) so they are stored on Arweave but only readable
// by researchers holding the master key. The Dead Man's Switch
// (src/dead-mans-switch/) publishes this key on Cardano + Arweave if
// the platform stops anchoring for 365 days, so the encryption is
// intentionally recoverable by anyone in the long run.
//
// Envelope format:
//   ENC:AES256GCM:<iv_hex>:<tag_hex>:<ciphertext_base64>
//
// Master key source: environment variable DATASET_MASTER_KEY (64 hex
// chars, 32 bytes). The key is escrowed via PBKDF2-SHA512 @ 100,000
// iterations for the Dead Man's Switch publication payload.

import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;

function getMasterKey() {
  const key = process.env.DATASET_MASTER_KEY;
  if (!key || key.length !== 64) {
    throw new Error('DATASET_MASTER_KEY must be 64 hex characters (32 bytes)');
  }
  return Buffer.from(key, 'hex');
}

/**
 * Encrypt a JSON-serializable object into the envelope format.
 * @param {object} data
 * @returns {string} "ENC:AES256GCM:<iv>:<tag>:<ciphertext>"
 */
export function encryptPremiumFields(data) {
  const key = getMasterKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  const plaintext = JSON.stringify(data);
  let encrypted = cipher.update(plaintext, 'utf8', 'base64');
  encrypted += cipher.final('base64');
  const tag = cipher.getAuthTag();

  return `ENC:AES256GCM:${iv.toString('hex')}:${tag.toString('hex')}:${encrypted}`;
}

/**
 * Decrypt a premium-field string. Throws on malformed input or auth
 * tag mismatch.
 * @param {string} encryptedString envelope produced by encryptPremiumFields
 * @returns {object} the original JSON object
 */
export function decryptPremiumFields(encryptedString) {
  if (!encryptedString || !encryptedString.startsWith('ENC:AES256GCM:')) {
    throw new Error('Invalid encrypted format');
  }

  const key = getMasterKey();
  const parts = encryptedString.split(':');
  const iv = Buffer.from(parts[2], 'hex');
  const tag = Buffer.from(parts[3], 'hex');
  const ciphertext = parts[4];

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);

  let decrypted = decipher.update(ciphertext, 'base64', 'utf8');
  decrypted += decipher.final('utf8');

  return JSON.parse(decrypted);
}

/** Generate a fresh 32-byte master key as 64 hex chars. */
export function generateMasterKey() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Escrow the master key under a passphrase for Dead Man's Switch
 * publication. Uses PBKDF2-SHA512 @ 100,000 iterations, AES-256-GCM.
 */
export function escrowMasterKey(masterKeyHex, passphrase) {
  const salt = crypto.randomBytes(32);
  const derivedKey = crypto.pbkdf2Sync(passphrase, salt, 100000, 32, 'sha512');
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, derivedKey, iv);

  let encrypted = cipher.update(masterKeyHex, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const tag = cipher.getAuthTag();

  return {
    salt: salt.toString('hex'),
    iv: iv.toString('hex'),
    tag: tag.toString('hex'),
    ciphertext: encrypted,
    algorithm: 'aes-256-gcm',
    kdf: 'pbkdf2-sha512-100000',
  };
}

/** Recover the master key from an escrow payload + passphrase. */
export function recoverMasterKey(escrowData, passphrase) {
  const salt = Buffer.from(escrowData.salt, 'hex');
  const derivedKey = crypto.pbkdf2Sync(passphrase, salt, 100000, 32, 'sha512');
  const iv = Buffer.from(escrowData.iv, 'hex');
  const tag = Buffer.from(escrowData.tag, 'hex');

  const decipher = crypto.createDecipheriv(ALGORITHM, derivedKey, iv);
  decipher.setAuthTag(tag);

  let decrypted = decipher.update(escrowData.ciphertext, 'hex', 'utf8');
  decrypted += decipher.final('utf8');

  return decrypted;
}
