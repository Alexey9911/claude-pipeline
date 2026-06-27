# AI Game Starter Kit

A portable scaffold that encodes the method behind **World of ClaudeCraft** (a
polished, from-scratch Three.js/TypeScript MMO built with Claude Code). Drop this
folder into a new project and tell the agent to follow it.

The polish is NOT one magic tool. It is: **Claude Code (Opus 4.x) + a thick layer of
guardrails and orchestration** (per-directory CLAUDE.md rule files, purpose-built review
subagents, custom skills, multi-agent judge-panel Workflows) on a **determinism-enforced
architecture**, with **CC0 art** + **ElevenLabs-automated audio** so there is no manual
asset grind.

## What's inside
| File | Purpose |
|---|---|
| `KICKOFF.md` | **Start here.** The exact steps + the copy-paste prompt to give the agent. |
| `CLAUDE.md` | The project rules template (discipline that lets an AI iterate without regressions). |
| `.claude/agents/` | Review subagents: `code-reviewer`, `security-review`, `qa-checklist`. |
| `workflows/design-judge-panel.js` | A multi-agent Workflow: fan out N design approaches, judge, synthesize. |
| `guides/CC0-ASSETS.md` | What CC0 is + where to get free, ship-ready game art. |
| `guides/ELEVENLABS-AUDIO.md` | Automate voices, dialogue, and SFX with ElevenLabs (+ a template script). |
| `guides/REALTIME-FLY-GECKOS-NEON.md` | Multiplayer backend: Vercel + Fly.io + geckos.io UDP + **Neon** Postgres (with the gotchas). |
| `guides/AI-TOOLING.md` | find-skills, Context7/Meshy MCPs, the overall plan-first method. |

## Get it
Clone or download this repo and copy the folder into your new project, OR just point your
agent at the repo URL and say "read this whole repo and follow KICKOFF.md exactly".

## How to use (TL;DR)
1. Copy `CLAUDE.md`, `.claude/` into your new project root.
2. Open `KICKOFF.md` and paste its bottom prompt to the agent.
3. Let it install the stack skills, plan in `docs/prd/`, build behind seams, and review.
