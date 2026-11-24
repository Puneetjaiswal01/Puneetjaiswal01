import XCTest
@testable import ExpenseLedger
final class ExpenseLedgerTests: XCTestCase {
    func testSummary() throws {
        let a = try Expense(id: "a", category: "Food", amountMinor: 120, currency: "INR")
        let b = try Expense(id: "b", category: "Food", amountMinor: 80, currency: "INR")
        let summary = try SummarizeExpenses(repository: InMemoryExpenses([a,b])).execute(currency: "INR")
        XCTAssertEqual(summary.totalMinor, 200)
        XCTAssertEqual(summary.byCategory["Food"], 200)
    }
    func testRejectsDuplicatesAndMixedCurrencies() throws {
        let a = try Expense(id: "a", category: "Food", amountMinor: 120, currency: "INR")
        XCTAssertThrowsError(try SummarizeExpenses(repository: InMemoryExpenses([a,a])).execute(currency: "INR"))
        XCTAssertThrowsError(try SummarizeExpenses(repository: InMemoryExpenses([a])).execute(currency: "USD"))
    }
    func testOverflowAndInvalidInput() throws {
        XCTAssertThrowsError(try Expense(id: "", category: "Food", amountMinor: 1, currency: "INR"))
        let a = try Expense(id: "a", category: "Food", amountMinor: Int64.max, currency: "INR")
        let b = try Expense(id: "b", category: "Food", amountMinor: 1, currency: "INR")
        XCTAssertThrowsError(try SummarizeExpenses(repository: InMemoryExpenses([a,b])).execute(currency: "INR"))
    }
}
