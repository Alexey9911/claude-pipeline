# CC0 assets - free, legal, ship-ready game art

## What CC0 means
**CC0 = Creative Commons Zero = a public-domain dedication.** The author **waives all
copyright**. You may use, modify, redistribute, and **sell commercially**, for **free**,
with **no permission and no attribution required**. It is the most permissive option there
is (technically a waiver, not a license). Attribution is a courtesy, not an obligation.

This is why CC0 packs are ideal for AI-built games: the agent can pull ship-ready art with
zero legal friction and zero cost, and spend its effort on code and integration instead.

> Always re-check each pack's stated license before shipping. Most of the sources below are
> CC0; a few items (e.g. some texture or audio packs) may differ. Keep a `CREDITS.md`.

## The go-to CC0 sources (what World of ClaudeCraft used)
| Need | Source | What you get | License |
|---|---|---|---|
| Characters + animations, dungeon kits, props | **KayKit** (Kay Lousberg) - kaylousberg.itch.io, github.com/KayKit-Game-Assets | rigged/animated characters, modular dungeons, weapons, furniture | CC0 |
| Animated creatures, nature, villages, props | **Quaternius** - quaternius.com, poly.pizza/u/Quaternius | wolves/dragons/etc., trees/rocks/grass, houses, barrels | CC0 |
| Modular kits + VFX sprites | **Kenney** - kenney.nl | nature/town/castle/pirate kits, particle pack | CC0 |
| PBR terrain/surface textures | **ambientCG** - ambientcg.com | grass/rock/ground/snow with normal+rough+ao | CC0 |
| HDRI environment maps (sky + IBL) | **Poly Haven** - polyhaven.com | photographic skies for lighting + reflections | CC0 |
| Water normal maps | **three.js** examples (r1xx) | waternormals.jpg etc. | MIT (attribution) |

Also useful: **poly.pizza** (CC0 model search), **OpenGameArt** (filter to CC0),
**Freesound** (filter to CC0) for raw audio if not using ElevenLabs.

## Optimize before shipping
Raw packs are heavy. Compress with `@gltf-transform/cli`:
```bash
npx @gltf-transform/cli optimize in.glb out.glb \
  --compress meshopt --texture-compress webp --prune
```
Prune unused animation clips, resize textures, merge instances. Keep raw packs out of git.

## Procedural is free too
Many surfaces never need an image file: generate them on a 2D canvas at runtime (ground
detail, bark, roofs, item/ability icons, VFX sprite atlases). Deterministic generation =
no asset to license, host, or load. Reserve real GLBs for props/characters/foliage.
