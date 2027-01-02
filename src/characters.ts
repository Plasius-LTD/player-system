/** Host-owned lifecycle stages. Authentication, storage and world entry stay with the host. */
export type CharacterLifecycleStatus = "draft" | "playable";

/** The host supplies its own stage-aware confirmation policy and presentation. */
export interface CharacterCheckpointPolicy {
  readonly checkpoints: readonly {
    readonly key: string;
    readonly requiredFor: readonly CharacterLifecycleStatus[];
  }[];
}

/** Safe errors never echo a name, owner, selected ID or stored record. */
export class CharacterLifecycleValidationError extends Error {
  constructor(readonly status: 400 | 404 | 409, readonly code: string, message: string) {
    super(message);
    this.name = "CharacterLifecycleValidationError";
  }
}

const record = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value);
function policyKeys(policy: CharacterCheckpointPolicy) {
  if (!record(policy) || !Array.isArray(policy.checkpoints) || policy.checkpoints.length > 64) invalidPolicy();
  const keys = new Set<string>();
  for (const item of policy.checkpoints) {
    if (!record(item) || typeof item.key !== "string" || !/^[a-z][a-z0-9-]{0,63}$/.test(item.key)
      || keys.has(item.key) || !Array.isArray(item.requiredFor) || item.requiredFor.length > 2
      || item.requiredFor.some((stage: unknown) => stage !== "draft" && stage !== "playable")
      || new Set(item.requiredFor).size !== item.requiredFor.length) invalidPolicy();
    keys.add(item.key);
  }
  return keys;
}
function invalidPolicy(): never {
  throw new CharacterLifecycleValidationError(400, "INVALID_CHARACTER_POLICY", "Character confirmation policy is invalid.");
}
function confirmations(value: unknown, known: ReadonlySet<string>) {
  if (!Array.isArray(value)) return [];
  if (value.length > 1024) throw new CharacterLifecycleValidationError(400, "CHARACTER_CONFIRMATIONS_TOO_LARGE", "Character confirmations exceed the allowed limit.");
  return [...new Set(value.filter((item): item is string => typeof item === "string")
    .map((item) => item.trim()).filter((item) => known.has(item)))];
}

