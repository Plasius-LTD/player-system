import { describe, expect, it } from "vitest";
import {
  applyPlayerSystemMissionTransition,
  createPlayerSystemMission,
  createPlayerSystemPreferenceModelState,
  createPlayerSystemRuntime,
  generatePlayerSystemMission,
  PLAYER_SYSTEM_MISSIONS_FEATURE_FLAG_ID,
  type PlayerPreferenceSignal,
  type PlayerSystemMissionCandidate,
  type PlayerSystemMissionTransitionAction,
} from "../src/index.js";

const time = "2026-07-15T00:00:00.000Z";
const candidate = (
  missionId: string,
  preferenceKind: PlayerSystemMissionCandidate["preferenceKind"],
  minimumReadiness = 0,
): PlayerSystemMissionCandidate => ({
  missionId,
  title: missionId,
  summary: "Synthetic quest",
  preferenceKind,
  horizon: "short-term",
  minimumReadiness,
});

const makeRuntime = (preferenceSignals: readonly PlayerPreferenceSignal[] = []) =>
  createPlayerSystemRuntime({
    session: { sessionId: "synthetic", mode: "ambient", combatSafe: false, preferenceSignals },
    maxRetainedPreferenceSignals: 3,
  });

type Runtime = ReturnType<typeof makeRuntime>;

function playQuest(
  runtime: Runtime,
  quest: PlayerSystemMissionCandidate,
  ...actions: PlayerSystemMissionTransitionAction[]
) {
  let mission = createPlayerSystemMission({
    proposal: {
      ...quest,
      featureFlagId: PLAYER_SYSTEM_MISSIONS_FEATURE_FLAG_ID,
      state: "proposed",
      phase: "bootstrap",
      rationale: [],
    },
    now: time,
  });
  for (const action of actions) {
    mission = applyPlayerSystemMissionTransition(runtime, mission, { action, at: time }).mission;
  }
  return mission;
}

function recommend(runtime: Runtime, featureFlagEnabled = true) {
  return generatePlayerSystemMission({
    featureFlagEnabled,
    readiness: 0.5,
    preferenceModel: runtime.getState().preferenceModel,
    nearbyOpportunities: [],
    worldStatePressures: [],
    bootstrap: candidate("neutral-first-quest", "social"),
    candidates: [
      candidate("unready-mountain-trail", "exploration", 1),
      candidate("crafting-table", "crafting"),
      candidate("ridge-trail", "exploration"),
    ],
  });
}

describe("synthetic quest preference journeys", () => {
  it("retains decline and silence in quest history without advancing a category preference", () => {
    const player = makeRuntime();
    for (const id of ["creek", "orchard"]) playQuest(player, candidate(id, "exploration"), "pin");

    for (const action of ["decline", "refuse", "ignore"] as const) {
      const quest = playQuest(player, candidate(`survey-${action}`, "exploration"), action);
      expect(quest.state).toBe("refused");
      expect(quest.transitions.at(-1)?.action).toBe(action);
      expect(quest.learningSignals).toHaveLength(1);
      expect(recommend(player)).toMatchObject({
        phase: "bootstrap",
        stablePreference: false,
        proposal: { missionId: "neutral-first-quest" },
      });
    }
    expect(player.getState().preferenceModel.profiles).toEqual([
      expect.objectContaining({ kind: "exploration", signalCount: 2 }),
    ]);
  });

  it("learns after three distinct choices and keeps the same preference after declines and reload", () => {
    const player = makeRuntime();
    for (const id of ["creek", "orchard", "lake"]) playQuest(player, candidate(id, "exploration"), "pin");
    for (const id of ["pottery", "weaving", "woodwork"]) playQuest(player, candidate(id, "crafting"), "decline");

    const hydrated = makeRuntime(player.getState().session.preferenceSignals);
    for (const runtime of [player, hydrated]) {
      expect(recommend(runtime)).toMatchObject({
        phase: "adaptive",
        stablePreference: true,
        proposal: { missionId: "ridge-trail" },
      });
      expect(recommend(runtime, false)).toMatchObject({ phase: "disabled", proposal: null });
    }
  });

  it("treats repeated pins and completion as one quest's evidence", () => {
    const player = makeRuntime();
    const quest = playQuest(player, candidate("creek", "exploration"),
      "pin", "pin", "accept", "activate", "begin-completion", "complete");

    expect(quest.learningSignals.map((signal) => signal.decision)).toEqual([
      "pinned", "pinned", "accepted", "completed",
    ]);
    expect(recommend(player)).toMatchObject({ phase: "bootstrap", stablePreference: false });
    expect(player.getState().preferenceModel.profiles).toEqual([
      { kind: "exploration", signalCount: 1, confidence: 0.95 },
    ]);
  });

  it("reduces historical mission outcomes consistently while retaining independent non-mission evidence", () => {
    const player = makeRuntime();
    const quest = playQuest(player, candidate("trail", "exploration"), "pin", "accept", "abandon");
    const failed = playQuest(player, candidate("lookout", "combat"), "accept", "activate", "fail");
    const declined = playQuest(player, candidate("loom", "crafting"), "decline");
    const historical = [
      ...quest.learningSignals,
      ...failed.learningSignals,
      ...declined.learningSignals,
      { signalId: "explicit-social", kind: "social", confidence: 0.9, source: "explicit" } as const,
    ];
    const expected = [
      { kind: "exploration", signalCount: 1, confidence: 0.8 },
      { kind: "combat", signalCount: 1, confidence: 0.7 },
      { kind: "social", signalCount: 1, confidence: 0.9 },
    ];

    expect(createPlayerSystemPreferenceModelState(historical).profiles).toEqual(expected);
    expect(makeRuntime(historical).getState().preferenceModel.profiles).toEqual(expected);
  });
});
