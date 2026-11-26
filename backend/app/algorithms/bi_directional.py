# Bi-Directional Dijkstra Algorithm Implementation for Exeter - to be adapted for A* before submission
# by Alfred Morland

from heapq import heappop, heappush
from typing import Callable, Hashable, Optional

from .dijkstra import Graph

FORWARD, BACKWARD = 0, 1

class BidirectionalGraph(Graph):
    def __init__(self, graph=None):
        super().__init__(graph)

        # Reverse graph for backward search
        self._reverse = None

    def add_edge(self, node1, node2, weight):
        if node1 not in self.graph:
            self.graph[node1] = {}

        if node2 not in self.graph:
            self.graph[node2] = {}
        
        self._reverse = None  # Invalidate reverse graph when adding edges


    # Generate the reverse graph for backward search
    # As edges are two-way (walking routes), this is the same as the original graph, but it is built properly to allow for one-way edges in future
    def reverse_graph(self):
        if self._reverse is None:
            reverse = {node: {} for node in self.graph}
            for u, neighbours in self.graph.items():
                for v, weight in neighbours.items():
                    reverse.setdefault(v, {})[u] = weight
            self._reverse = reverse
        return self._reverse

    # Calculate the shortest path. Returns (distance, route), or (inf, []) if unreachable
    # on_settle(node, distance, direction) is called each time a node is settled,
    # with direction FORWARD (0) or BACKWARD (1) - for animation / recording

    # Run two Dijkstra searches simultaneously, one from the source and one from the goal, until they meet. 
    # The shortest path is guaranteed to be found when the two searches meet.
    def bidirectional_shortest_path(self, source: Hashable, goal: Hashable, on_discovery: Optional[Callable[[Hashable, float, int], None]] = None,):
        # If the source and goal are the same, we can return immediately
        if source == goal:
            if on_discovery is not None:
                on_discovery(source, 0, FORWARD)
            return 0, [source]

        # Lists of copies of dictionaries for both searches, indexed by FORWARD / BACKWARD
        adjacency = [self.graph, self.reverse_graph()]
        distances = [{source: 0}, {goal: 0}]
        previous: list[dict[Hashable, Optional[Hashable]]] = [{source: None}, {goal: None}]
        pq = [[(0, source)], [(0, goal)]]
        visited = [set(), set()]

        # Length of the best complete route found so far, and the node where the two searches met on it; initialized as infinite
        best_distance = float("inf")
        meeting_node = None

        # While both searches have unexplored nodes, continue searching
        while pq[FORWARD] and pq[BACKWARD]:
            # Stopping rule is: stop when the sum of the minimum distances of the two searches is greater than or equal to the best complete route found so far.
            # If this is the case, no more routes can be shorter, so we can stop.
            if pq[FORWARD][0][0] + pq[BACKWARD][0][0] >= best_distance:
                break

            # Choose which direction to expand based on the closest unexplored node in each search
            if pq[FORWARD][0][0] <= pq[BACKWARD][0][0]:
                direction = FORWARD
            else:
                direction = BACKWARD
            
            # The other direction is the opposite of the current direction
            other = 1 - direction

            # Pop the closest node for this direction
            current_distance, current_node = heappop(pq[direction])

            # Check if node has been visited by this search, if so continue
            if current_node in visited[direction]:
                continue
            # Else add node to visited
            else:
                visited[direction].add(current_node)


            # If the on_discovery callback is provided, call it with the current node, its distance, and the direction of the search
            if on_discovery is not None:
                on_discovery(current_node, current_distance, direction)

            # For loop calculating the weight of each neighbor
            for neighbor, weight in adjacency[direction][current_node].items():
                neighbor_distance = current_distance + weight

                # If the calculated distance is less than the current distance for this neighbor in this direction, update it and push to the heap
                if neighbor_distance < distances[direction].get(neighbor, float("inf")):
                    distances[direction][neighbor] = neighbor_distance
                    previous[direction][neighbor] = current_node
                    heappush(pq[direction], (neighbor_distance, neighbor))

                # Checks if the neighbor has been visited by the other search
                # if so, calculates the total distance of the route through this neighbor and checks if it's the best route found so far
                if neighbor in distances[other]:
                    route_distance = distances[direction][neighbor] + distances[other][neighbor]
                    if route_distance < best_distance:
                        best_distance = route_distance
                        meeting_node = neighbor

        # Searches never met therefore the goal can't be reached
        if meeting_node is None:
            return float("inf"), []

        # Build the first half: follow forward predecessors back from the meeting node to the source
        route = []
        current_node = meeting_node
        while current_node is not None:
            route.append(current_node)
            current_node = previous[FORWARD][current_node]
        route.reverse()

        # Build the second half: follow backward predecessors from the meeting node on to the goal
        current_node = previous[BACKWARD][meeting_node]
        while current_node is not None:
            route.append(current_node)
            current_node = previous[BACKWARD][current_node]

        return best_distance, route

    