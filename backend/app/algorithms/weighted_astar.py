
from astar import a_star_search, Grid, Coordinate, SearchResult

def weighted_a_star_srch( grid: Grid, src: Coordinate, dest: Coordinate, weight: float = 1.5) -> SearchResult:
    return a_star_search(grid, src, dest, weight)


def main() -> None:
    grid = [
        [1, 0, 1, 1, 1, 1, 0, 1, 1, 1],
        [1, 1, 1, 0, 1, 1, 1, 0, 1, 1],
        [1, 1, 1, 0, 1, 1, 0, 1, 0, 1],
        [0, 0, 1, 0, 1, 0, 0, 0, 0, 1],
        [1, 1, 1, 0, 1, 1, 1, 0, 1, 0],
        [1, 0, 1, 1, 1, 1, 0, 1, 0, 0],
        [1, 0, 0, 0, 0, 1, 0, 0, 0, 1],
        [1, 0, 1, 1, 1, 1, 0, 1, 1, 1],
        [1, 1, 1, 0, 0, 0, 1, 0, 0, 1]
    ]

    src = [8, 0]
    dest = [0, 0]

    for w in (0, 1, 1.5, 3):
        result = weighted_a_star_srch(grid, src, dest, w)
        print("weight = " , w, "cost = ", round(result["path_cost"],3))
        print("")
        print("explored = ", result["nodes_explored_count"])

if __name__ == "__main__":
    main()