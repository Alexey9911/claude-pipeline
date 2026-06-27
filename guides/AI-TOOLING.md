# AI tooling - the method, not a magic tool

The polish comes from layering these, in order:

## 1. Rule files (the cheapest, highest-leverage thing)
- A root `CLAUDE.md` + a short one per major directory. Encode invariants the agent MUST
  keep (determinism, core purity, no emojis, module-first). The agent re-reads them every
  session, so they compound. Mirror to `AGENTS.md` (Codex) / `GEMINI.md` if you use those.

## 2. Skills (find-skills) - install your stack's expertise
```bash
npx skills find "three.js"          # discover packages
npx skills add <owner/repo> -g -y   # install
```
Recommended for a Three.js game: `cloudai-x/threejs-skills` (the full set),
`obra/superpowers` (brainstorming, writing-plans, TDD, systematic-debugging, code-review),
`anthropics/skills@frontend-design`, `nexu-io/open-design@color-expert`. Browse skills.sh.

## 3. MCP servers - give the agent real tools
- **Context7** - pull up-to-date library docs before using an unfamiliar API (stops the
  agent from hallucinating old signatures).
- **Meshy** - text/image -> 3D GLB, for the few bespoke props CC0 packs do not cover.
- **ElevenLabs** - audio generation (or use the CLI scripts in ELEVENLABS-AUDIO.md).
- (Optional) Supabase / Neon / Vercel / Fly MCPs for backend + deploy.

## 4. Review subagents - quality gates
Purpose-built read-only reviewers spawned AFTER a feature, by a FRESH agent (never the
implementer): coverage review, security review, QA checklist. See `.claude/agents/`.

## 5. Workflows - multi-agent orchestration for the hard parts
For wide design decisions (world/lore/content/art-direction) or exhaustive reviews, fan out
N agents, judge them, synthesize. See `workflows/design-judge-panel.js`. This is how the
WoC content (zones/quests/items) was designed: a brief -> N proposals -> judge panel ->
synthesized master spec.

## 6. Plan-first discipline
Every feature gets a short PRD (`docs/prd/`) and a phase plan before code. The plan is the
spec the implementation and the review both check against. This is the single biggest
difference between "clone a repo and vibe" and a polished result.

## The recipe in one line
Claude Code + per-directory CLAUDE.md + stack skills + Context7/Meshy/ElevenLabs MCPs +
review subagents + judge-panel Workflows + a determinism-enforced architecture + CC0 art.
