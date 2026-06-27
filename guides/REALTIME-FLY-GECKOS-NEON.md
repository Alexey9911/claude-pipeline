# Realtime multiplayer backend: Vercel + Fly.io + geckos.io (UDP) + Neon

A copy-paste stack for **fast, pro-feeling** realtime games in the browser: the hot path
(player input + world snapshots, 20-60 Hz) travels over **UDP/WebRTC (geckos.io)** instead
of TCP, with **automatic fallback to WebSocket/socket.io** so it never breaks. The DB is
**Neon** (dedicated Postgres, generous free tier), NOT shared Supabase.

Distilled from a working SOLBALL/MobLands/World-of-ClaudeCraft deploy. A live reference
implementation is the `wow-claude` project (`server/realtime.ts`, `Dockerfile.fly`,
`server/db.ts`).

## When to use this
- **Use it** for action/physics/PvP games at 30-60 Hz, competitive or money-on-the-line.
  The difference is huge on wifi/mobile/long distance (where TCP stutters).
- **Do NOT use it** for turn-based games, chat apps, or dashboards. Plain WebSocket + Neon
  is simpler and enough. UDP there is over-engineering.

## Architecture
```
  Browser (Vercel)                         Fly.io (1 Node machine)            Neon
  ┌───────────────────┐                    ┌──────────────────────────┐      ┌──────────┐
  │ ws/socket.io      │ ── WebSocket/TCP ─▶│ http + ws/socket.io      │ ─pg─▶│ Postgres │
  │  (login/chat/save)│ ◀──────────────────│  (RELIABLE path)         │      └──────────┘
  │ @geckos.io/client │ ── signalling ────▶│ @geckos.io/server        │
  │  (input/snapshot) │    (HTTPS, same pt)│  (same http server)      │
  │                   │ ══ UDP/WebRTC ════▶│  udp :20000 (hot path)   │
  └───────────────────┘   (DataChannel)    └──────────────────────────┘
```
- **Same HTTP port** serves your reliable transport + the geckos WebRTC signalling. Only the
  DATA goes over UDP (one multiplexed port, 20000).
- **Server is authoritative:** it runs the sim at the tick rate; the client predicts its own
  avatar and interpolates others. geckos only changes the TRANSPORT, not who decides outcomes.
- **Golden rule:** UDP ONLY for the hot path (input + snapshot). Everything that must not be
  lost (login, chat, payments, **character save**) stays on ws/socket.io.

## Dependencies
```bash
npm i @geckos.io/server @geckos.io/client   # v3.x uses werift (pure-JS WebRTC) - no node-gyp
```

## Server: a gated geckos module (dynamic import, env-gated)
Keep it in its own file, dynamically imported and gated by `GECKOS_ENABLED`, so a host
without UDP behaves exactly like ws-only. Auth the channel with a **private random token**
(never the socket id). The same `handleInput` is shared by both transports; snapshots go to
each client over its own transport (UDP if a live channel, else ws). For the full module see
`wow-claude/server/realtime.ts`. The Fly-specific bind:
```js
// Fly delivers inbound UDP ONLY to fly-global-services - resolve it and pass bindAddress,
// or ICE stays "checking" forever.
const ip = await dns.promises.lookup(process.env.GECKOS_BIND, { family: 4 });
geckos({ portRange: { min: 20000, max: 20000 }, multiplex: true, bindAddress: ip.address,
         cors: { origin: '*', allowAuthorization: true } });
```

## Client: dual transport with fallback
`VITE_GECKOS_URL` empty -> geckos disabled (all ws). Set it to the Fly origin to activate.
Create the channel once (after the server hands you the private token), send input over UDP
when the channel is live else ws, and route snapshots through the SAME handler regardless of
transport. Reset the channel on reconnect. See `wow-claude/src/net/online.ts`.

## Database: Neon (not shared Supabase)
The DB is OFF the realtime path - it only persists (accounts, characters, leaderboard;
batched autosave ~30 s). So any Postgres works; we use **Neon** for a DEDICATED, generous
free tier (escape the "2 free projects per Supabase org" squeeze).

