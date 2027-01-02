# Changelog

## [Unreleased]

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.3.0] - 2027-01-02

- **Added**
  - Prepare independently confirmed active-character replacement comparisons under the existing character entry policy without adding authority, persistence or actor transitions (#121).

- **Changed**
  - (placeholder)

- **Fixed**
  - Keep an eligible interim commerce handoff visible without treating it as a crafting-specialization authority for apprenticeship routing; fall back to the next ready institution or field practice when no real crafting authority is eligible (#51).

- **Security**
  - (placeholder)

## [0.2.0] - 2026-12-26

### Added
- Optional portable character creation/readiness/selection policy helpers, with host-owned confirmation rules and safe errors. Draft characters are never selectable.

All notable changes to this project will be documented in this file.

## Unreleased

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.29] - 2026-12-19

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - Keep declined and other non-positive quest outcomes out of preference evidence, and count each quest only once when learning from positive outcomes.

- **Security**
  - (placeholder)

## [0.1.28] - 2026-12-13

- Refresh npm dependency lockfile to current supported stable versions (weekly maintenance, 2026-12-13). Refresh published Plasius package baselines after upstream releases.

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.27] - 2026-12-06

- Refresh npm dependency lockfile to current supported stable versions (weekly maintenance, 2026-12-06). Refresh published Plasius package baselines after upstream releases.

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.26] - 2026-11-22

- Refresh supported npm dependency and security tooling baselines; preserve runtime API contracts (weekly maintenance, 2026-11-22).

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.25] - 2026-10-28

- Reject invalid runtime deadline, update-budget and failure-policy overrides
  before exposing immutable contracts; retain valid overrides and defaults.

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.24] - 2026-10-25

- Refresh npm dependency lockfile to current supported stable versions (weekly maintenance, 2026-10-25). Refresh published Plasius package baselines after upstream releases.

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.23] - 2026-10-22

- Restore trusted-push-only CI on the approved self-hosted runner group, retain
  strict frozen installs and final package checks, and add runner/admission
  regression coverage. Include existing release-metadata tests in the regular
  test suite without changing hosted OIDC publication or runtime APIs.

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.22] - 2026-10-18

- Refresh npm dependency lockfile to current supported stable versions (weekly maintenance, 2026-10-18). Refresh published Plasius package baselines after upstream releases.

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.21] - 2026-10-11

- Refresh npm dependency lockfile to current supported stable versions (weekly maintenance, 2026-10-11). Refresh published Plasius package baselines after upstream releases.

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.20] - 2026-10-04

- Refresh npm dependency lockfile to current supported stable versions (weekly maintenance, 2026-10-04). Refresh published Plasius package baselines after upstream releases.

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.19] - 2026-09-27

- Refresh npm dependency lockfile to current supported stable versions (weekly maintenance, 2026-09-27). Refresh published Plasius package baselines after upstream releases.

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.18] - 2026-09-20

- Refresh npm dependency lockfile to current supported stable versions (weekly maintenance, 2026-09-20). Refresh published Plasius package baselines after upstream releases.

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.17] - 2026-09-13

### Changed
- Consume the verified speech and training 1.0.2 releases while preserving the existing Player System audio gate and explicit speech-policy vetoes.


- **Added**
  - (placeholder)

- **Changed**
  - Bound npm publication to the exact prepared `main` commit after successful push-triggered CI.
  - (placeholder)

- **Fixed**
  - Added exact-commit CI dispatch and disabled package-manager cache finalization in both hosted validation jobs.
  - (placeholder)

- **Security**
  - Removed the npm write-token path, added a fail-closed npm 11.5.1-or-newer OIDC guard, and denied fork PR code access to reviewed CI.
  - Moved reviewed CI to explicit GitHub-hosted runners while retaining the same-repository pull-request guard.
  - Added fail-closed source and npm-package admission for the administrative contributor registry and pinned the CI/CD runtime to Node.js 24.18.0 LTS.
  - (placeholder)

## [0.1.16] - 2026-07-15

- **Added**
  - Added feature-flagged tutorial progression, stage unlocks, prerequisite-aware lanes, replayable help, and separate reduced-combat coaching orchestration.

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.15] - 2026-07-15

- **Added**
  - Added immutable MCC guidance orchestration under `isekai.player-system.mcc-guidance.enabled`, including focus-aware mission bias, bounded readiness and safety warnings, authoritative feasibility composition, and advisory spellcraft handoffs.

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.14] - 2026-07-15

- **Added**
  - Added curated event-log recall, highlighted moments, achievement progress, projection freshness, and feature/capability-gated read-model helpers under `isekai.player-system.events-achievements.enabled` and `player-system.events-achievements.view`.

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.13] - 2026-07-15

- **Added**
  - Added feature-flagged guild-quest synchronization with immutable separation between guild-owned accepted state and derived Player System mission-synergy and route-conflict annotations.

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.12] - 2026-07-14

