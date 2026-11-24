import XCTest
@testable import RoutePlanner
final class RoutePlannerTests: XCTestCase {
    func testShortestPathAndDisconnectedNode() throws {
        let planner = try RoutePlanner(graph: ["a": [Edge("b", meters: 2), Edge("c", meters: 10)], "b": [Edge("c", meters: 3)], "c": [], "d": []])
        let route = try planner.shortestPath(from: "a", to: "c")
        XCTAssertEqual(route?.nodes, ["a", "b", "c"])
        XCTAssertEqual(route?.meters, 5)
        XCTAssertNil(try planner.shortestPath(from: "a", to: "d"))
        XCTAssertEqual(try planner.shortestPath(from: "a", to: "a")?.meters, 0)
    }
    func testValidation() throws {
        XCTAssertThrowsError(try RoutePlanner(graph: ["a": [Edge("x", meters: 1)]]))
        XCTAssertThrowsError(try RoutePlanner(graph: ["a": [Edge("a", meters: -1)]]))
        let planner = try RoutePlanner(graph: ["a": []])
        XCTAssertThrowsError(try planner.shortestPath(from: "x", to: "a"))
    }
}
