# <PROJECT NAME>

<One-paragraph description: what the game is, the stack, the core idea.>
Stack: TypeScript (ESM, `strict`) - Three.js renderer - (optional) `ws` server + Postgres -
Vite + Vitest. No UI framework; tiny dependency set.

> This file is the canonical source of truth for the agent. Keep it current. Add a short
> CLAUDE.md inside each major directory with that area's local rules as the code grows.

## Architecture (the load-bearing ideas)
- **One core, multiple hosts.** The deterministic `src/sim/` (or core/) runs unchanged in
  the browser, the server, and any headless tool. It has ZERO DOM/render/network imports.
- **The renderer/UI read the world; they never mutate it.** Presentation talks to the core
  through one seam (an `IWorld`-style interface), never to concrete state.
- **(Multiplayer) The server is authoritative.** Clients send intent; every outcome
  (combat, loot, economy) resolves inside the shared core on the server. The client renders.

## Invariants - YOU MUST keep these
- **Determinism.** Fixed tick. All randomness goes through a seeded `Rng`; **never
  `Math.random`, `Date.now`, or `performance.now`** in core logic. Same seed = same world.
- **Core purity.** `src/sim/` imports nothing from `render/`/`ui/`/`net/`/three. Add a test
  (`tests/architecture.test.ts`) that scans every core file and FAILS the build on a DOM/
  render import or a nondeterminism call. This is what lets the AI move fast safely.
- **Real-world formulas.** Use real domain math (physics, game balance) - do not invent numbers.
- **Never commit secrets / `.env`.** Gate dev/cheat commands behind an env flag, never in prod.

## Conventions
- ESM + strict TypeScript everywhere. 2-space indent; match the surrounding file.
- Keep the dependency set tiny. Do not add packages or UI frameworks without a clear need.
- **No em dashes, en dashes, or emojis** anywhere: code, comments, docs, commits, or UI copy.
  Use commas, colons, parentheses, or "to" for ranges.
- Conventional Commits with a scope: `feat(render): ...`, `fix(sim): ...`, `test(net): ...`.
- No placeholder code or TODO-driven implementations. Build the real thing, small.

## Modularity - module-first for new code
NEW self-contained behavior belongs in its own small module behind an existing seam, not
bolted onto a monolith. Extract on the rule of three (a third copy, or one block with a
single nameable responsibility, earns its own module). Never abstract for one use or a
hypothetical future. Lift pure logic (geometry, formatting, state resolution) out of DOM/
render modules into a host-agnostic module a Vitest imports directly.

## Workflow for the agent
1. Plan first: a short PRD in `docs/prd/<feature>.md` before touching code. Wide design
   decisions go through the judge-panel Workflow (see the starter kit's `workflows/`).
2. Build behind a seam, in a small testable module. Add or update Vitest tests.
3. Fix bugs test-first (failing test that reproduces, then the smallest change to green).
4. Before declaring done, spawn a FRESH review subagent (code-reviewer; security-review if
   multiplayer; qa-checklist before merge). Anchor "done" on a check you can run
   (`npx vitest run <file>`, `npm run build`, the architecture test), never on "looks done".

## Assets
- 3D + PBR textures + HDRIs: CC0 packs only (KayKit, Quaternius, Kenney, ambientCG, Poly
  Haven). Optimize with `gltf-transform` (meshopt + prune). Bespoke gaps: Meshy MCP.
- Audio: automate with ElevenLabs (voice per NPC, TTS lines, SFX API).
- Textures you can: generate procedurally on a canvas at runtime (no image files).
