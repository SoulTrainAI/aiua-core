# PII Sanitization

Aiua prepares shared contributions for the public dataset by running
them through an **AI sanitizer** that removes or generalizes potentially
identifying information. The actual system prompt used by the sanitizer
is proprietary (to prevent adversarial circumvention), but the contract
is fully public and auditable from the output: every substitution is
marked with square brackets, and the platform publishes the pre- and
post-sanitization SHA-256 hashes on-chain via the biweekly Merkle
anchor.

## Bracketing convention

Every change the sanitizer makes is wrapped in `[brackets]` following
standard academic editorial convention.

| Action        | Convention                     |
|---------------|--------------------------------|
| Substitution  | `[bracketed replacement text]` |
| Removal       | `[...]`                        |

## What gets replaced

Only these specific identifier categories, always in brackets:

- **Proper names of people** (first, last, full) → `[my sister]`,
  `[my boss]`, `[a friend]`, `[name removed]`.
- **Specific place names** (cities, towns, neighborhoods, street
  addresses) → `[a small town in the Pacific Northwest]`.
- **Employer / company names** → `[a tech company]`.
- **School / university names** → `[my university]`.
- **Phone numbers, email addresses, social media handles, URLs** →
  `[...]`.
- **Dates of birth, social security numbers, government IDs** → `[...]`.
- **Specific medical facility names** → `[a medical center]`.
- **Specific medical conditions** that combined with other details
  could identify someone → generalized in brackets.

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

    "My dog Rasberry"    →  "My dog [Rasberry]"
    "I live in Portland" →  "I live in [Portland]"
    "My boss Sarah"      →  "My boss [Sarah]"

Right (original name replaced with a generic description):

    "My dog Rasberry"    →  "My [pet]"
    "I live in Portland" →  "I live in [a city]"
    "My boss Sarah"      →  "[my supervisor]"
    "I went to Stanford" →  "I went to [a university]"
    "Working at Google"  →  "Working at [a tech company]"
    "My friend Jake and I"→ "[A friend] and I"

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

- `content_hash` — the SHA-256 of the user's original text.
- `content_hash_sanitized` — the SHA-256 of the sanitized text.

Both hashes are included in the biweekly Merkle root that gets anchored
to Cardano transaction metadata label `1984`. A researcher can:

1. Compute the SHA-256 of any `content_sanitized` field in the JSONL.
2. Verify it matches `content_hash_sanitized` for the same row.
3. Verify the row's membership in the Merkle root published on
   Cardano for the anchor week.

Any drift between the published sanitized text and the anchored hash
would be trivially detectable. See `src/anchoring/` and
`docs/anchoring.md` for the anchoring side.

## Why the system prompt is not published

Publishing the exact prompt would let an adversary craft input that
reliably produces a specific sanitizer output (e.g. to leak identifying
information past the filter, or to make the sanitizer over-bracket
benign content and skew the dataset). The verification surface is the
**output contract**, not the implementation.
