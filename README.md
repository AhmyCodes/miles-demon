# Miles Demon

An offline travel planning prototype with named trips, a scripted travel chat and a deterministic points calculator. All routes, names, schedules, pricing and availability are synthetic. Airport codes are placeholders. The displayed snapshot date and offer ages are simulated. No external travel services, model, bookings or payments.

## Run locally

From this directory with Python 3 installed, run

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Open http://127.0.0.1:8765/ and stop the server with Ctrl+C. Only serve a trusted local checkout. The server exposes the working directory to local processes.

## Try two trips

- Start with “three people, two nights, $300 each”. Try “rainy day”, then “leave at 2pm”. A closed venue drops out of the plan. The loop assumes one car, up to six people and one to seven nights.
- Choose **New trip**, name it and enter “Fly GLN to BAY with 15k points, carry-on only”. Try “avoid connections”. Open the calculator for dates and limits. Other demo routes are FEN to MST and the reverse.
- Switch back to the first trip. Each journey remembers its active tab, fields and last 30 turns per mode. Reset clears the selected trip. Delete removes it. Removing the last trip starts a fresh sample.

Chat auto-saves locally in plaintext in this browser origin. Use fictional inputs only. The calculator has an independent Save button shared across trips on this origin. Reset & forget clears that saved calculator brief. Apply returns the displayed inputs to the current trip. No cloud sync.

## Decision model

The parser recognizes limited English patterns and may miss or misinterpret constraints. Review the plan after each turn. A field revision rebuilds the itinerary and ledger. Road costs include lodging, fuel, tolls, tickets, meals and parking. A day or venue can be infeasible. Food preferences remain unverified.

The flight engine filters constraints and stale or incomplete records, rounds bank transfers up by program block and ranks eligible options by cash plus the subjective cost of points. Yield compares savings to the cheapest eligible cash flight across the window. Separate tickets carry missed-connection risk. No cash comparator means no yield.

## Verify

Run the following with Node 24 and Python 3.12. For the browser checks keep the local server running in another terminal. Use an isolated Python environment. A system Chromium on PATH is used if available.

```sh
node test.cjs
node --test timeline.test.cjs
python3 -m pip install playwright==1.62.0
python3 -m playwright install chromium
python3 chat_test.py
python3 timeline_test.py
python3 smoke.py
```

See [ROADMAP.md](ROADMAP.md) for the next milestones. License unspecified.

## Storage recovery

If the saved collection cannot be read or has an incompatible structure, the planner opens a temporary sample and leaves the original trip data untouched. Changes in that session disappear on reload. The calculator uses separate storage.

## Timeline demo

Open **Timeline** on a fresh sample. Send each phrase separately.

| Message | Expected result |
|---|---|
| Two people | $896 cash and 20,000 points for two fares, one car and the two-night ground plan |
| Switch to gallery | $912 after $24 of tickets replace $8 parking |
| Add dinner | $912 known subtotal and an unknown total until dinner is priced |
| No bag | A separate-ticket flight arrives too late for the pickup buffer |
| Pickup at 8am | Pickup conflict clears. Separate-ticket risk remains |

The timeline reads the active journey's air and road settings. Edits update those settings. Road party size scales fares. The per-person flight cash ceiling still applies, the bank balance is shared equally, and the road budget is compared against the group's combined known spend. The same offer is used for all travelers. The flight tab continues to compare a single traveler. Unpriced items never certify affordability.

Every synthetic airport connects to the same fictional loop. Flight departures use 22:00 local time, fixed offsets without daylight saving, and the next calendar morning for pickup. The demo assumes a 45-minute airport buffer, one hour to Fernwick and a flat $90 shared car. The itinerary ends in Fernwick without a return flight. The cabin is the lodging fixture. No overnight airport accommodation is included. The optional dinner is an extra charge separate from groceries. Times and prices are unverified. Chat recognizes limited patterns, including “check out at 12pm” and “skip the stop”. Check each edit.

Version 4 validates stored overrides and adds a timeline thread per journey. The previous collection is removed only after a new copy is written and read back successfully. Avoid editing the same collection in several tabs. Calculator storage is unchanged.
