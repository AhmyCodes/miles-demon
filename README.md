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
python3 -m pip install playwright==1.62.0
python3 -m playwright install chromium
python3 chat_test.py
python3 smoke.py
```

See [ROADMAP.md](ROADMAP.md) for the next milestones. License unspecified.

## Sprint 3 storage recovery

If the saved collection cannot be read or has an incompatible structure, the planner opens a temporary sample and leaves the original trip data untouched. Changes in that session disappear on reload. The calculator uses separate storage.
