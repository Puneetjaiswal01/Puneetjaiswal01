import Foundation
public enum RouteError: Error { case invalidGraph, unknownNode }
public struct Edge {
    public let destination: String
    public let meters: Double
    public init(_ destination: String, meters: Double) { self.destination = destination; self.meters = meters }
}
public struct Route: Equatable {
    public let nodes: [String]
    public let meters: Double
}
public struct RoutePlanner {
    private let graph: [String: [Edge]]
    public init(graph: [String: [Edge]]) throws {
        for (_, edges) in graph {
            for edge in edges {
                guard graph[edge.destination] != nil, edge.meters.isFinite, edge.meters >= 0 else { throw RouteError.invalidGraph }
            }
        }
        self.graph = graph
    }
    public func shortestPath(from start: String, to end: String) throws -> Route? {
        guard graph[start] != nil, graph[end] != nil else { throw RouteError.unknownNode }
        var distances = [start: 0.0], previous: [String: String] = [:], remaining = Set(graph.keys)
        while let node = remaining.min(by: {
            let a = distances[$0, default: .infinity], b = distances[$1, default: .infinity]
            return a == b ? $0 < $1 : a < b
        }) {
            guard let cost = distances[node] else { break }
            remaining.remove(node)
            if node == end {
                var path = [end], cursor = end
                while let parent = previous[cursor] { path.append(parent); cursor = parent }
                return Route(nodes: path.reversed(), meters: cost)
            }
            for edge in graph[node, default: []] where remaining.contains(edge.destination) {
                let candidate = cost + edge.meters
                if candidate.isFinite && candidate < distances[edge.destination, default: .infinity] {
                    distances[edge.destination] = candidate; previous[edge.destination] = node
                }
            }
        }
        return nil
    }
}
