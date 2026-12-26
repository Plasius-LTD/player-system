import { describe, expect, it } from "vitest";
import { normalizeCharacterCreation, characterReadiness, assertCharacterSelectable } from "../src/characters.js";

const policy = { checkpoints: [
  { key: "name-confirmed", requiredFor: ["playable"] as const },
  { key: "form-confirmed", requiredFor: ["playable"] as const },
] };
describe("character lifecycle policy", () => {
  it("normalizes canonical creation names and confirmation keys", () => {
    expect(normalizeCharacterCreation({ displayName: "  Invented\t Traveller  ", mode: "playable", completedCheckpointKeys: ["name-confirmed", " form-confirmed ", "unknown", "name-confirmed", 42] }, policy))
      .toEqual({ displayName: "Invented Traveller", lifecycleStatus: "playable", completedCheckpointKeys: ["name-confirmed", "form-confirmed"] });
    expect(normalizeCharacterCreation({ displayName: "Élan O'Example", mode: "unrecognised" }, policy).lifecycleStatus).toBe("draft");
  });
  it("requires explicit applicable confirmations for playable characters", () => {
    expect(() => normalizeCharacterCreation({ displayName: "Example", mode: "playable", completedCheckpointKeys: ["name-confirmed"] }, policy)).toThrow(expect.objectContaining({ code: "CHARACTER_CONFIRMATION_REQUIRED", status: 400 }));
    expect(characterReadiness("draft", [], policy)).toEqual({ completedCheckpointKeys: [], requiredCheckpointKeys: [], readyForSelection: false });
    expect(characterReadiness("playable", ["name-confirmed", "form-confirmed"], policy).readyForSelection).toBe(true);
    expect(characterReadiness("playable", ["name-confirmed"], policy).readyForSelection).toBe(false);
    expect(characterReadiness("corrupt", ["name-confirmed", "form-confirmed"], policy).readyForSelection).toBe(false);
  });
  it("rejects invalid names using safe errors without echoing supplied data", () => {
    for (const value of [null, {}, { displayName: "" }, { displayName: "a".repeat(81) }, { displayName: "<private-invalid>" }, { displayName: 42 }]) {
      try { normalizeCharacterCreation(value, policy); throw Error("accepted invalid input"); }
      catch (e) { expect(e).toMatchObject({ status: 400 }); expect(String(e)).not.toContain("private-invalid"); }
    }
    expect(normalizeCharacterCreation({ displayName: "a".repeat(80) }, policy).displayName).toHaveLength(80);
  });
  it("admits only the requested ready member supplied by the authorized host lookup", () => {
    const record = { id: "character-example", lifecycleStatus: "playable", completedCheckpointKeys: ["name-confirmed", "form-confirmed"] };
    expect(() => assertCharacterSelectable(record, " character-example ", policy)).not.toThrow();
    for (const target of [undefined, "", "\0invalid", "a".repeat(257)]) expect(() => assertCharacterSelectable(record, target, policy)).toThrow(expect.objectContaining({ status: 400 }));
    expect(() => assertCharacterSelectable({ ...record, isDeleted: true }, "character-example", policy)).toThrow(expect.objectContaining({ status: 404 }));
    expect(() => assertCharacterSelectable(null, "character-example", policy)).toThrow(expect.objectContaining({ code: "CHARACTER_NOT_FOUND", status: 404 }));
    expect(() => assertCharacterSelectable({ ...record, id: "other-character" }, "character-example", policy)).toThrow(expect.objectContaining({ status: 404 }));
    expect(() => assertCharacterSelectable({ ...record, lifecycleStatus: "draft" }, "character-example", policy)).toThrow(expect.objectContaining({ code: "CHARACTER_NOT_READY", status: 409 }));
    expect(() => assertCharacterSelectable({ ...record, completedCheckpointKeys: [] }, "character-example", policy)).toThrow(expect.objectContaining({ status: 409 }));
  });
  it("validates immutable host policy and supports stage-specific requirements", () => {
    for (const invalid of [{ checkpoints: null }, { checkpoints: [{ key: "bad key", requiredFor: ["playable"] }] }, { checkpoints: [{ key: "one", requiredFor: ["invalid"] }] }, { checkpoints: [{ key: "one", requiredFor: ["playable"] }, { key: "one", requiredFor: [] }] }])
      expect(() => characterReadiness("playable", [], invalid as never)).toThrow(expect.objectContaining({ code: "INVALID_CHARACTER_POLICY" }));
    const staged = { checkpoints: [{ key: "origin-confirmed", requiredFor: ["draft", "playable"] as const }] };
    expect(characterReadiness("draft", ["origin-confirmed"], staged).readyForSelection).toBe(false);
    expect(characterReadiness("playable", ["origin-confirmed"], staged).readyForSelection).toBe(true);
    expect(characterReadiness("playable", [], { checkpoints: [] }).readyForSelection).toBe(true);
  });
});