- **Added**
  - Added feature-flagged adaptive mission generation, immutable lifecycle transitions, confidence-scored player-model signals, and governance-gated bounded reward outcomes under `isekai.player-system.missions.enabled`.

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.11] - 2026-07-13

- **Added**
  - Added core Player System runtime coordination with immutable preference-model summaries and ambient/focused child-module boundaries behind `isekai.player-system.core.enabled`.

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.10] - 2026-07-12

- **Added**
  - Added renderer-neutral Player System audio routing and pane-aware voice-command registrations behind `isekai.player-system.audio.enabled`.

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.9] - 2026-06-22

- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.8] - 2026-06-22
- **Added**
  - (placeholder)

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.7] - 2026-06-19
- **Added**
  - Added Player System governance runtime contracts under `isekai.player-system.governance.enabled`, including overdrive prompt state, repair-tax consequences, bounded reward preflight checks, and reusable evaluation-adapter seams.

- **Changed**
  - (placeholder)

- **Fixed**
  - (placeholder)

- **Security**
  - (placeholder)

## [0.1.6] - 2026-06-16
- gate apprenticeship recommendations on eligible crafting-authority handoffs so hybrid training routing does not surface dead-end crafting paths

## [0.1.5] - 2026-06-13
- bootstrap `@plasius/player-system` from the schema package baseline with package governance, docs, tests, and demo scaffolding
- document the Event Log and Achievement runtime boundary for curated blob-backed read models, including matching design, ADR, and TDR records
- add explicit runtime timeout, cancellation, bounded-failure, and update-budget contracts under `isekai.player-system.runtime-nfr.enabled`
- accept partial nested runtime-contract overrides from TypeScript consumers
- add explicit session-data minimization, composition-scale, and portable seam contracts under `isekai.player-system.runtime-portability.enabled`
- add focus-aware training-routing orchestration under `isekai.player-system.training-routing.enabled`, including blocked prerequisite explanations and authority-safe crafting handoff summaries
- validate training-routing runtime payloads and return immutable routing snapshots for public package consumers
- add points-store runtime orchestration under `isekai.player-system.points-store.enabled`, including PP/ESP/TIS/DIS ledger state, proto-social devolution eligibility, and civic/divine authority-boundary gating
- harden public package verification so published entrypoints must be built and included in the package tarball
- move npm publication to a protected-main-safe release-prep PR workflow with reconciled package, tag, and npm version state
- preserve release-branch version and changelog edits so protected-main publish runs can complete from prepared metadata on `main`
- detect unpublished prepared releases from `main` metadata instead of merge-commit titles so merged release PRs actually publish
- promote `Unreleased` changelog entries into versioned release sections through a tested helper instead of fragile inline shell parsing
[0.1.8]: https://github.com/Plasius-LTD/player-system/releases/tag/v0.1.8
[0.1.9]: https://github.com/Plasius-LTD/player-system/releases/tag/v0.1.9
[0.1.10]: https://github.com/Plasius-LTD/player-system/releases/tag/v0.1.10
[0.1.11]: https://github.com/Plasius-LTD/player-system/releases/tag/v0.1.11
[0.1.12]: https://github.com/Plasius-LTD/player-system/releases/tag/v0.1.12
[0.1.13]: https://github.com/Plasius-LTD/player-system/releases/tag/v0.1.13
[0.1.14]: https://github.com/Plasius-LTD/player-system/releases/tag/v0.1.14
[0.1.15]: https://github.com/Plasius-LTD/player-system/releases/tag/v0.1.15
[0.1.16]: https://github.com/Plasius-LTD/player-system/releases/tag/v0.1.16
[0.1.17]: https://github.com/Plasius-LTD/player-system/releases/tag/v0.1.17
[0.1.18]: https://github.com/Plasius-LTD/player-system/releases/tag/v0.1.18
[0.1.19]: https://github.com/Plasius-LTD/player-system/releases/tag/v0.1.19
[0.1.20]: https://github.com/Plasius-LTD/player-system/releases/tag/v0.1.20
[0.1.21]: https://github.com/Plasius-LTD/player-system/releases/tag/v0.1.21
[0.1.22]: https://github.com/Plasius-LTD/player-system/releases/tag/v0.1.22
[0.1.23]: https://github.com/Plasius-LTD/player-system/releases/tag/v0.1.23
[0.1.24]: https://github.com/Plasius-LTD/player-system/releases/tag/v0.1.24
[0.1.25]: https://github.com/Plasius-LTD/player-system/releases/tag/v0.1.25
[0.1.26]: https://github.com/Plasius-LTD/player-system/releases/tag/v0.1.26
[0.1.27]: https://github.com/Plasius-LTD/player-system/releases/tag/v0.1.27
[0.1.28]: https://github.com/Plasius-LTD/player-system/releases/tag/v0.1.28
[0.1.29]: https://github.com/Plasius-LTD/player-system/releases/tag/v0.1.29
[0.2.0]: https://github.com/Plasius-LTD/player-system/releases/tag/v0.2.0
[0.3.0]: https://github.com/Plasius-LTD/player-system/releases/tag/v0.3.0
