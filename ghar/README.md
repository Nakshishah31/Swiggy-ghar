# Swiggy Ghar

**Home-style meals, on a hostel-friendly routine.**

Swiggy Ghar is a full-stack prototype for meal subscriptions for students at Nirma University. Students set food preferences, choose a meal plan, browse matching meals, place or skip orders, and track a simulated delivery.

> **Prototype notice:** This project is a demo, not a live food-ordering or payment service. Menu data, prices, billing, hostel batching, and delivery tracking are illustrative or simulated.

## Features

- Food profiles for vegetarian, Jain, and non-vegetarian diets, spice preference, no onion/garlic, dairy avoidance, meal slot, and budget.
- Weekly and monthly meal plans, plus a single-meal option.
- Profile-matched menus that rotate by date, meal slot, and shuffle seed.
- Subscription pause/resume, day-skip controls, and meal counters.
- Order placement, automatic cutoff picks, delivery-stage tracking, and meal ratings.
- A responsive demo UI with a live activity/system view.
- The shared demo account is reset whenever the app page is opened or reloaded.
- A replaceable MCP adapter: simulated by default, with an unfinished real-client skeleton.

## Requirements

- Node.js 18 or later
- npm (included with Node.js)

The project has no third-party npm dependencies.

## Run locally

From the project directory (the one containing `package.json`):

```sh
npm start
```

Or run the server directly:

```sh
node server.js
```

Open [http://localhost:3000](http://localhost:3000). The server uses port `3000` by default and honors the `PORT` environment variable when provided by a hosting platform.

## Project layout

```text
server.js         HTTP server, API routes, and static-file serving
public/index.html Demo UI
data/catalog.js   Sample kitchens, meals, plans, and schedule
lib/store.js      JSON-file persistence
mcp/index.js      Selects the configured MCP adapter
mcp/mock.js       Simulated restaurant, menu, order, and tracking operations
mcp/real.js       Real MCP client skeleton (requires implementation/configuration)
db.json           Local demo-user data
```

## API

All routes are served by the same Node server. JSON request bodies are expected for `PUT` and `POST` routes.

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/state` | Current profile, plan, meal count, orders, stats, and activity log |
| `GET` | `/api/plans` | Available plans |
| `PUT` | `/api/profile` | Save diet, spice, food restrictions, meal slot, and budget |
| `POST` | `/api/subscription` | Start a plan with `{"planId":"w1"}` |
| `POST` | `/api/subscription/pause` | Pause/resume with `{"paused":true}` |
| `POST` | `/api/subscription/skip` | Toggle a scheduled day with `{"date":"Mon 21 Dec","skip":true}` |
| `GET` | `/api/menu/today?slot=Lunch&seed=0` | Get profile-matched meal options; accepts `date`, `slot`, and `seed` query parameters |
| `POST` | `/api/orders` | Place a selected meal with `{"mealId":1,"slot":"Lunch","date":"Mon 21 Dec","seed":0}` |
| `POST` | `/api/orders/cutoff` | Place the default meal for a slot/date if no choice was made |
| `POST` | `/api/orders/rating` | Rate the latest delivered order with `{"rating":5}` |
| `POST` | `/api/reset` | Reset the current demo user's state |

Plan IDs are `w1` (6 meals), `w2` (12 meals), `m` (26 meals), and `s` (single meals). The schedule returned by `/api/state` contains the valid date values for the current demo week.

### Simulate another student

Requests default to the `demo` user. Set the `x-user-id` header to use a separate demo profile:

```sh
curl -H "x-user-id: student-2" http://localhost:3000/api/state
```

This header is only a demo convenience; it is **not authentication**. The browser UI uses the shared `demo` account, so opening or reloading it resets that account for everyone using the demo.

## MCP configuration

The app uses the simulated adapter unless `SWIGGY_MCP_MODE=real` is set. The mock adapter supplies sample restaurants and meals and advances order stages automatically.

The real adapter in `mcp/real.js` is only a skeleton. Its tool names are unset, and it requires a compatible MCP endpoint and credentials. Do not select real mode until you have implemented and verified the tool mappings and response shapes.

When configuring a real MCP service, provide these environment variables through your local shell or deployment platform's secret/environment-variable settings:

- `SWIGGY_MCP_MODE=real`
- `SWIGGY_MCP_URL` — MCP HTTP endpoint
- `SWIGGY_MCP_TOKEN` — bearer token; keep it secret and out of source control

## Data and deployment

Demo data is stored in `db.json` by `lib/store.js`. The file is local to the running app and is not suitable for concurrent or production use.

For a quick demo deployment, publish this project to GitHub and create a Node.js web service with:

- **Build command:** `npm install`
- **Start command:** `npm start`
- **Root directory:** the directory containing `package.json` (if the repository has this project nested inside it)

The server honors the platform-provided `PORT`. Check your host's filesystem persistence policy before deploying: some free hosting instances discard local file changes when they restart or redeploy. For persistent or multi-user production data, replace the JSON store with a database and add real authentication, authorization, and operational error handling.

## License

No license is currently specified. Add a `LICENSE` file before redistributing this project if you want to grant reuse rights.
