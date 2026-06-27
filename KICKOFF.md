# KICKOFF — read this whole kit, then follow it EXACTLY

You are starting a new browser game (Three.js + TypeScript, optional Node `ws` server +
Postgres). Goal: AAA-grade polish with AI, the way World of ClaudeCraft was built. Do the
steps below BEFORE writing feature code.

## Step 0 — adopt the rules and tooling
- Copy `CLAUDE.md` to the project root and KEEP IT CURRENT. As the codebase grows, add a
  short `CLAUDE.md` in each major directory (`src/sim/`, `src/render/`, `src/ui/`, `server/`)
  with that area's invariants.
- Copy `.claude/agents/` (and any skills) into the project.

## Step 1 — install the stack skills (find-skills)
```bash
npx skills add cloudai-x/threejs-skills -y --skill "*"   # materials, shaders, lighting, postprocessing, textures, geometry, animation, loaders, interaction, fundamentals
npx skills add obra/superpowers -g -y                    # brainstorming, writing-plans, TDD, systematic-debugging, code-review
npx skills add anthropics/skills -g -y --skill "frontend-design"
npx skills add nexu-io/open-design -g -y --skill "color-expert"
```
Use the **Context7 MCP** to pull current library docs before using an unfamiliar API.
(See `guides/AI-TOOLING.md`.)

## Step 2 — plan before you build (this is where the polish comes from)
- For each system, write a short PRD in `docs/prd/<feature>.md` (goal, scope, data model,
  acceptance check) and a phase plan. Build only what the PRD scopes.
- For DESIGN decisions with a wide solution space (world/lore/content/art-direction), run a
  **judge-panel Workflow**: `workflows/design-judge-panel.js`. Fan out N approaches, score
  them with independent judges, synthesize the winner. Use the result as the spec.

## Step 3 — build behind seams, in small testable modules
- New behavior = a new focused module behind an existing seam (an interface, a content
  record, a `render/<thing>.ts`), NOT a block bolted onto a monolith. Extract on the rule
  of three. Keep the deterministic core free of DOM/render imports.
- Fix bugs test-first: a failing test that reproduces the bug, then the smallest fix.

## Step 4 — enforce quality with the review subagents
After each feature, spawn a FRESH agent for review (never the implementer):
- `code-reviewer` — coverage of correctness/requirement gaps (confidence + severity).
- `security-review` — auth, secrets, server-authority, input validation (if multiplayer).
- `qa-checklist` — the pre-merge gate (determinism, tests, build, parity).

## Step 5 — assets the cheap, legal, polished way
- **3D models + PBR textures + HDRIs: CC0 packs only** — KayKit, Quaternius, Kenney,
  ambientCG, Poly Haven. Free, commercial-OK, no attribution required. Optimize with
  `gltf-transform` (meshopt + prune). See `guides/CC0-ASSETS.md`.
- **Bespoke props** not in any CC0 pack: generate with the **Meshy MCP**.
- **Audio: automate with ElevenLabs** — one designed voice per NPC, TTS every dialogue
  line, every SFX via the Sound Effects API. See `guides/ELEVENLABS-AUDIO.md`.
- **Textures you can: generate procedurally on a canvas at runtime** (no image files) —
  ground detail, bark, roofs, icons, VFX atlases.

## Guardrails that make AI iteration safe
- Strict TypeScript, ESM, tiny dependency set. No placeholders / TODO-driven code.
- Determinism: seeded RNG only; never `Math.random` / `Date.now` / `performance.now` in
  core logic. Add a test that fails if the core imports DOM/render or uses nondeterminism.
- No em dashes, en dashes, or emojis anywhere (code, comments, docs, commits, UI copy).
- Conventional Commits with a scope.

---

## Copy-paste this to the agent at project start

> Read this entire starter-kit folder (KICKOFF.md, CLAUDE.md, guides/, workflows/, .claude/).
> Adopt CLAUDE.md as the project's rules and keep it updated; add a per-directory CLAUDE.md as
> the code grows. Install the stack skills in Step 1. For EVERY feature: first write a short
> PRD in docs/prd/, then build it behind a stable seam in a small, testable module, then spawn
> a fresh review subagent (code-reviewer; security-review if multiplayer; qa-checklist before
> merge). For wide design decisions, run the judge-panel Workflow in workflows/. Source ALL
> art from CC0 packs (guides/CC0-ASSETS.md), use the Meshy MCP only for gaps, and automate
> audio with ElevenLabs (guides/ELEVENLABS-AUDIO.md). Never use Math.random or Date.now in
> deterministic logic, and add a test that enforces core purity. No em dashes or emojis anywhere.
