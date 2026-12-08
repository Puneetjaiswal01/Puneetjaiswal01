# Puneet Jaiswal

Senior mobile application developer in Gurugram, India. My background is in native mobile development and payments. My featured project is PlugNear, a peer-to-peer EV charging pilot for Delhi NCR.

[LinkedIn](https://www.linkedin.com/in/puneet-jaiswal-bb03ab371) · [Email](mailto:puneet020199@gmail.com)

[Visit the portfolio website](https://puneetjaiswal01.github.io/Puneetjaiswal01/)

## Featured Project · PlugNear

PlugNear connects EV drivers with neighbourhood hosts who can offer a compatible charger during a published time window. The public launch site, installable web app, and fleet planning tool each serve a different part of the pilot.

- **Discovery.** Search nearby verified-host listings by connector, power, price, and availability. PostGIS handles the proximity query and the server rechecks availability at reservation time.
- **Reservations.** Published host windows feed server-priced requests. A database exclusion constraint prevents overlapping pending or confirmed sessions.
- **Charging and payments.** The pilot flow is designed around direct-to-host UPI and manual receipt confirmation before charging can start. The live web app is in pilot development, and public booking and payments are subject to rollout gates.

[PlugNear website](https://www.plugnear.in/) · [Open the web app](https://app.plugnear.in/app/) · [Fleet Pilot Planner](https://www.plugnear.in/fleet-pilot/) · [Source and implementation notes](https://github.com/Puneetjaiswal01/plugnear)

## Terminus · Lunar Habitat Simulator

Manage battery reserves and discretionary loads across three fictional lunar power emergencies. Compare the current plan with a default or pinned reference, jump to critical events on the timeline, and export the flight log. [Run a mission](https://puneetjaiswal01.github.io/Puneetjaiswal01/terminus/)

## Engineering Labs

**[Charge Lab](https://puneetjaiswal01.github.io/Puneetjaiswal01/charging-lab/)** is a standalone simulation site. Compare EV depot scheduling policies under a shared power cap, or estimate a trip’s energy and charging time. The scenarios are synthetic.

| App | What you can try |
| --- | --- |
| [Settlement Reconciliation](https://puneetjaiswal01.github.io/Puneetjaiswal01/labs/settlement/) | Match settlement records to a merchant ledger and investigate exceptions. |
| [Offline Conflict Lab](https://puneetjaiswal01.github.io/Puneetjaiswal01/labs/offline-sync/) | Reproduce competing edits on two devices and resolve a version conflict. |
| [Mobile Release Gate](https://puneetjaiswal01.github.io/Puneetjaiswal01/labs/release/) | Compare build telemetry and evaluate a release against performance and quality thresholds. |

[About the website and apps](./docs/README.md)

## Personal Engineering Portfolio

Ten runnable libraries and command-line demos using synthetic data. These are independent of my employer work. Each project includes a short example and tests for the behavior it documents.

| Area | Projects |
| --- | --- |
| Swift | [Expense Ledger](./projects/mobile-engineering-portfolio/swift-expense-ledger) · [Offline Route Planner](./projects/mobile-engineering-portfolio/swift-route-planner) |
| Kotlin | [TTL Cache](./projects/mobile-engineering-portfolio/kotlin-ttl-cache) · [Card Controls](./projects/mobile-engineering-portfolio/kotlin-card-controls) |
| Offline systems and APIs | [Offline Sync Engine](./projects/mobile-engineering-portfolio/offline-sync-engine) · [Resilient API Client](./projects/mobile-engineering-portfolio/resilient-api-client) |
| Payments | [Settlement Reconciler](./projects/mobile-engineering-portfolio/settlement-reconciler) · [Payment Webhook Inbox](./projects/mobile-engineering-portfolio/payment-webhook-inbox) |
| Matching and release engineering | [Ride Match Service](./projects/mobile-engineering-portfolio/ride-match-service) · [Mobile Release Gate](./projects/mobile-engineering-portfolio/mobile-release-gate) |

[Browse the full portfolio and run instructions](./projects/mobile-engineering-portfolio) · [Automated checks](https://github.com/Puneetjaiswal01/Puneetjaiswal01/actions/workflows/mobile-portfolio.yml)

## Run and Discuss

Use **Code → Codespaces** to open a workspace with Node 24 and Python 3.12, or run the same commands locally:

```sh
python3 projects/mobile-engineering-portfolio/verify.py
node --test docs/model.test.mjs
python3 -m http.server 8000 --directory docs
```

Open port 8000 to try the browser apps. The Swift and Kotlin examples have their own toolchain and run instructions.

[Start here and ask questions](https://github.com/Puneetjaiswal01/Puneetjaiswal01/discussions/34) · [Browse the completed project boards](https://github.com/Puneetjaiswal01?tab=projects)

## Professional Experience

| Years | Company | Role |
| --- | --- | --- |
| Feb 2026–present | Google | iOS App Developer |
| Nov 2024–Feb 2026 | Google | Lead Application Developer |
| Apr–Nov 2024 | JPMorganChase | Senior Application Developer |
| Jan 2023–Apr 2024 | American Express | Application Developer |
| Jun 2021–Jan 2023 | Razorpay | Frontend Developer |

B.Tech in Computer Science & Engineering, Alliance University (2017–2021). My capstone was a Firebase ride-sharing prototype with geolocation and real-time sync.

I work with SwiftUI, UIKit, Jetpack Compose, REST, GraphQL, XCTest, JUnit, and mobile delivery tooling including Fastlane and GitHub Actions.
