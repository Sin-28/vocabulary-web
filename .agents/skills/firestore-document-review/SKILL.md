---
name: firestore-document-review
description: Review Firestore documents for mixed private and shared fields when changing read boundaries.
license: Apache-2.0
---

Modified from Google LLC firebase/agent-skills skills/firestore-rules-creation/SKILL.md at 2b37ae267308d9d608b61ee04de775442c6e6560. Reduced to a local document separation review.

Map every proposed document to its complete reader set. Firestore reads expose the entire document. Compare each field's permitted audience with that set. Separate private settings, identifiers and learning history from shared words wherever readers differ. Check approval and ownership independently with firebase-security. Report the path, field, unintended reader and a negative emulator case. If the audience is unresolved keep reads denied.
