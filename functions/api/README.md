# Pages Functions note

The MVP backend is implemented in `worker/index.ts` so local development can run through `wrangler dev` with static assets, WebSocket routing, and Durable Object bindings in one entrypoint.

If you later prefer file-based Cloudflare Pages Functions, this directory is reserved for `/api/*` handlers. Keep the same API contract:

- `GET /api/canvas/:room/state`
- `GET /api/canvas/:room/websocket`

Both should forward to the `CANVAS_ROOM` Durable Object selected with `env.CANVAS_ROOM.getByName(room)`.
