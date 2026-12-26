# Character entry policy

Import `@plasius/player-system/characters` for reusable creation/readiness checks.
The host supplies its stage-aware `CharacterCheckpointPolicy` and public labels.
Policy is server configuration, never an input accepted from a player request.

`normalizeCharacterCreation(dto,policy)` normalizes whitespace, validates a name
of at most80 UTF-16 code units, defaults unknown/omitted modes to `draft`, filters
known confirmations and requires all applicable confirmations for `playable`.
Confirmation lists are bounded to1,024 entries, policy to64 distinct keys. Key
definitions name supported stages; duplicate/invalid definitions fail closed.

`characterReadiness(status,completed,policy)` returns normalized confirmation
keys and selectable readiness. A draft/unknown status is never selectable.

`assertCharacterSelectable(record,id,policy)` checks a record ALREADY retrieved
by the host's authorized owner lookup. Missing/mismatched/deleted records fail
with404, incomplete/draft records with409 and invalid requests with400. It does
not authenticate an owner, fetch data, validate a session, mint an actor/controller
or authorize world entry. Hosts must bind current principal, selected character,
world, System and selection/control revision before protected effects.

An explicit local-fixture authority may share these rules. It must have its own
realm/owned records and explicit creation/selection; it is not a registered site
character and is never a fallback for a failed site/session check. Memory/history
use the selected character, not a browser cookie or shared sign-in. Gate lifetime,
CSRF, durable storage, concurrent selection and erasure remain host concerns.
