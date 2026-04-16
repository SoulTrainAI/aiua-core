# Encryption

Aiua uses two layers of AES-256-GCM encryption depending on where the
data lives.

## Layer 1: Client-side Vault (private journal)

When a user opts their journal into the Vault, every entry is
encrypted in the browser before it leaves the device. The server only
sees ciphertext.

- **Algorithm**: AES-256-GCM, 12-byte IV per entry.
- **Key derivation**: PBKDF2-SHA256 over
  `(email.toLowerCase() + ':' + passphrase)` with a 32-byte
  per-account salt, **600,000 iterations** (OWASP 2023 minimum).
- **Passphrase**: never leaves the browser tab. The server stores
  only the salt, an encrypted sentinel string ("vault-test-ok") for
  passphrase verification, and an optional plaintext hint.
- **Recovery**: if the user forgets the passphrase, their vaulted
  entries are permanently unrecoverable by anyone, including Aiua.
  This is the security property; it is not a bug.

Implementation: [`src/encryption/vault-client.js`](../src/encryption/vault-client.js).

### How users can verify their data is encrypted

1. Sign in, open DevTools Network tab.
2. Open a Vault entry. Observe that the Supabase response for the
   `contributions` row contains `content_encrypted` (base64 ciphertext)
   and `encryption_iv` (base64 IV), and that `content` is `null`.
3. Sign out. Sign back in with the wrong passphrase. Observe that
   the browser fails to decrypt and the plaintext never appears.

## Layer 2: Server-side premium dataset fields

When a qualifying contribution is shared and included in the public
dataset, the **sanitized** text is published in the clear but certain
sensitive metadata fields are stored under AES-256-GCM encryption so
that only credentialed researchers (or anyone after the Dead Man's
Switch fires) can read them.

- **Algorithm**: AES-256-GCM, 16-byte IV, 128-bit GCM auth tag.
- **Key source**: environment variable `DATASET_MASTER_KEY` on the
  platform (32 random bytes, 64 hex chars).
- **Envelope**: `ENC:AES256GCM:<iv_hex>:<tag_hex>:<ciphertext_base64>`.
- **Escrow**: the master key is escrowed under a passphrase using
  PBKDF2-SHA512 at 100,000 iterations. The escrow blob is the payload
  the Dead Man's Switch publishes.

Implementation: [`src/encryption/dataset-encryption.js`](../src/encryption/dataset-encryption.js).

## Key rotation

- **Vault keys** rotate whenever the user changes their passphrase.
  Old ciphertext is re-encrypted under the new key during the change.
- **Dataset master keys** are per-era (currently `private_beta`,
  planned `alpha`). At era transitions the previous era's key is
  preserved so prior rows remain decryptable; no re-encryption
  happens.

## What is NOT encrypted

- The prompt text (it is public anyway).
- The sanitized content (it is intentionally published for researchers).
- The per-dimension score values and total score.
- Provenance metadata (word count, voice_used, time_on_page, etc).

See [`docs/dataset-spec.md`](./dataset-spec.md) for the full field
list and which ones are in which category.
