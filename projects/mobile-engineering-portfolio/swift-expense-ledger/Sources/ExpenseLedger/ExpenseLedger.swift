public enum LedgerError: Error { case invalidExpense, duplicateID, currencyMismatch, overflow }
public struct Expense: Equatable {
    public let id: String
    public let category: String
    public let amountMinor: Int64
    public let currency: String
    public init(id: String, category: String, amountMinor: Int64, currency: String) throws {
        guard !id.isEmpty, !category.isEmpty, amountMinor > 0,
              currency.count == 3, currency.utf8.allSatisfy({ $0 >= 65 && $0 <= 90 }) else { throw LedgerError.invalidExpense }
        self.id = id; self.category = category; self.amountMinor = amountMinor; self.currency = currency
    }
}
public protocol ExpenseRepository {
    func all() -> [Expense]
}
public struct InMemoryExpenses: ExpenseRepository {
    private let expenses: [Expense]
    public init(_ expenses: [Expense]) { self.expenses = expenses }
    public func all() -> [Expense] { expenses }
}
public struct LedgerSummary: Equatable {
    public let totalMinor: Int64
    public let byCategory: [String: Int64]
}
public struct SummarizeExpenses {
    private let repository: any ExpenseRepository
    public init(repository: any ExpenseRepository) { self.repository = repository }
    public func execute(currency: String) throws -> LedgerSummary {
        var seen = Set<String>(), total: Int64 = 0, categories: [String: Int64] = [:]
        for expense in repository.all() {
            guard seen.insert(expense.id).inserted else { throw LedgerError.duplicateID }
            guard expense.currency == currency else { throw LedgerError.currencyMismatch }
            let (sum, overflow) = total.addingReportingOverflow(expense.amountMinor)
            guard !overflow else { throw LedgerError.overflow }
            total = sum
            categories[expense.category, default: 0] += expense.amountMinor
        }
        return LedgerSummary(totalMinor: total, byCategory: categories)
    }
}
