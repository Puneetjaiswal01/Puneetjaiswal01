# Portfolio website and apps

This site presents three independent engineering demos inspired by public resume topics. It uses ES modules, HTML and CSS with no build step.

| App | Design |
| --- | --- |
| Expense Notebook | Parses decimal amounts into integer paise, aggregates totals by category, validates stored records, and persists entries in local storage. It has no backend. |
| Offline Sync Lab | Keeps a queued edit’s original revision, detects an intervening server update, and lets the user choose which edit survives. The server exists only in memory. |
| Startup Benchmark | Uses nearest-rank p95 and gates the candidate against both an absolute timing budget and a relative regression limit. The supplied timings are illustrative. |

## Run locally

From the repository root, run `python3 -m http.server 8000 --directory docs` and open http://localhost:8000. An HTTP server is needed to load the ES modules. Run `node --test docs/model.test.mjs` for model tests.

The website also has a concise experience timeline and links to the public project boards. Its demo data is synthetic, except for entries visitors type into their own browser.
