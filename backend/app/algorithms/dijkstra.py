# Dijkstra Algorithm Implementation in Exeter
# by Alfred Morland

from heapq import heappop, heappush

from .graph import FORWARD, Graph, Node, Previous, VisitCallback, trace_route


# Calculate the shortest path. Returns (distance, route) or (inf, []) if no path exists
def dijkstra(
    graph: Graph,
    source: Node,
    goal: Node,
    on_visit: VisitCallback | None = None,
) -> tuple[float, list[Node]]:
    # Only the source has a known distance at the start; anything missing counts as infinite
    distances: dict[Node, float] = {source: 0.0}

    # The previous node for each node, to allow for route retracing
    previous: Previous = {source: None}

    # Priority queue to store (distance, node) pairs
    pq: list[tuple[float, Node]] = [(0.0, source)]

    # Set to hold visited nodes
    visited: set[Node] = set()

    # Loop to calculate distances to neighbors from the current node
    while pq:
        # Pop the highest priority (for dijkstra, lowest current distance)
        current_distance, current_node = heappop(pq)

        # Check if node has been visited, if so continue
        if current_node in visited:
            continue
        # Else add node to visited
        visited.add(current_node)

        # Let the caller see each node as it is visited (for animation / recording)
        # Results in a list of nodes in the order they were visited, which can be used to animate the search
        if on_visit is not None:
            on_visit(current_node, previous[current_node], FORWARD)

        # Once the goal is visited its distance is final, so build the route and stop
        if current_node == goal:
            return current_distance, trace_route(previous, goal)

        # For loop calculating the weight of each neighbor
        for neighbor, weight in graph.graph[current_node].items():
            # calculate distance to neighbor from current node
            neighbor_distance = current_distance + weight

            # check if the calculated distance is no better than the current distance
            # if so skip
            if distances.get(neighbor, float("inf")) <= neighbor_distance:
                continue

            # update the distance and previous node of the neighbor
            # and push the new distance and node to the heap
            distances[neighbor] = neighbor_distance
            previous[neighbor] = current_node
            heappush(pq, (neighbor_distance, neighbor))

    # Queue ran out without visiting the goal, so it can't be reached
    return float("inf"), []
