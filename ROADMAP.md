# Product and engineering plan

## Current design

- trips.js owns the saved collection, active journey, mode and intent routing. chat.js manages local persistence, presentation and calculator handoff.
- planner.js converts a message plus a pending question into a partial brief. The orchestrator merges fields and recomputes a single plan. Read-only fixture tools provide drive, stops, stay, meal and flight data.
- engine.js and fixtures.js separate deterministic pricing from synthetic inventory. No execution tools exist. Transaction requests produce a planning-only reminder.
- test.cjs replays language cases and checks arithmetic and scheduling. Browser tests exercise the public entry point at two viewport sizes and the standalone calculator.

## Next decisions

1. Add a single trip timeline spanning flights, ground transport, hotels, dining and activities. Version schemas and migrate local state. Add opt-in device-only preferences with per-trip overrides, undo and full erasure. Record source, observed time, expiry and uncertainty for every claim.
2. Replace the pattern parser behind a validated intent contract when authorized. A model may propose fields and read-only tool requests. Code must validate constraints, resolve ambiguity, compute prices and reject unauthorized actions. Expand synthetic evaluations for negation, time zones, duplicate stops, missing prices and stale data.
3. Review provider licensing, attribution, retention, geographic coverage, pricing and spending limits before enabling maps, live search or any paid integration. Use a backend with server-only secrets, minimal fields, redacted logs and consent for new data sharing. Never send entire histories by default.
4. Require fresh evidence and explicit separate approvals for each future booking, payment, transfer or notification. Bind approval to the exact itinerary revision and terms. Reconcile receipts before retrying.
