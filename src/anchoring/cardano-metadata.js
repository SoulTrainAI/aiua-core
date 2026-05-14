// Cardano metadata helpers. As of the 2026-05-13 refresh, the
// metadata-shape exports live alongside the full Cardano transaction
// submission code in ./cardano.js. This file is preserved as a thin
// re-export shim for any external code that imported the original
// symbols from here.
//
// New code should import directly from ./cardano.js.

export { METADATA_LABEL, buildAnchorMetadata, isAnchorMetadata } from './cardano.js';
