# Product and engineering plan

## Current design

- trips.js owns the saved collection, active journey, mode and intent routing. chat.js manages local persistence, presentation and calculator handoff.
- planner.js converts a message plus a pending question into a partial brief. The orchestrator merges fields and recomputes a single plan. Read-only fixture tools provide drive, stops, stay, meal and flight data.
- engine.js and fixtures.js separate deterministic pricing from synthetic inventory. No execution tools exist. Transaction requests produce a planning-only reminder.
- test.cjs replays language cases and checks arithmetic and scheduling. Browser tests exercise the public entry point at two viewport sizes and the standalone calculator.

## Next decisions

1. Extend the existing cabin timeline to hotel alternatives. Add opt-in device-only preferences with per-trip overrides, undo and full erasure. Record source, observed time, expiry and uncertainty for every claim.
2. Replace the pattern parser behind a validated intent contract when authorized. A model may propose fields and read-only tool requests. Code must validate constraints, resolve ambiguity, compute prices and reject unauthorized actions. Expand synthetic evaluations for negation, time zones, duplicate stops, missing prices and stale data.
3. Review provider licensing, attribution, retention, geographic coverage, pricing and spending limits before enabling maps, live search or any paid integration. Use a backend with server-only secrets, minimal fields, redacted logs and consent for new data sharing. Never send entire histories by default.
4. Require fresh evidence and explicit separate approvals for each future booking, payment, transfer or notification. Bind approval to the exact itinerary revision and terms. Reconcile receipts before retrying.

## Delivery sequence

### Sprint 4 — One timeline per trip (implemented with fixtures)

timeline.js derives stable legs from road and air settings. timeline-view.js displays local times, shared and per-traveler charges, conflicts and incomplete prices. trips.js validates version 3 before migrating to version 4.

Release when a two-person flight plus a shared car and two hotel nights produces one reconciled total. Changing the flight must update conflicts without duplicating costs. Test reload, a cross-midnight arrival and failed migration.

### Sprint 5 — Reversible edits and preferences

Store revisions by journey. Show a proposed change and its price difference before applying it. Add undo, optional local defaults, per-trip overrides and an erase-all control covering both chat and calculator storage.

Release when undo restores the exact previous timeline and ledger, switching trips preserves overrides, and erasure survives reload. Replay ambiguous dates, negation and duplicate stops against the same validated intent contract.

### Sprint 6 — One read-only data source

Pilot flight search behind a disabled-by-default backend adapter after the provider review above. Send only approved search fields. Label each quote with source, observation time and expiry. Keep synthetic inventory in a separate demo mode.

Release when expired quotes cannot win a comparison, outages and rate limits preserve saved plans, and tests demonstrate that logs contain neither credentials nor chat text. Defer transactions until the approval and reconciliation controls above are independently tested.
