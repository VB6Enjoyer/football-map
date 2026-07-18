# ⚽ Football World Map

An interactive world map of football clubs. Zoomed out you see club counts
per area; zoom in and the clusters break apart until each club appears as a
pin over its stadium. Clicking a pin opens a modal with club info.

**Current status: v0 proof of concept** — 19 hand-picked flagship clubs
across every confederation, hardcoded in `src/data/clubs.ts`, to validate
the map/cluster/pin/modal mechanics before building the data pipeline.

## Running locally

```bash
npm install
npm run dev
```

## Stack

- **React + TypeScript + Vite** — frontend
- **MapLibre GL JS** — map rendering, free and API-key-less
- **OpenFreeMap** — vector tiles (OpenStreetMap data), free, no key
- Clustering via MapLibre's built-in GeoJSON clustering; individual clubs
  render as DOM markers so pins can carry club colors (and later, crests)

## Roadmap

### Phase 1 — Proof of concept ✅ (this)
Hardcoded flagship clubs, clustering, color/initials pins, info modal.

### Phase 2 — Real data pipeline
- Supabase (Postgres) as the datastore; an offline ingestion script pulls
  clubs from **Wikidata** (SPARQL: club → stadium → coordinates → crest
  image → league) and writes clean rows. No live third-party API calls
  from the browser, ever.
- Start with Europe's top divisions, then expand league by league.
- Club crests from Wikidata/Wikimedia (P154) replace the initials badges.
- Manual-curation table for corrections and clubs the sources miss.

### Phase 3 — Scale
- Admin hierarchy per club (continent → country → region → city) so
  zoomed-out counts are semantic ("493 over France") instead of purely
  distance-based clusters.
- Server-side clustering / tiled data loading once club count makes
  shipping the full GeoJSON to the browser impractical (~tens of
  thousands of points).
- Scheduled refresh job (e.g. weekly) to re-sync from sources without
  hammering their APIs.

### Phase 4 — The far-fetched dream
Every club on Earth. Lower-division and amateur clubs via national FA
registries, OpenStreetMap stadium data, and community submissions.