- Provision (no CLI needed - the CLI can hang; the REST API is reliable):
  ```bash
  # get org id
  curl -H "Authorization: Bearer $NEON_API_KEY" https://console.neon.tech/api/v2/users/me/organizations
  # create project (returns connection_uris[0].connection_uri = your DATABASE_URL)
  curl -X POST -H "Authorization: Bearer $NEON_API_KEY" -H "Content-Type: application/json" \
    -d '{"project":{"name":"my-game","region_id":"aws-us-east-1","org_id":"org-..."}}' \
    https://console.neon.tech/api/v2/projects
  ```
- **Connection:** `postgresql://USER:PASS@ep-xxxx.us-east-1.aws.neon.tech/neondb?sslmode=require`.
  Use the `pg` Pool with `ssl: { rejectUnauthorized: false }`. Put everything in the **`public`
  schema** (dedicated DB = no namespace). Then no session-only startup options are needed, so
  it works on EITHER Neon endpoint (direct or `-pooler`). Keep the Fly machine's pool warm
  (it never sleeps) so Neon's scale-to-zero never cold-starts you.
- **Region:** put Neon near Fly (`iad` <-> `aws-us-east-1`) to minimize write latency.

## Fly deploy
`Dockerfile` (Node 22 - older Node lacks native WebSocket some libs need):
```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
# CRITICAL: do NOT use `npm ci --ignore-scripts` - geckos' WebRTC dep needs its install
# script. If you strip husky's prepare to keep CI happy, drop ONLY prepare:
RUN npm pkg delete scripts.prepare && npm ci --omit=dev
COPY . .
EXPOSE 8123/tcp
EXPOSE 20000/udp
CMD ["node", "server/index.js"]
```
`fly.toml`:
```toml
app = "my-game-realtime"
primary_region = "iad"
[build]
  dockerfile = "Dockerfile"
[env]
  PORT = "8123"
  GECKOS_ENABLED = "1"
  GECKOS_UDP_PORT = "20000"
  GECKOS_BIND = "fly-global-services"   # required on Fly for inbound UDP
[http_service]
  internal_port = 8123
  force_https = true
  auto_stop_machines = false            # a game server must not sleep
  min_machines_running = 1
[[services]]                            # the UDP DataChannel
  protocol = "udp"
  internal_port = 20000
  [[services.ports]]
    port = 20000
[[vm]]
  size = "shared-cpu-2x"                # bump to performance-2x for heavy PvP (dedicated CPU)
  memory = "1024mb"
```
Commands:
```bash
fly apps create my-game-realtime
fly ips allocate-v4 --app my-game-realtime --yes        # UDP needs a DEDICATED IPv4
fly secrets set --app my-game-realtime DATABASE_URL='postgresql://...neon.tech/...'
fly deploy --app my-game-realtime --ha=false            # single machine: state lives in RAM
fly logs --app my-game-realtime                         # expect "[geckos] UDP ... ACTIVE"
```
Frontend (Vercel): set `VITE_API_ORIGIN` and `VITE_GECKOS_URL` to the Fly URL, redeploy.

## The 3 gotchas that cost everyone a day
| Symptom | Cause | Fix |
|---|---|---|
| geckos never loads -> 404 on `/.wrtc/` -> the browser shows a CORS error | `npm ci --ignore-scripts` skipped geckos' native WebRTC install (`node-datachannel`) | drop only `prepare`, keep install scripts; OR bundle the server and copy `node_modules` to the runtime stage |
| ICE stuck "checking", UDP never connects | Fly delivers UDP only to `fly-global-services`, not `0.0.0.0` | `GECKOS_BIND=fly-global-services` resolved to an IP and passed as `bindAddress` |
| WebRTC channel never opens | no dedicated IPv4 (shared IP does not route UDP) | `fly ips allocate-v4` (~$2/mo) |

Also: `cors: { origin:'*', allowAuthorization:true }` on the geckos server (the cross-origin
frontend sends an `Authorization` header in the handshake).

## CORS for the cross-origin frontend
The Vercel page calls the Fly API cross-origin, so the Fly server must send
`Access-Control-Allow-Origin` for the Vercel origin. Keep an allowlist env (e.g. `WEB_ORIGINS`)
and reflect a matching `Origin`. (See `wow-claude/server/main.ts` `maybeCors`.)

## Rollback (instant, no code change)
- Frontend: clear `VITE_GECKOS_URL` on Vercel + redeploy -> everything over ws.
- Server: `GECKOS_ENABLED=0` + redeploy -> the geckos module never loads.
Neither touches game logic: UDP is an additive transport, never a replacement.
