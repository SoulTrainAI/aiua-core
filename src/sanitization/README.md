# PII Sanitization

Aiua prepares shared contributions for the public dataset by running
them through an **AI sanitizer** that removes or generalizes potentially
identifying information. The system prompt used by the sanitizer is
published in this directory at [`sanitizer.js`](./sanitizer.js) and is
covered by the open-core specification's CRITICAL PUBLIC category.

The contract is fully public and auditable from both the prompt itself
and the output: every substitution is marked with square brackets, and
the platform publishes the pre- and post-sanitization SHA-256 hashes
on-chain via the biweekly Merkle anchor.

## Bracketing convention

Every change the sanitizer makes is wrapped in `[brackets]` following
standard academic editorial convention.

| Action        | Convention                     |
|---------------|--------------------------------|
| Substitution  | `[bracketed replacement text]` |
| Removal       | `[...]`                        |

## What gets replaced

Only these specific identifier categories, always in brackets:

- **Proper names of people** (first, last, full). Examples: `[my sister]`,
  `[my boss]`, `[a friend]`, `[name removed]`.
- **Specific place names** (cities, towns, neighborhoods, street
  addresses). Example: `[a small town in the Pacific Northwest]`.
- **Employer / company names**. Example: `[a tech company]`.
- **School / university names**. Example: `[my university]`.
- **Phone numbers, email addresses, social media handles, URLs**.
  Example: `[...]`.
- **Dates of birth, social security numbers, government IDs**.
  Example: `[...]`.
- **Specific medical facility names**. Example: `[a medical center]`.
- **Specific medical conditions** that combined with other details
  could identify someone. Generalized in brackets.

## What is preserved exactly

These categories must NEVER be changed by the sanitizer. Auditors can
verify this by sampling the `content` vs `content_sanitized` fields
in the public dataset.

- **Pronouns**: he, she, him, her, his, hers, they, them, their,
  theirs, it, its, we, us, our, ours, you, your, yours, I, me, my,
  mine.
- **Generic relationship nouns** (no proper name attached): mom, dad,
  mother, father, sister, brother, son, daughter, friend, boss,
  teacher, doctor, nurse, wife, husband, partner, spouse, boyfriend,
  girlfriend, coworker, neighbor, classmate, roommate, child, parent,
  grandparent, aunt, uncle, cousin.
- **Generic place references**: city, town, village, neighborhood,
  school, office, church, hospital, store, house, home, restaurant,
  park.
- **Generic time references**: yesterday, today, tomorrow, last week,
  this morning, years ago, in the past.
- **Honorifics without names**: Mr., Mrs., Ms., Dr., Prof., Sir, Ma'am.
- **Emotional content and tone** (this is the most important part of
  the dataset).
- **Values, beliefs, opinions**.
- **Cultural and religious context** (general references).
- **The person's voice and writing style**.
- **Metaphors, imagery, sensory details** that are not identifying.
- **Age ranges** (e.g. "in my thirties" stays; the exact birthdate is
  replaced).
- **General geographic context** (e.g. "growing up in the South" stays
  unchanged; specific city names are bracketed).

## What the sanitized output must look like

The bracketed text is always a **generic description**, never the
original identifying word wrapped in brackets.

Wrong (original name still visible inside brackets):

    "My dog Rasberry"    becomes  "My dog [Rasberry]"
    "I live in Portland" becomes  "I live in [Portland]"
    "My boss Sarah"      becomes  "My boss [Sarah]"

Right (original name replaced with a generic description):

    "My dog Rasberry"    becomes  "My [pet]"
    "I live in Portland" becomes  "I live in [a city]"
    "My boss Sarah"      becomes  "[my supervisor]"
    "I went to Stanford" becomes  "I went to [a university]"
    "Working at Google"  becomes  "Working at [a tech company]"
    "My friend Jake and I" becomes "[A friend] and I"

## What the sanitizer must NOT do

- Add brackets to content that contains no identifying information.
  If the text is already safe, the sanitizer returns it completely
  unchanged. Zero-bracket outputs are the expected case for most
  contributions.
- Remove or alter pronouns, generic relationship nouns, emotions,
  beliefs, or writing style.
- Over-sanitize generic references like "the ocean" or "the beach".
  Only specific, identifying details become brackets.

## How to verify externally

Every published contribution carries two SHA-256 hashes in the JSONL:

- `content_hash`. The SHA-256 of the user's original text.
- `content_hash_sanitized`. The SHA-256 of the sanitized text.

Both hashes are included in the biweekly Merkle root that gets anchored
to Cardano transaction metadata label `1984`. A researcher can:

1. Compute the SHA-256 of any `content_sanitized` field in the JSONL.
2. Verify it matches `content_hash_sanitized` for the same row.
3. Verify the row's membership in the Merkle root published on
   Cardano for the anchor week.

Any drift between the published sanitized text and the anchored hash
would be trivially detectable. See `src/anchoring/` and
`docs/anchoring.md` for the anchoring side.

## Why the system prompt IS published

The first version of this repository (April 15, 2026) intentionally
omitted the sanitizer prompt, citing the concern that publishing it
might let an adversary craft input that reliably manipulates the
sanitizer output. As of the May 13, 2026 refresh, the prompt is
published. The reasoning:

- **The output is already independently auditable.** Any user can
  diff their original contribution against the published sanitized
  version on Arweave and see exactly what the sanitizer did. The
  prompt being secret never prevented that audit, it only made the
  expected behavior less transparent.
- **An open prompt makes drift detectable.** If the platform ever
  starts running a different prompt than the one in this repository,
  the difference will be visible in this file's commit history. A
  closed prompt makes that drift invisible.
- **Trust verification outweighs gaming concern.** The sanitizer is
  not decision-gating in the way that scoring or safety classification
  is. There is no score or gate to game through a clever sanitization
  prompt; the worst an adversary could do is craft input that produces
  a specific sanitized output, which is exactly the contract every
  user is entitled to inspect.
- **The decision is documented in OPEN_CORE.md** as an explicit
  exception to the general "decision-gating AI prompts stay private"
  rule. Scoring prompts, safety classifier, advisor, Jane chat,
  Fantasy Game, and dream interpretation prompts remain private.
