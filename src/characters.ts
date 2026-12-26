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
