// swift-tools-version: 5.9
import PackageDescription
let package = Package(name: "ExpenseLedger", products: [.library(name: "ExpenseLedger", targets: ["ExpenseLedger"]), .executable(name: "Demo", targets: ["Demo"])], targets: [.target(name: "ExpenseLedger"), .executableTarget(name: "Demo", dependencies: ["ExpenseLedger"]), .testTarget(name: "ExpenseLedgerTests", dependencies: ["ExpenseLedger"])])
