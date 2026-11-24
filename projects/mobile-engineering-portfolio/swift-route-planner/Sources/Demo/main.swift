import RoutePlanner
let planner = try RoutePlanner(graph: ["Station": [Edge("Park", meters: 200), Edge("Cafe", meters: 800)], "Park": [Edge("Cafe", meters: 300)], "Cafe": []])
if let route = try planner.shortestPath(from: "Station", to: "Cafe") {
    print(route.nodes.joined(separator: " → "))
    print("Distance: \(route.meters) meters")
}