/** Normalize the existing creation DTO; unknown/omitted mode remains a draft. */
export function normalizeCharacterCreation(input: unknown, policy: CharacterCheckpointPolicy): {
  readonly displayName: string;
  readonly lifecycleStatus: CharacterLifecycleStatus;
  readonly completedCheckpointKeys: readonly string[];
} {
  const known = policyKeys(policy);
  if (!record(input) || typeof input.displayName !== "string" || !input.displayName.trim())
    throw new CharacterLifecycleValidationError(400, "CHARACTER_DISPLAY_NAME_REQUIRED", "displayName is required.");
  const displayName = input.displayName.trim().replace(/\s+/g, " ");
  if (displayName.length > 80)
    throw new CharacterLifecycleValidationError(400, "CHARACTER_DISPLAY_NAME_TOO_LONG", "displayName must be 80 characters or fewer.");
  if (!/^[\p{L}\p{N}][\p{L}\p{N} '.-]*$/u.test(displayName))
    throw new CharacterLifecycleValidationError(400, "CHARACTER_DISPLAY_NAME_INVALID", "displayName contains unsupported characters.");
  const lifecycleStatus = input.mode === "playable" ? "playable" : "draft";
  const completedCheckpointKeys = confirmations(input.completedCheckpointKeys, known);
  if (lifecycleStatus === "playable" && !characterReadiness(lifecycleStatus, completedCheckpointKeys, policy).readyForSelection)
    throw new CharacterLifecycleValidationError(400, "CHARACTER_CONFIRMATION_REQUIRED", "Playable characters must acknowledge the required irreversible confirmation checkpoints.");
  return Object.freeze({ displayName, lifecycleStatus, completedCheckpointKeys: Object.freeze(completedCheckpointKeys) });
}

/** A draft is never selectable, even if it has no outstanding confirmations. */
export function characterReadiness(status: unknown, completed: unknown, policy: CharacterCheckpointPolicy): {
  readonly completedCheckpointKeys: readonly string[];
  readonly requiredCheckpointKeys: readonly string[];
  readonly readyForSelection: boolean;
} {
  const keys = policyKeys(policy);
  const completedCheckpointKeys = confirmations(completed, keys);
  const requiredCheckpointKeys = policy.checkpoints.filter((item) => item.requiredFor.some((stage) => stage === status)).map((item) => item.key);
  return Object.freeze({ completedCheckpointKeys: Object.freeze(completedCheckpointKeys), requiredCheckpointKeys: Object.freeze(requiredCheckpointKeys),
    readyForSelection: status === "playable" && requiredCheckpointKeys.every((key) => completedCheckpointKeys.includes(key)) });
}

/**
 * Check a record from the host's AUTHORIZED owner lookup. This helper neither
 * authenticates that lookup nor grants access from a caller-supplied identifier.
 */
export function assertCharacterSelectable(ownedRecord: unknown, requestedId: unknown, policy: CharacterCheckpointPolicy): asserts ownedRecord is {
  id: string; lifecycleStatus: "playable";
} {
  policyKeys(policy);
  if (typeof requestedId !== "string" || !requestedId.trim())
    throw new CharacterLifecycleValidationError(400, "CHARACTER_ID_REQUIRED", "characterId is required.");
  const id = requestedId.trim();
  if (id.length > 256 || [...id].some((character) => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127))
    throw new CharacterLifecycleValidationError(400, "CHARACTER_ID_INVALID", "characterId is invalid.");
  if (!record(ownedRecord) || ownedRecord.id !== id || ownedRecord.isDeleted === true)
    throw new CharacterLifecycleValidationError(404, "CHARACTER_NOT_FOUND", "Character not found for the signed-in account.");
  if (!characterReadiness(ownedRecord.lifecycleStatus, ownedRecord.completedCheckpointKeys, policy).readyForSelection)
    throw new CharacterLifecycleValidationError(409, "CHARACTER_NOT_READY", "Only playable characters with all required confirmations can be selected.");
}

/** Immutable comparison-only request. All references remain untrusted until matched to the host's independent evidence. */
export interface CharacterReplacementRequest {
  readonly version: "1.0.0";
  readonly operationId: string;
  readonly from: string;
  readonly to: string;
  readonly expectedRosterRevision: number;
  readonly expectedSourceVersion: string;
  readonly expectedTargetVersion: string;
  readonly expectedActorRevision: number;
  readonly expectedAuthorityEpoch: number;
  readonly selectionRef: string;
  readonly confirmationRef: string;
}

/**
 * Host-supplied projection from independently authenticated owner/session,
 * authorized roster/actor lookups, a fresh operation lookup and direct-player
 * confirmation. Never deserialize this projection from a request DTO.
 */
export interface CharacterReplacementEvidence {
  readonly version: "1.0.0";
  readonly ownerId: string;
  readonly sessionId: string;
  readonly worldId: string;
  readonly rolloutEnabled: true;
  readonly selection: { readonly ownerId: string; readonly activeCharacterId: string; readonly revision: number; readonly reference: string };
  readonly source: { readonly ownerId: string; readonly id: string; readonly version: string; readonly lifecycleStatus: CharacterLifecycleStatus; readonly completedCheckpointKeys: readonly string[]; readonly isDeleted?: boolean };
  readonly target: CharacterReplacementEvidence["source"];
  readonly sourceActor: { readonly actorId: string; readonly ownerId: string; readonly worldId: string; readonly mode: "player"; readonly providerId: string; readonly revision: number; readonly authorityEpoch: number };
  /** Explicit authoritative absence, not a missing lookup or a previously retired actor. */
  readonly targetActor: { readonly actorId: string; readonly ownerId: string; readonly worldId: string; readonly state: "uninstantiated" };
  readonly npcProviderId: string;
  /** A committed/repeated operation must resolve its original receipt in the host, not prepare another replacement. */
  readonly operation: { readonly id: string; readonly status: "fresh" };
  readonly confirmation: { readonly ownerId: string; readonly sessionId: string; readonly worldId: string; readonly origin: "direct-player"; readonly verified: true; readonly playerProviderId: string; readonly npcProviderId: string; readonly confirmedAt: number; readonly expiresAt: number; readonly request: CharacterReplacementRequest };
}

/** Exact immutable comparison evidence for the existing actor retirement boundary. Not a grant or a transition. */
export interface CharacterReplacementPreparation {
  readonly version: "1.0.0";
  readonly operationId: string;
  readonly ownerId: string;
  readonly sessionId: string;
  readonly expiresAt: number;
  readonly expectedSourceVersion: string;
  readonly expectedTargetVersion: string;
  readonly expectedActorRevision: number;
  readonly expectedAuthorityEpoch: number;
  readonly retirementProof: Readonly<{
    oldActorId: string; oldWorldId: string; oldPlayerProviderId: string;
    nextActorId: string; nextWorldId: string; npcProviderId: string;
    expectedRosterRevision: number; selectionRef: string; confirmationRef: string;
  }>;
}

const replacementKeys = ["version", "operationId", "from", "to", "expectedRosterRevision", "expectedSourceVersion", "expectedTargetVersion", "expectedActorRevision", "expectedAuthorityEpoch", "selectionRef", "confirmationRef"] as const;
const replacementId = (value: unknown): value is string => typeof value === "string" && /^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,127}$/.test(value);
const rowVersion = (value: unknown): value is string => typeof value === "string" && /^[\x21-\x7e]{1,256}$/.test(value);
const revision = (value: unknown): value is number => typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value < Number.MAX_SAFE_INTEGER;
const hasKeys = (value: Record<string, unknown>, keys: readonly string[]): boolean =>
  Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key));
