# Miles Demon

**Should I pay cash or use miles for this flight?**

A cash fare might be in one tab, an award seat in another, and the transfer rules in a third. Even after finding the same flight twice, I still have to work out how many credit card miles it takes, what I’ll pay in fees, and whether the seat is still available.

I’m building Miles Demon to do that research in one place. The long-term goal is a personal travel companion that helps me go from a trip idea to a complete itinerary. The first goal is narrower. Search once and see cash and reward options side by side for the flights I’d actually take.

## What I want to see

Illustrative example for one traveler, one way, with equivalent fare conditions. These are fictional quotes.

| Flight | Cash fare | Airline award | Capital One miles needed | Cash avoided |
|---|---:|---:|---:|---:|
| 8:15 AM · nonstop | $265 | 12,000 points + $15 | 20,000 | $250 |
| 1:40 PM · nonstop | $210 | No matching quote | Unknown | — |

At an assumed 5:3 transfer ratio and zero airline balance, the morning award saves 1.25¢ per Capital One mile against that same flight. If either departure works, the afternoon cash fare changes the decision. Taking the morning award would save $195 against that alternative, or about 0.98¢ per mile.

Each quote should show its source and when it was checked. Missing award data should never be presented as proof that a flight is sold out.

## What works today

Sprint 3 is an offline prototype. It includes a points calculator, named trips, scripted chat and a road planner. All routes, prices, schedules, availability and timestamps are simulated. The comparison above is a design example. The app does not yet search live fares, access loyalty accounts, book flights or transfer points.

The [flight research roadmap](ROADMAP.md) explains how we’ll test the first real comparison. Work on the broader itinerary planner is paused.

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
