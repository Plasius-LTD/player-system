import { describe, expect, it } from "vitest";
import * as lifecycle from "../src/characters.js";

const policy = { checkpoints: [{ key: "name-confirmed", requiredFor: ["playable"] as const }] };
const ready = { lifecycleStatus: "playable", completedCheckpointKeys: ["name-confirmed"] };
const request = { version: "1.0.0", operationId: "restart-1", from: "old", to: "new", expectedRosterRevision: 12, expectedSourceVersion: "source-v4", expectedTargetVersion: "target-v2", expectedActorRevision: 41, expectedAuthorityEpoch: 5, selectionRef: "selection-12", confirmationRef: "confirm-1" };
const evidence = {
  version: "1.0.0", ownerId: "owner", sessionId: "session", worldId: "world", rolloutEnabled: true,
  selection: { ownerId: "owner", activeCharacterId: "old", revision: 12, reference: "selection-12" },
  source: { ownerId: "owner", id: "old", version: "source-v4", ...ready },
  target: { ownerId: "owner", id: "new", version: "target-v2", ...ready },
  sourceActor: { actorId: "old", worldId: "world", ownerId: "owner", mode: "player", providerId: "player", revision: 41, authorityEpoch: 5 },
  targetActor: { actorId: "new", worldId: "world", ownerId: "owner", state: "uninstantiated" },
  npcProviderId: "npc", operation: { id: "restart-1", status: "fresh" },
  confirmation: { ownerId: "owner", sessionId: "session", worldId: "world", origin: "direct-player", verified: true, playerProviderId: "player", npcProviderId: "npc", confirmedAt: 100, expiresAt: 150, request: { ...request } },
};
const prepare = (input: unknown = request, trusted: unknown = evidence, now: number = 120) => lifecycle.prepareActiveCharacterReplacement(input, trusted, now, policy);
const deny = (input: unknown = request, trusted: unknown = evidence, now = 120) => expect(() => prepare(input, trusted, now)).toThrow(lifecycle.CharacterLifecycleValidationError);

describe("explicit active-character replacement preparation", () => {
  it("returns immutable exact actor retirement proof and commit fences without mutating authorized roster", () => {
    const input = structuredClone(request), trusted = structuredClone(evidence);
    const prepared = prepare(input, trusted);
    expect(prepared).toEqual({ version: "1.0.0", operationId: "restart-1", ownerId: "owner", sessionId: "session", expiresAt: 150,
      expectedSourceVersion: "source-v4", expectedTargetVersion: "target-v2", expectedActorRevision: 41, expectedAuthorityEpoch: 5,
      retirementProof: { oldActorId: "old", oldWorldId: "world", oldPlayerProviderId: "player", nextActorId: "new", nextWorldId: "world", npcProviderId: "npc", expectedRosterRevision: 12, selectionRef: "selection-12", confirmationRef: "confirm-1" } });
    expect(Object.isFrozen(prepared)).toBe(true);expect(Object.isFrozen(prepared.retirementProof)).toBe(true);
    expect(input).toEqual(request);expect(trusted).toEqual(evidence);
    trusted.sourceActor.providerId = "changed"; expect(prepared.retirementProof.oldPlayerProviderId).toBe("player");
  });
  it("rejects malformed or replayed requests and mismatched current selection or row/actor versions", () => {
    for (const change of [{version:"2.0.0"}, {operationId:""}, {from:"new"}, {to:"old"}, {expectedRosterRevision:-1}, {expectedRosterRevision:11}, {expectedSourceVersion:"wrong"}, {expectedTargetVersion:"wrong"}, {expectedActorRevision:40}, {expectedAuthorityEpoch:4}, {selectionRef:"different"}, {confirmationRef:"different"}, {extra:true}]) deny({...request,...change});
    for(const input of [null,[],{}, {...request,from:42}, {...request,operationId:"invalid\0id"}]) deny(input);
    for (const status of ["committed", "pending", "unknown"]) deny(request,{...evidence,operation:{id:request.operationId,status}});
    deny(request,{...evidence,operation:{id:"other-op",status:"fresh"}});
    deny(request,{...evidence,selection:{...evidence.selection,activeCharacterId:"other"}});
    deny(request,{...evidence,selection:{...evidence.selection,revision:13}});
    deny(request,{...evidence,source:{...evidence.source,version:"source-v5"}});
    deny(request,{...evidence,target:{...evidence.target,version:"target-v3"}});
    deny(request,{...evidence,sourceActor:{...evidence.sourceActor,revision:42}});
    deny(request,{...evidence,sourceActor:{...evidence.sourceActor,authorityEpoch:6}});
  });
  it("requires independent current direct confirmation of exact replacement, scope and providers", () => {
    for(const change of [{origin:"model"}, {origin:"approved-proposal"},{verified:false},{ownerId:"foreign"},{sessionId:"other"},{worldId:"other"},{playerProviderId:"other"},{npcProviderId:"other"},{confirmedAt:121},{expiresAt:120},{expiresAt:NaN},{confirmedAt:NaN},{request:{...request,confirmationRef:"other"}}]) deny(request,{...evidence,confirmation:{...evidence.confirmation,...change}});
    deny(request,{...evidence,confirmation:undefined});deny(request,evidence,150);deny(request,evidence,NaN);
    deny(request,{...evidence,rolloutEnabled:false});deny(request,{...evidence,npcProviderId:"player"});
  });
  it("rejects foreign and missing authoritative actor/roster evidence, draft and prior retired actors", () => {
    for(const targetActor of [null,{...evidence.targetActor,state:"retired-npc"}, {...evidence.targetActor,state:"instantiated"}, {...evidence.targetActor,ownerId:"other"}, {...evidence.targetActor,actorId:"other"}, {...evidence.targetActor,worldId:"other"}]) deny(request,{...evidence,targetActor});
    for(const sourceActor of [null,{...evidence.sourceActor,mode:"retired-npc"},{...evidence.sourceActor,mode:"temporary-npc"},{...evidence.sourceActor,ownerId:"foreign"},{...evidence.sourceActor,worldId:"other"},{...evidence.sourceActor,actorId:"other"}]) deny(request,{...evidence,sourceActor});
    for(const [field,change] of [["source",{ownerId:"foreign"}],["target",{ownerId:"foreign"}],["source",{id:"other"}],["target",{id:"other"}],["target",{lifecycleStatus:"draft"}],["target",{completedCheckpointKeys:[]}],["source",{isDeleted:true}],["target",{isDeleted:true}],["selection",{ownerId:"foreign"}]] as const) deny(request,{...evidence,[field]:{...evidence[field],...change}});
    for(const trusted of [null,{},[],{...evidence,ownerId:""},{...evidence,sessionId:undefined},{...evidence,worldId:undefined},{...evidence,version:"2.0.0"},{...evidence,selection:null},{...evidence,source:null},{...evidence,target:null},{...evidence,operation:null}]) deny(request,trusted);
  });
});
