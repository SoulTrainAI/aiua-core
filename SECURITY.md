# Security Policy

## Reporting Vulnerabilities

If you discover a security vulnerability in Aiua, please report it
responsibly:

- Email: **aiua.earth@proton.me**
- Subject line: `[SECURITY] Brief description`

Please do not open public issues for security vulnerabilities. We will
acknowledge receipt within 48 hours and provide a timeline for a fix.

Valid security reports are rewarded with **100 gems** on the Aiua
platform.

## Scope

This repository covers the open-source privacy and data integrity
components. For vulnerabilities in the full platform (UI, API,
authentication), please also report to the email above.

In-scope targets:

- Encryption primitives under `src/encryption/`
- Sanitization code and prompt under `src/sanitization/`
- Merkle tree construction and anchoring logic under `src/anchoring/`
- Dead Man's Switch state machine under `src/dead-mans-switch/`
- Dataset field handling and premium-field decryption under
  `src/dataset/` and `src/encryption/`

Out of scope:

- Any vulnerability that relies on access to a user's account credentials
  or a developer's deployment credentials.
- Issues in third-party services (Supabase, Railway, Cloudflare, Brevo,
  Anthropic, OpenAI, Stripe) unless exploitable via Aiua's code.

## Encryption

- Aiua uses **AES-256-GCM** for journal encryption.
- Client-side Vault keys are derived from `email + passphrase + salt`
  using **PBKDF2-SHA256** at **600,000 iterations** (OWASP 2023 minimum).
- The Vault passphrase never leaves the user's browser.
- A per-era **DATASET_MASTER_KEY** (32 random bytes) encrypts premium
  dataset fields; the key is escrowed via PBKDF2-SHA512 at 100,000
  iterations.
- The **Dead Man's Switch** automatically publishes the master key to
  Cardano and Arweave if no successful anchor occurs for **365 days**.

## Responsible disclosure expectations

Do not:

- Access data belonging to other users.
- Perform denial-of-service testing.
- Run automated scanners against production without coordination.

Do:

- Use a local fork or a staging environment you have been invited to.
- Include clear reproduction steps and impact analysis.
- Give us a reasonable window to fix before any public disclosure.