function replacementRequest(input: unknown): input is CharacterReplacementRequest {
  return record(input) && hasKeys(input, replacementKeys) && input.version === "1.0.0"
    && [input.operationId, input.from, input.to, input.selectionRef, input.confirmationRef].every(replacementId)
    && input.from !== input.to && replacementId(input.operationId) && input.operationId.length <= 100
    && revision(input.expectedRosterRevision) && revision(input.expectedActorRevision) && revision(input.expectedAuthorityEpoch)
    && rowVersion(input.expectedSourceVersion) && rowVersion(input.expectedTargetVersion);
}
function replacementDenied(): never {
  throw new CharacterLifecycleValidationError(409, "CHARACTER_REPLACEMENT_UNAVAILABLE", "Character replacement is unavailable.");
}

/**
 * Prepare comparisons for a voluntary permanent restart. The host must establish
 * all evidence independently, reconfirm current authority and conditionally
 * commit the roster and actor changes together; this helper does not do so.
 * Use the current host clock, not a request-provided time. No replay receipt,
 * storage, actor state or selections are mutated by preparation.
 */
export function prepareActiveCharacterReplacement(input: unknown, trustedEvidence: unknown, now: number, policy: CharacterCheckpointPolicy): CharacterReplacementPreparation {
  policyKeys(policy);
  if (!replacementRequest(input)) {
    throw new CharacterLifecycleValidationError(400, "INVALID_CHARACTER_REPLACEMENT", "Character replacement request is invalid.");
  }
  if (!revision(now) || !record(trustedEvidence) || trustedEvidence.version !== "1.0.0"
    || trustedEvidence.rolloutEnabled !== true || !replacementId(trustedEvidence.ownerId)
    || !replacementId(trustedEvidence.sessionId) || !replacementId(trustedEvidence.worldId)
    || !replacementId(trustedEvidence.npcProviderId)) replacementDenied();
  const { ownerId, sessionId, worldId, npcProviderId, selection, source, target, sourceActor, targetActor, confirmation, operation } = trustedEvidence;
  if (!record(selection) || selection.ownerId !== ownerId || selection.activeCharacterId !== input.from
    || selection.revision !== input.expectedRosterRevision || selection.reference !== input.selectionRef
    || !record(source) || !record(target) || source.ownerId !== ownerId || target.ownerId !== ownerId
    || source.version !== input.expectedSourceVersion || target.version !== input.expectedTargetVersion
    || !record(sourceActor) || sourceActor.ownerId !== ownerId || sourceActor.worldId !== worldId
    || sourceActor.actorId !== input.from || sourceActor.mode !== "player" || !replacementId(sourceActor.providerId)
    || sourceActor.providerId === npcProviderId || sourceActor.revision !== input.expectedActorRevision
    || sourceActor.authorityEpoch !== input.expectedAuthorityEpoch
    || !record(targetActor) || targetActor.ownerId !== ownerId || targetActor.worldId !== worldId
    || targetActor.actorId !== input.to || targetActor.state !== "uninstantiated"
    || !record(operation) || operation.id !== input.operationId || operation.status !== "fresh") replacementDenied();
  assertCharacterSelectable(source, input.from, policy);
  assertCharacterSelectable(target, input.to, policy);
  if (!record(confirmation) || confirmation.ownerId !== ownerId || confirmation.sessionId !== sessionId
    || confirmation.worldId !== worldId || confirmation.origin !== "direct-player" || confirmation.verified !== true
    || confirmation.playerProviderId !== sourceActor.providerId || confirmation.npcProviderId !== npcProviderId
    || !revision(confirmation.confirmedAt) || !revision(confirmation.expiresAt)
    || confirmation.confirmedAt > now || confirmation.expiresAt <= now
    || !replacementRequest(confirmation.request)) replacementDenied();
  const confirmed = confirmation.request;
  if (!replacementKeys.every((key) => input[key] === confirmed[key])) replacementDenied();
  return Object.freeze({
    version: "1.0.0", operationId: confirmed.operationId, ownerId, sessionId, expiresAt: confirmation.expiresAt,
    expectedSourceVersion: confirmed.expectedSourceVersion, expectedTargetVersion: confirmed.expectedTargetVersion,
    expectedActorRevision: confirmed.expectedActorRevision, expectedAuthorityEpoch: confirmed.expectedAuthorityEpoch,
    retirementProof: Object.freeze({
      oldActorId: confirmed.from, oldWorldId: worldId, oldPlayerProviderId: sourceActor.providerId,
      nextActorId: confirmed.to, nextWorldId: worldId, npcProviderId,
      expectedRosterRevision: confirmed.expectedRosterRevision, selectionRef: confirmed.selectionRef, confirmationRef: confirmed.confirmationRef,
    }),
  });
}
