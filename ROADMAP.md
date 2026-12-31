# From a flight search to a payment decision

The first milestone is one useful result for one traveler. Start with a one-way, nonstop economy search from Boston to San Francisco on one date. Use Capital One miles as the common unit. Keep personal travel history, balances and credentials out of this repository.

## Sprint 4 — Put cash and awards on the same row

1. **Get one real pair of quotes.** Check a cash fare and a JetBlue TrueBlue award for the same departure. Record the operating flight, date, local times, airports, cabin, travelers, bags, fees, currency, source and observation time. If no award matches, keep the cash row. Use fictional equivalents in committed tests.
2. **Build the comparison before automating collection.** Accept manual quotes as the first input. Keep the itinerary separate from each price offer. An itinerary can have multiple award programs, several fare types or no award observation.
3. **Match conservatively.** Verify operating carrier and flight number, airports, local departure date and time for every segment. Flag uncertain codeshares. Check cabin, party size, baggage and fare restrictions before claiming savings. Show unmatched options separately.
4. **Calculate the decision.** Subtract the existing airline balance from required points, floor the shortfall at zero and apply verified transfer minimums, increments and ratios. Show miles spent, cash still due and leftover points. Distinguish the same-flight comparison from the cheapest acceptable alternative. Account for airline miles spent separately. Withhold value estimates when fees or relevant costs are unknown.
5. **Test one browser-assisted workflow.** Start with the airline’s public fare finder. Verify which fields survive navigation. Automate supported steps only. Keep sign-in and final verification with the traveler. Measure hands-on time against manual search.

**Exit test** — Reconcile three real comparisons by hand. Confirm that a mismatched departure cannot earn a savings claim, a failed lookup stays distinct from an empty result, and changing the wallet recalculates the answer without a new search.

## Sprint 5 — Reduce the manual work

- Add a replaceable cash source and one award source. Measure coverage, freshness, requests and cost per useful match before subscribing. Keep manual entry available. Run locally with a $20 monthly ceiling.
- Prefer direct, permitted searches. If coverage is poor, test a third-party feed as an optional input. Keep keys server-side and out of logs. Validate external fields and render them as text.
- Show results progressively. Separate unchecked, failed, stale, checked-empty and matched states. Record observation time independently for cash and awards.
- Reuse the workflow for a second domestic destination. Test nearby-airport substitutions and reject them unless explicitly requested.

**Exit test** — Cut hands-on time by half on repeat searches while preserving accurate matches. Document which sources and dates were actually checked.

## Sprint 6 — Handle connections and flexible dates

Test an international itinerary through two different hubs. Compare complete tickets, cabin per segment, local arrival dates, layovers and total charges. Separate award seats on individual legs do not establish a bookable through itinerary. Compare return trips against complete return fares.

Save favorite searches first. Cache observations only where permitted, with source-specific expiry and a visible age. Add background checks only after confirming access, request budgets and the value of repeated searches.

## Where the prototype fits

- `fixtures.js` supplies invented offers. Keep it for deterministic tests.
- `engine.js` filters offers and ranks them using one balance and a window-wide cash baseline. Add same-flight matching as a separate step before reusing the arithmetic.
- `app.js` renders the calculator. Keep data collection separate from rendering.
- `trips.js`, `chat.js` and `planner.js` preserve the existing trip, chat and road features.
- `test.cjs`, `chat_test.py` and `smoke.py` cover the current engine and browser flows.

Hotels, unified itineraries, language models and transaction execution stay outside these milestones.
