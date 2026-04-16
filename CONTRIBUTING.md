# Contributing

We welcome contributions to improve the privacy and data integrity
components of Aiua.

## How to Contribute

1. Fork this repository
2. Create a feature branch
3. Make your changes with clear commit messages
4. Submit a pull request

## What We Accept

- Bug fixes in encryption, sanitization, or anchoring logic
- Documentation improvements
- Additional test cases
- Security hardening suggestions

## What We Don't Accept

- Changes to the scoring rubric weights (these are a platform decision)
- New features (these go through the main platform first)
- Changes that would break compatibility with the main platform

## Code Style

- JavaScript (ES modules)
- JSDoc comments on exported functions
- No external dependencies without discussion
- Match the existing formatting; no stylistic-only PRs

## Commit messages

Use a short imperative first line (under 72 chars) and a blank line
before any longer body:

```
Fix off-by-one in Merkle tree odd-layer padding

The previous implementation duplicated the last hash on odd layers
but did not re-hash the duplicate, which changed the root for odd
counts. ...
```

No em-dashes in commit messages or code comments. Use periods and
commas.
