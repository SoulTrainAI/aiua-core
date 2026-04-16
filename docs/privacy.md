# Privacy Guarantees

Aiua's core promise is that **every contribution is private by default
and sharing is always an explicit choice**.

## The six guarantees

1. **Nothing leaves the browser without an explicit share**. Every
   reflection starts in the user's private journal. A dedicated share
   flow is the only way a row enters the Archive or the public feed.

2. **Vaulted entries are end-to-end encrypted**. If the user turns on
   the Vault, every journal entry is AES-256-GCM encrypted client-side
   with a key derived from their passphrase. The server cannot read
   them; neither can we, now or later. See `docs/encryption.md`.

3. **Audio is never stored**. Voice contributions are transcribed
   in-memory by OpenAI Whisper, the transcript replaces the audio,
   and the audio buffer is discarded. The `voice_used` boolean is the
   only trace.

4. **Shared contributions are sanitized before publication**. A PII
   sanitizer replaces names, specific places, companies, schools,
   contact details, government IDs, and specific medical identifiers
   with bracketed generic descriptions (`[a friend]`, `[a small town
   in the Pacific Northwest]`). See [`src/sanitization/`](../src/sanitization/README.md).

5. **Seven-day deletion window before permanence**. After a
   contribution is shared, the user has at least seven days to
   remove it before the biweekly anchor writes a hash of it to
   Cardano. Once anchored, the hash is permanent, but the
   contribution text can still be removed from future dataset
   versions at any time.

6. **Dead Man's Switch** publishes the dataset master key
   automatically if the platform stops anchoring for 365 days. This
   means that even if Aiua disappears, the encrypted premium
   metadata eventually becomes readable by anyone, honoring the
   original commitment that contributors' data won't be locked away.

## What "permanent" means after anchoring

- A cryptographic hash of the sanitized text is permanently on
  Cardano. This hash cannot be reversed to recover the text.
- The text itself is on Arweave in the weekly JSONL. Arweave is
  built to keep content available indefinitely, but we do not
  guarantee the dataset versions we publish are the only copies
  that exist. Anyone can (and is encouraged to) mirror them.
- We can and do remove text from **future** dataset versions if the
  contributor requests it. The **hash** in the anchor stays, because
  the anchor is what makes the whole archive verifiable.

## What counts as identifying

See [`src/sanitization/README.md`](../src/sanitization/README.md) for
the full list. Short version:

- **Always bracketed**: proper names, specific place names, employer
  names, school names, phone numbers, email addresses, social
  handles, URLs, dates of birth, ID numbers, specific medical
  facilities, specific medical conditions combined with other
  identifying details.
- **Never bracketed**: pronouns, generic relationship nouns, generic
  place references, generic time references, emotional content,
  values, beliefs, opinions, writing style, age ranges, general
  geographic context.

## What contributors consent to

At signup and before the first share, the platform shows the user:

- The dataset is CC0. Anyone can use it for any purpose, including
  commercial purposes, without asking permission.
- Anyone can download it from HuggingFace.
- The sanitized text will be anchored to the Cardano blockchain
  after a 7-day grace period.
- The contributor can remove their contribution from future versions
  of the dataset at any time, but the anchor hash is permanent.
- Voice recordings are never stored.

## How to verify the guarantees

- **Vault encryption**: see `docs/encryption.md` → "How users can
  verify their data is encrypted".
- **Sanitization output**: every anchored row has
  `content_hash_sanitized`. Researchers can compute the SHA-256 of
  `content_sanitized` and verify it matches. If the platform
  published different text than what was hashed, the Merkle root
  wouldn't match.
- **Anchor integrity**: see `docs/anchoring.md` → "How to verify
  an anchor".
- **Dead Man's Switch**: the DMS state row is public in the
  database and its rules are fully documented in
  [`src/dead-mans-switch/logic.js`](../src/dead-mans-switch/logic.js).
  The threshold, the escrow algorithm, and the publication payload
  shape are all audit-able here.
