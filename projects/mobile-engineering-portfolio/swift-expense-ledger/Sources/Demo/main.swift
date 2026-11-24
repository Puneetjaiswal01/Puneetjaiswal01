import ExpenseLedger
let expenses = try [Expense(id: "demo-1", category: "Food", amountMinor: 12500, currency: "INR"), Expense(id: "demo-2", category: "Travel", amountMinor: 5000, currency: "INR")]
let summary = try SummarizeExpenses(repository: InMemoryExpenses(expenses)).execute(currency: "INR")
print("Total: \(summary.totalMinor) INR minor units")
for category in summary.byCategory.keys.sorted() { print("\(category): \(summary.byCategory[category]!)") }
