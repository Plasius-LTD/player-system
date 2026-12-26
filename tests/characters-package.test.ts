import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";

it("uses the actual packed character entry in ESM, CJS, strict types and a portable bundle", () => {
  const require = createRequire(import.meta.url);
  const temporary = mkdtempSync(join(tmpdir(), "character-consumer-"));
  const run = (cmd: string, args: string[], cwd = process.cwd()) => execFileSync(cmd, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  try {
    run(process.execPath, [require.resolve("tsup/dist/cli-default.js")]);
    const result = JSON.parse(run("npm", ["pack", "--json", "--ignore-scripts", "--pack-destination", temporary]));
    const consumer = join(temporary, "consumer"); mkdirSync(consumer);
    writeFileSync(join(consumer, "package.json"), JSON.stringify({ private: true, type: "module" }));
    run("npm", ["install", "--ignore-scripts", "--no-audit", "--no-fund", "--no-package-lock", join(temporary, result[0].filename)], consumer);
    const exercise = `
      const policy={checkpoints:[{key:'name-confirmed',requiredFor:['playable']}]};
      const created=module.normalizeCharacterCreation({displayName:' Invented Traveller ',mode:'playable',completedCheckpointKeys:['name-confirmed']},policy);
      const record={id:'example',...created};module.assertCharacterSelectable(record,'example',policy);
      if(!module.characterReadiness(created.lifecycleStatus,created.completedCheckpointKeys,policy).readyForSelection)throw Error('not ready');
      if(module.characterReadiness('draft',[],policy).readyForSelection)throw Error('draft admitted');
    `;
    run(process.execPath, ["--input-type=module", "-e", `const module=await import('@plasius/player-system/characters');${exercise}`], consumer);
    run(process.execPath, ["-e", `const module=require('@plasius/player-system/characters');(async()=>{${exercise}})().catch(()=>process.exit(1));`], consumer);
    run(process.execPath,["--input-type=module","-e","const m=await import('@plasius/player-system');if(!Object.keys(m).length)throw Error('legacy exports missing');"],consumer);
    run(process.execPath,["-e","if(!Object.keys(require('@plasius/player-system')).length)throw Error('legacy exports missing');"],consumer);
    for (const extension of ["mts", "cts"]) writeFileSync(join(consumer, `types.${extension}`), `import {normalizeCharacterCreation} from '@plasius/player-system/characters'; const result:ReturnType<typeof normalizeCharacterCreation>|undefined=undefined;void result;`);
    run(process.execPath, [require.resolve("typescript/lib/tsc.js"), "--noEmit", "--strict", "--skipLibCheck", "--module", "NodeNext", "--target", "ES2022", "types.mts", "types.cts"], consumer);
    const { buildSync } = require("esbuild");
    const bundle = buildSync({ stdin: { contents: "export {normalizeCharacterCreation} from '@plasius/player-system/characters';", resolveDir: consumer }, bundle: true, platform: "browser", write: false, format: "esm" });
    expect(bundle.outputFiles[0].text).not.toMatch(/node:|@azure|OPENAI_API_KEY/);
  } finally { rmSync(temporary, { recursive: true, force: true }); }
}, 90_000);
