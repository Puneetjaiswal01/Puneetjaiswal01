# Swift Expense Ledger

A Swift financial domain library that models categorized expenses in integer minor units and produces currency-safe summaries for an MVVM presentation layer.

An original educational portfolio project. All fixtures are synthetic; this is not employer source code or a production service.

## Run

Requirements: Swift 5.9+ (Swift Package Manager).

```sh
cd swift-expense-ledger
swift run Demo
swift test
```

## Design

A repository protocol isolates storage from a pure use case. Integer arithmetic rejects overflow and avoids floating-point money errors. Duplicate IDs and mixed currencies fail explicitly. The package is platform-independent and can be imported by an iOS app.

## Limitations and next steps

Domain library and console demo; no SwiftUI screens, persistence, exchange-rate conversion, or banking integration. Add a SwiftUI view model and a persistent repository as separate adapters.
