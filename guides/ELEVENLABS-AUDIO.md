# Audio - automate everything with ElevenLabs

World of ClaudeCraft generated 100% of its audio with ElevenLabs via three one-time CLI
scripts (gated by `ELEVENLABS_API_KEY`). Mirror this so you never hand-record anything.

## The three pipelines
1. **A designed voice per NPC** - Text-to-Voice (`eleven_multilingual_ttv_v2`): turn a
   text prompt ("gravelly old priest, weary") into a permanent custom voice id, saved per NPC.
2. **Dialogue lines** - TTS (`eleven_multilingual_v2`): synthesize an mp3 for every line,
   keyed by `<npc>/<line-id>.mp3`, using that NPC's voice id.
3. **Sound effects** - the **Sound Effects API** (`/v1/sound-generation`): one mp3 per SFX
   from a text prompt ("metal sword hit", "fireball whoosh", "level-up chime").

Keep a JSON/TS manifest of `{ id -> prompt }` so generation is reproducible and idempotent
(skip anything already on disk unless `--force`).

## Minimal template - SFX generator
```js
// scripts/gen_sfx.mjs  ->  node scripts/gen_sfx.mjs [--force]
import { mkdir, writeFile, access } from 'node:fs/promises';
const KEY = process.env.ELEVENLABS_API_KEY;
if (!KEY) { console.error('ELEVENLABS_API_KEY not set'); process.exit(1); }
const FORCE = process.argv.includes('--force');
const OUT = 'public/audio';
const SFX = {
  'sfx-sword':    'a short, crisp metal sword hit, no music',
  'sfx-fireball': 'a whooshing magical fireball cast, short',
  'sfx-levelup':  'a bright triumphant level-up chime, short',
  // ... your manifest
};
await mkdir(OUT, { recursive: true });
for (const [id, prompt] of Object.entries(SFX)) {
  const path = `${OUT}/${id}.mp3`;
  if (!FORCE && await access(path).then(() => true).catch(() => false)) { console.log('skip', id); continue; }
  const res = await fetch('https://api.elevenlabs.io/v1/sound-generation', {
    method: 'POST',
    headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: prompt, duration_seconds: null, prompt_influence: 0.4 }),
  });
  if (!res.ok) { console.error(id, res.status, await res.text()); continue; }
  await writeFile(path, Buffer.from(await res.arrayBuffer()));
  console.log('wrote', path);
}
```
TTS lines use `POST https://api.elevenlabs.io/v1/text-to-speech/<voiceId>` with
`{ text, model_id: 'eleven_multilingual_v2' }`. Voice design uses the Text-to-Voice
endpoints to mint a `voiceId` from a prompt, which you then reuse for that NPC's lines.

## Notes
- It is one-time generation: run it once, commit the audio (or host it), done.
- There is also an official ElevenLabs MCP if you prefer driving it from the agent.
- Background music: ElevenLabs Music, or use CC0 tracks (incompetech, OpenGameArt CC0).
- Load with your engine's audio system (e.g. Phaser `this.load.audio`, or WebAudio).
