// swift-tools-version: 5.9
import PackageDescription
let package = Package(name: "RoutePlanner", products: [.library(name: "RoutePlanner", targets: ["RoutePlanner"]), .executable(name: "Demo", targets: ["Demo"])], targets: [.target(name: "RoutePlanner"), .executableTarget(name: "Demo", dependencies: ["RoutePlanner"]), .testTarget(name: "RoutePlannerTests", dependencies: ["RoutePlanner"])])
