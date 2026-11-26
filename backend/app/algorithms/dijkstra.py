# Dikjstra Algorithm Implementation in Exeter
# by Alfred Morland

import osmnx as ox
import networkx as nx
from heapq import heapify, heappop, heappush


class Graph:
    # Simple constructor for graph, sets dictionary as empty as no-arg
    # Graph format: {node: {neighbour: weight, ...}, ...}
    def __init__(self, graph=None):
        self.graph = graph if graph is not None else {} 

    # Class method to create a graph from an osmnx graph
    @classmethod
    def from_osmnx(cls, G, weight="length"):
        adj = {node: {} for node in G.nodes}
        for u, v, data in G.edges(data=True):
            w = data[weight]
            if v not in adj[u] or w < adj[u][v]:
                adj[u][v] = w
        return cls(adj)


    # Add a two-way edge (as the map is walking paths, so all edges are two-way) to the graph, with a weight
    def add_edge(self, node1, node2, weight):
        if weight < 0:
            raise ValueError("Edge weights must be non-negative")

        # creates the node's neighbour dictionary only if it doesn't exist yet
        self.graph.setdefault(node1, {})[node2] = weight
        self.graph.setdefault(node2, {})[node1] = weight

    # Create a dictionary of the shortest distances to each node
    def shortest_distances(self, source: str, goal=None, on_discovery=None):
        # Set the distance to infinite for all nodes
        distances = {node: float("inf") for node in self.graph}

        # Source node has a distance of 0, as it is the starting point
        distances[source] = 0

        # Create a dictionary to hold the previous node for each node, to allow for route retracing
        previous: dict = {source: None}

        # Priority queue to store (distance, node) pairs
        pq = [(0, source)]
        heapify(pq)

        # Set to hold visited nodes
        visited = set()
        
        # Loop to calculate distances to neighbors from current node
        # While pq isn't empty
        while pq:
            # Pop the highest priority (for dijkstra, lowest current distance)
            current_distance, current_node = heappop(pq)

            # Check if node has been visited, if so continue
            if current_node in visited:
                continue
            # Else add node to visited
            visited.add(current_node)

            # Let the caller see each node as it is discovered, with its distance (for animation / recording)
            if on_discovery is not None:
                on_discovery(current_node, current_distance)

            # Check if the current node is the goal, if so break the loop
            if current_node == goal:
                break

            # For loop calculating the weight of each neighbor
            for neighbor, weight in self.graph[current_node].items():
                # calculate distance to neighbor from current node
                neighbor_distance = current_distance + weight

                # check if the calculated distance is greater than the current distance
                # if so skip
                if distances[neighbor] <= neighbor_distance:
                    continue
                
                # update the distance to the neighbor from the source
                # and push the new distance and node to the heap
                distances[neighbor] = neighbor_distance
                previous[neighbor] = current_node
                heappush(pq, (neighbor_distance, neighbor))


        return distances, previous

    # Calculate the shortest path. Returns (distance, route) or (float("inf"), []) if no path exists
    def shortest_path(self, source, goal, on_discovery=None):
        # Use shortest_distances calculator to create dictionary of all distances from source
        distances, previous = self.shortest_distances(source, goal, on_discovery)

        # Check if the goal is reachable from the source, if not return float("inf") and empty list
        if distances[goal] == float("inf"):
            return float("inf"), []

        # Create a list to hold the route, and retrace the route from the goal to the source using the previous dictionary
        route = []

        # Retrace the route from the goal to the source using the previous dictionary
        current_node = goal


        # While loop to retrace the route from the goal to the source using the previous dictionary
        while current_node is not None:
            route.append(current_node)
            current_node = previous[current_node]

        route.reverse()
        return distances[goal], route


# To be deleted - test of algorithm on Exeter walking map
if __name__ == "__main__":
    import osmnx as ox
    import networkx as nx

    # Download once, then load from file afterwards
    try:
        G = ox.load_graphml("exeter_walk.graphml")
    except FileNotFoundError:
        G = ox.graph_from_place("Exeter, Devon, England", network_type="walk")
        ox.save_graphml(G, "exeter_walk.graphml")

    graph = Graph.from_osmnx(G)

    # geocode gives (lat, lon); nearest_nodes takes X = lon, Y = lat
    lat, lon = ox.geocode("Exeter Cathedral, Exeter")
    start = ox.distance.nearest_nodes(G, X=lon, Y=lat)
    lat, lon = ox.geocode("Exeter St Davids station")
    end = ox.distance.nearest_nodes(G, X=lon, Y=lat)

    distance, route = graph.shortest_path(start, end)
    print(f"Distance: {distance:.1f} m over {len(route)} nodes")

    # Sanity check against networkx's built-in Dijkstra
    reference = nx.shortest_path_length(G, start, end, weight="length")
    print(f"networkx reference: {reference:.1f} m")

    ox.plot_graph_route(G, route, route_linewidth=3, node_size=0)