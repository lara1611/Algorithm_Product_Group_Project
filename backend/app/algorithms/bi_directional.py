# Bi-Directional A* Algorithm Implementation for Exeter
# by Alfred Morland
#
# Runs two A* searches at once, one from the source and one from the goal.
# Normal A* heuristics can't be used, as the two searches would aim at different targets and the
# stopping rule would no longer be correct. Instead both use the "average potential":
#     p(n) = (h(n, goal) - h(n, source)) / 2
# Forward search priority:  distance + p(n)
# Backward search priority: distance - p(n)
# This keeps the two searches consistent with each other, so the same stopping rule as
# bidirectional Dijkstra still guarantees the shortest route.

from heapq import heappop, heappush

from .graph import (
    BACKWARD,
    FORWARD,
    Graph,
    Node,
    Previous,
    VisitCallback,
    trace_route,
)


# Calculate the shortest path. Returns (distance, route), or (inf, []) if unreachable
def bidirectional_astar(
    graph: Graph,
    source: Node,
    goal: Node,
    on_visit: VisitCallback | None = None,
) -> tuple[float, list[Node]]:
    # If the source and goal are the same, we can return immediately
    if source == goal:
        if on_visit is not None:
            on_visit(source, None, FORWARD)
        return 0.0, [source]

    # Potentials are worked out the first time each node is reached, then stored
    potentials: dict[Node, float] = {}

    def potential(node: Node) -> float:
        if node not in potentials:
            potentials[node] = (
                graph.heuristic(node, goal) - graph.heuristic(node, source)
            ) / 2
        return potentials[node]

    # Forward adds the potential, backward subtracts it
    sign = [1, -1]

    # Lists of dictionaries for both searches, indexed by FORWARD / BACKWARD
    adjacency = [graph.graph, graph.reverse_graph()]
    distances: list[dict[Node, float]] = [{source: 0.0}, {goal: 0.0}]
    previous: list[Previous] = [{source: None}, {goal: None}]
    # Priority queues store (priority, node), where priority = distance +/- potential
    pq: list[list[tuple[float, Node]]] = [
        [(potential(source), source)],
        [(-potential(goal), goal)],
    ]
    visited: list[set[Node]] = [set(), set()]

    # Length of the best complete route found so far, and the node where the two searches met on it
    best_distance = float("inf")
    meeting_node: Node | None = None

    # While both searches have unexplored nodes, continue searching
    while pq[FORWARD] and pq[BACKWARD]:
        # Stopping rule: stop when the sum of the two lowest priorities is greater than or equal to the best route found so far.
        # The potentials cancel out when added (+p and -p), so the sum is still a lower bound on any route not yet found.
        if pq[FORWARD][0][0] + pq[BACKWARD][0][0] >= best_distance:
            break

        # Choose which direction to expand based on the lowest priority in each search
        if pq[FORWARD][0][0] <= pq[BACKWARD][0][0]:
            direction = FORWARD
        else:
            direction = BACKWARD

        # The other direction is the opposite of the current direction
        other = 1 - direction

        # Pop the lowest-priority node for this direction
        _, current_node = heappop(pq[direction])

        # Check if node has been visited by this search, if so continue
        if current_node in visited[direction]:
            continue
        # Else add node to visited
        visited[direction].add(current_node)

        # The priority includes the potential, so take the real distance from the distances dictionary
        current_distance = distances[direction][current_node]

        # Let the caller see each node as it is visited (for animation / recording)
        if on_visit is not None:
            on_visit(current_node, previous[direction][current_node], direction)

        # For loop calculating the weight of each neighbor
        for neighbor, weight in adjacency[direction][current_node].items():
            neighbor_distance = current_distance + weight

            # If the calculated distance is less than the current distance for this neighbor in this direction, update it and push to the heap
            if neighbor_distance < distances[direction].get(
                neighbor, float("inf")
            ):
                distances[direction][neighbor] = neighbor_distance
                previous[direction][neighbor] = current_node
                priority = neighbor_distance + sign[direction] * potential(
                    neighbor
                )
                heappush(pq[direction], (priority, neighbor))

            # Checks if the neighbor has been reached by the other search
            # if so, calculates the total distance of the route through this neighbor and checks if it's the best route found so far
            if neighbor in distances[other]:
                route_distance = (
                    distances[direction][neighbor] + distances[other][neighbor]
                )
                if route_distance < best_distance:
                    best_distance = route_distance
                    meeting_node = neighbor

    # Searches never met therefore the goal can't be reached
    if meeting_node is None:
        return float("inf"), []

    # First half: source -> meeting node, from the forward search
    route = trace_route(previous[FORWARD], meeting_node)

    # Second half: follow backward previous links from the meeting node on to the goal
    current_node = previous[BACKWARD][meeting_node]
    while current_node is not None:
        route.append(current_node)
        current_node = previous[BACKWARD][current_node]

    return best_distance, route
