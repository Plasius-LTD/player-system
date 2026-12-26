# ADR 0015: Shared character lifecycle policy

Accepted2026-12-26; player-system Task117, consuming Story2681/Feature2606.
The consuming services flag remains disabled. This entry grants no access.

Creation/Selection must precede world and System entry. Existing lifecycle
validation lived only in a private host; a local fixture must not grow a second
incompatible implementation. Add optional portable `./characters` helpers for
name/creation normalization, stage-aware confirmations and selectable readiness.
Hosts supply confirmation policy, authenticate roster ownership, persist records
and selection revisions, and authorize every effect. A caller-provided ID is not
authority. Login ownership and selected-character/System identity are separate.

No roster database, credentials, renderer, model, transport or world-authority
implementation belongs here. An explicit local-fixture realm can use the same
policy while remaining distinct from site characters; it cannot be an automatic
fallback from failed production authorization. Hosts require deliberate creation/
selection even when System/history features are disabled.

Preserve existing name normalization and draft-default creation semantics.
Unknown confirmation keys are ignored and duplicates normalized. Playable
creation requires applicable confirmations; drafts are never selectable, even
when that stage has no outstanding confirmations. Errors contain controlled
codes/messages rather than names, owners or records. Existing root exports remain
unchanged; the optional entry is portable ESM/CJS with no new runtime dependency.

Tests cover canonical/invalid names, draft/playable/unknown stages, missing and
unknown confirmations, scoped lookup mismatches and safe bounds/errors. Actual
packed ESM/CJS/types/browser and legacy consumers qualify before host adoption.
Normal trusted CI/main/production publication and artifact checks are required.
