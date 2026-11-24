# https://www.geeksforgeeks.org/python/a-search-algorithm-in-python/

import heapq
import time
from typing import TypedDict
import math

"""
A* works so that: f(n) = g(n) + h(n)
g(n): Actual cost from start node to node n.
h(n): Estimated cost from the current node n / cell to the destination.
f(n): Total estimated cost, from start node to target node through node n.
"""


'''
WHen searching for cheapest route, it keeps priority queue of unexplored nodes with cheapest f first 
+ also has closed list = already explored
checks cheapest node and then updates its neighbours into open list.
stops when next cheapest node = destination
route = rebuilt from parent links back to start

Straight movements = 1 cost
Diagonal movements = sqrt(2) cost

Need to stop when destination is popped from the queue to insure optimal route.
If we stop when destination is first seen ≠ optimal solution

Weights :
w=0: behaves like Dijsktra algo (explores most cells but slower)
w= 1: standard A*: fewer cells but runs faster
w= 2: even faster but route may cost up to w times the optimal
etc..

    TEST:
    Weight 0 explored 35 cells, weight 1 explored 11, 
    and weights 1.5 and 3 explored 10, all finding a path of cost 9.657.

    

Future work:
Diagonal moves may cut between 2 blocker corners ( = diagonal) = weird ? should we cut that off
-add more obstacles like mud (= slows down), hills etcc

'''

type Grid = list[list[int]]
type Coordinate = tuple[int, int]


class SearchResult(TypedDict):
    found: bool
    path: list[Coordinate]
    path_cost: float | None
    explored_nodes: list[Coordinate]
    nodes_explored_count: int
    runtime_ms: float


class Cell:
    """Stores the A* scores and parent coordinates for a cell."""

    def __init__(self) -> None:
        self.parent_i = 0
        self.parent_j = 0
        self.f = float("inf")
        # f starts at infinityso a discovered route can improve it
        self.g = float("inf")
        # cost from the start
        self.h = 0


def is_valid(row: int, col: int, row_count: int, col_count: int) -> bool:
    return 0 <= row < row_count and 0 <= col < col_count


# is the cell inside the grid


def is_unblocked(grid: Grid, row: int, col: int) -> bool:
    return grid[row][col] == 1


# can the cell be visited


def is_destination(row: int, col: int, destination: Coordinate) -> bool:
    return row == destination[0] and col == destination[1]


# is the current cell the final destination


def calculate_h_value(row: int, col: int, destination: Coordinate) -> float:
    # manhattan distance = simpler version than euclidian distance
    #return abs(row - destination[0]) + abs(col - destination[1])

    #euclidian distance for more complex movement (diagonal as well)
    return math.sqrt((row-destination[0]) ** 2 + (col- destination[1]) ** 2)

# estimated distance to desitination


def trace_path(
    cell_details: list[list[Cell]], destination: Coordinate
) -> list[Coordinate]:
    path = []
    row, col = destination

    while not (
        cell_details[row][col].parent_i == row
        and cell_details[row][col].parent_j == col
    ):
        path.append((row, col))

        row, col = (
            cell_details[row][col].parent_i,
            cell_details[row][col].parent_j,
        )

    path.append((row, col))
    path.reverse()

    return path


# function starts from destination cell and follows parent cells until it reaches the srce.
# Reverse then reverses the found path


