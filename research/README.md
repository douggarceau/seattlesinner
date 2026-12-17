# Research desk: how the data is organized

Four layers. A record moves forward only when it earns it.

1. `scrapes/<date>/` — raw scrape files exactly as uploaded. Never edited. Audit trail.
2. `leads.json` — every scraped lead, normalized and deduplicated by URL or Instagram handle, with matrix category IDs, a status (unverified, check, verified, awaiting_photo, published, rejected), a reason and a hook field. Rebuilt by `tools/leads_ingest.py`; hand-set statuses survive re-runs.
3. Verified rosters — `rollout-source-registry.json`, `photographer-source-roster.json`, `venue-event-source-roster.json`. Only people and places confirmed on a public professional page. These count toward the 500-person goal.
4. `story-queue.json` — dated hooks in the next 14 days with their confirmation URL and photo status. The daily run reads this first.

`band-activity.json` (from `tools/band_activity.py`) ranks bands by show nights in the site's rooms from setlist.fm scrapes. It says who to check first for upcoming dates; past shows are never stories.

Desk page with all of it: https://douggarceau.com/seattle-desk/