def a_star_search(
    grid: Grid, src: Coordinate, dest: Coordinate, weight: float = 1.0
) -> SearchResult:
    start_time = time.perf_counter()

    # check that the grid is valid
    if not grid or not grid[0]:
        raise ValueError("Grid must not be empty")

    ROW = len(grid)
    COL = len(grid[0])

    if any(len(row) != COL for row in grid):
        raise ValueError("All grid rows must have the same length")

    if any(cell not in (0, 1) for row in grid for cell in row):
        raise ValueError("Grid cells must be 0 (blocked) or 1 (walkable)")

    # check whether the source and destination are valid
    if not is_valid(src[0], src[1], ROW, COL) or not is_valid(
        dest[0], dest[1], ROW, COL
    ):
        raise ValueError("Source or destination is invalid")

    if not is_unblocked(grid, src[0], src[1]) or not is_unblocked(
        grid, dest[0], dest[1]
    ):
        raise ValueError("Source or destination is blocked")

    # if we are already at the destination
    #front-end needs this info to draw route
    if is_destination(src[0], src[1], dest):
        return {
            "found": True,
            "path": [src],
            "path_cost": 0,
            "explored_nodes": [src],
            "nodes_explored_count": 1,
            "runtime_ms": (time.perf_counter() - start_time) * 1000,
        }
        

    # create the closed list = keeps track of visited cells
    closed_list = [[False for _ in range(COL)] for _ in range(ROW)]

    # create the cell-details table = stores information about every cell
    cell_details = [[Cell() for _ in range(COL)] for _ in range(ROW)]

    i, j = src

    cell_details[i][j].f = 0
    cell_details[i][j].g = 0
    cell_details[i][j].h = 0
    cell_details[i][
        j
    ].parent_i = i  # parent refers to coordinates of previous cells
    cell_details[i][j].parent_j = j

    # create open list = priority queue
    open_list: list[tuple[float, int, int]] = []
    heapq.heappush(open_list, (0.0, i, j))
    # source cell is added to the priority queue with an initial cost of 0

    # NEW DIRECTIONS = 8 possibilities (4 straight + 4 diagonal)
    directions = [
        (0, 1),  # Right
        (0, -1),  # Left
        (1, 0),  # Down
        (-1, 0),  # Up
        (1, 1), #down-right
        (1, -1), #down-left
        (-1, 1),  # Up-right
        (-1, -1),   # up-left
    ]

    # NEEDED !! record explored cells for the product
    explored_nodes: list[Coordinate] = []

    # start the A* search
    while open_list:
        _, i, j = heapq.heappop(open_list)
        # pop cell with lowest f value from priority queue

        if closed_list[i][j]:
            continue

        closed_list[i][j] = True  # cell is now marked as visited
        explored_nodes.append((i, j))
        if is_destination(i, j, dest):
            path = trace_path(cell_details, dest)
            return {
                "found": True,
                "path": path,
                "path_cost": cell_details[i][j].g,
                "explored_nodes": explored_nodes,
                "nodes_explored_count":  len(explored_nodes),
                "runtime_ms": (time.perf_counter() - start_time) * 1000,
            }

        for di, dj in directions:  #8 possible movmnts
            new_i = i + di
            new_j = j + dj

            if not is_valid(new_i, new_j, ROW, COL):  #if cell invalid: skip
                continue

            if not is_unblocked(grid, new_i, new_j):  # if cell is blocked: skip
                continue

            if closed_list[new_i][new_j]:  #  if cell is alreayd visited: skip
                continue


            # calculate the new g, h and f values
            if di == 0 or dj == 0:
                step_cost = 1.0
            else:
                step_cost = math.sqrt(2)

            g_new = cell_details[i][j].g + step_cost
            h_new = calculate_h_value(new_i, new_j, dest)
            f_new = g_new + weight * h_new #for normal a_star it changes nothing since weight = 1

            # if the new route is better, update the cell
            if cell_details[new_i][new_j].f > f_new:
                cell_details[new_i][new_j].f = f_new
                cell_details[new_i][new_j].g = g_new
                cell_details[new_i][new_j].h = h_new

                cell_details[new_i][new_j].parent_i = i
                cell_details[new_i][new_j].parent_j = j

                heapq.heappush(open_list, (f_new, new_i, new_j))

    # if the destination cannot be reached
    return {
        "found": False,
        "path": [],
        "path_cost": None,
        "explored_nodes": explored_nodes,
        "nodes_explored_count": len(explored_nodes),
        "runtime_ms": (time.perf_counter() - start_time) * 1000,
    }


def main():
    grid = [
        [1, 0, 1, 1, 1, 1, 0, 1, 1, 1],
        [1, 1, 1, 0, 1, 1, 1, 0, 1, 1],
        [1, 1, 1, 0, 1, 1, 0, 1, 0, 1],
        [0, 0, 1, 0, 1, 0, 0, 0, 0, 1],
        [1, 1, 1, 0, 1, 1, 1, 0, 1, 0],
        [1, 0, 1, 1, 1, 1, 0, 1, 0, 0],
        [1, 0, 0, 0, 0, 1, 0, 0, 0, 1],
        [1, 0, 1, 1, 1, 1, 0, 1, 1, 1],
        [1, 1, 1, 0, 0, 0, 1, 0, 0, 1],
    ]
    #1 means walkable
    #0 means obstacles

    src = (8, 0)
    dest = (0, 0)

    try:
        result = a_star_search(grid, src, dest)

        # Check that every move is to an adjacent cell
        for k in range(1, len(result["path"])):
            previous = result["path"][k - 1]
            current = result["path"][k]

            assert max(abs(previous[0] - current[0]), abs(previous[1] - current[1])) == 1, (
                f"Invalid move in path: {previous} -> {current}"
            )

        print("Path validation passed!")

        if result["found"]:
            print("Path found!")
            print("Path:", result["path"])
            print("Path cost:", result["path_cost"])
        else:
            print("No path found.")

        print("Explored nodes:", result["explored_nodes"])
        print("Number of explored nodes:", result["nodes_explored_count"])
        print(f"Runtime: {result['runtime_ms']:.4f} ms")

    except ValueError as error:
        print("Invalid input:", error)


if __name__ == "__main__":
    main()
