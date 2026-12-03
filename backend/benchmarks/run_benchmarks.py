# Algorithm benchmarks
# by Alfred Morland
#
# Runs every routing algorithm over a set of test routes and compares them:
#   - hand-picked routes, loaded from a JSON file
#   - random routes, picked from the map with a fixed seed so runs can be repeated
#
# For every route, algorithm and incline level it records how long the search
# took, how many nodes it visited, and whether it found the best route
# (compared with Dijkstra, which is always optimal).
#
# Run from the backend folder:
#     uv run python -m benchmarks.run_benchmarks --routes benchmarks/handpicked_routes.json
#
# Useful options (see --help for all of them):
#     --random 90          how many random routes to add (0 = hand-picked only)
#     --seed 42            change this to get a different set of random routes
#     --inclines none,high which incline levels to test
#     --repeats 5          timed runs per search (the median is reported)
#
# Results are saved in benchmarks/results/<date-time>/:
#     routes.json   every route that was tested (re-run them with --routes)
#     runs.csv      one row per route x algorithm x incline
#     summary.csv   averages per algorithm and incline level
#     bands.csv     the same, split into short / medium / long routes

import argparse
import csv
import gc
import json
import math
import random
import statistics
import sys
import time
from collections.abc import Iterable, Sequence
from dataclasses import asdict, dataclass, field
from datetime import datetime
from pathlib import Path
from typing import Any

from app.algorithms.graph import Graph, Node, haversine
from app.algorithms.incline import Incline, route_elevation_change, route_length
from app.algorithms.registry import ALGORITHMS, Algorithm
from app.services.map import (
    GRAPH_FILE,
    MAX_SNAP_DISTANCE_M,
    MapIndex,
    load_graph,
    make_areas,
)

# Dijkstra is always optimal, so every other algorithm is compared with it
REFERENCE = "dijkstra"

# Straight-line distance bands, used to spread the random routes out and to
# split the results. Exeter is roughly 7 km across.
BANDS: list[tuple[str, float, float]] = [
    ("short", 0.0, 1000.0),
    ("medium", 1000.0, 3000.0),
    ("long", 3000.0, math.inf),
]

RESULTS_DIR = Path(__file__).parent / "results"

type LatLng = tuple[float, float]


@dataclass
class TestRoute:
    name: str
    source: str  # "handpicked" or "random"
    start: LatLng
    end: LatLng
    avoid_areas: list[list[LatLng]] = field(default_factory=list)


@dataclass
class Run:
    route: str
    source: str
    band: str
    straight_line_m: float
    algorithm: str
    incline: str
    found: bool
    cost: float | None
    distance_m: float | None
    elevation_gain_m: float | None
    visited: int
    runtime_ms: float  # median of the timed runs
    runtime_min_ms: float
    reference_cost: float | None
    cost_ratio: float | None  # cost / Dijkstra's cost (1.0 = optimal)
    optimal: bool | None
    visited_vs_reference: float | None  # visited / Dijkstra's visited


# ---------------------------------------------------------------- loading routes


def _to_latlng(value: Any) -> LatLng:
    # Accepts [lat, lng], (lat, lng) or {"lat": .., "lng"/"lon": ..}
    if isinstance(value, dict):
        lng = value["lng"] if "lng" in value else value["lon"]
        return (float(value["lat"]), float(lng))
    lat, lng = value
    return (float(lat), float(lng))


def load_routes(path: Path) -> list[TestRoute]:
    # The file can be a list of routes, or {"routes": [...]}.
    # Each route needs "start" and "end"; "name" and "avoid_areas" are optional.
    data = json.loads(path.read_text(encoding="utf-8"))
    items = data["routes"] if isinstance(data, dict) else data
    routes = []
    for i, item in enumerate(items):
        name = item.get("name") or item.get("id") or item.get("label")
        routes.append(
            TestRoute(
                name=str(name) if name is not None else f"{path.stem}-{i + 1}",
                source=item.get("source", "handpicked"),
                start=_to_latlng(item["start"]),
                end=_to_latlng(item["end"]),
                avoid_areas=[
                    [_to_latlng(p) for p in area]
                    for area in item.get("avoid_areas", [])
                ],
            )
        )
    return routes


def save_routes(routes: Sequence[TestRoute], path: Path) -> None:
    path.write_text(
        json.dumps({"routes": [asdict(r) for r in routes]}, indent=2),
        encoding="utf-8",
    )


def band_of(straight_line_m: float) -> str:
    for name, low, high in BANDS:
        if low <= straight_line_m < high:
            return name
    return BANDS[-1][0]


# -------------------------------------------------------- picking random routes


def pick_random_routes(
    map_index: MapIndex, count: int, seed: int
) -> list[TestRoute]:
    # Picks random pairs of nodes, spread evenly across the distance bands so
    # the results aren't all short routes. Only pairs with a route between them
    # are kept. The same seed always gives the same routes.
    if count <= 0:
        return []
    rng = random.Random(seed)
    graph = map_index.graph
    # Sorted so the choice doesn't depend on the order the map file was loaded in
    nodes = sorted(graph.coords, key=str)
    per_band = {name: count // len(BANDS) for name, _, _ in BANDS}
    for name, _, _ in BANDS[: count % len(BANDS)]:
        per_band[name] += 1

    routes: list[TestRoute] = []
    attempts = 0
    while any(per_band.values()) and attempts < count * 500:
        attempts += 1
        a, b = rng.sample(nodes, 2)
        straight = haversine(graph.coords[a], graph.coords[b])
        band = band_of(straight)
        if per_band[band] == 0:
            continue
        cost, _ = ALGORITHMS[REFERENCE](graph, a, b, None)
        if cost == math.inf:
            continue
        per_band[band] -= 1
        routes.append(
            TestRoute(
                name=f"random-{len(routes) + 1}",
                source="random",
                start=graph.coords[a],
                end=graph.coords[b],
            )
        )

    if any(per_band.values()):
        missing = ", ".join(f"{n}: {c}" for n, c in per_band.items() if c)
        print(
            f"Warning: couldn't find enough random routes ({missing} missing)"
        )
    return routes


# ------------------------------------------------------------- running searches


def time_search(
    search: Algorithm, graph: Graph, start: Node, end: Node, repeats: int
) -> tuple[float, float]:
    # Median and fastest time in ms. Garbage collection is paused while timing
    # so a collection in the middle of a search doesn't skew one result.
    times = []
    gc_was_enabled = gc.isenabled()
    gc.disable()
    try:
        for _ in range(repeats):
            started = time.perf_counter_ns()
            search(graph, start, end, None)
            times.append((time.perf_counter_ns() - started) / 1e6)
    finally:
        if gc_was_enabled:
            gc.enable()
    return statistics.median(times), min(times)


def run_benchmarks(
    map_index: MapIndex,
    routes: Sequence[TestRoute],
    algorithms: Sequence[str],
    inclines: Sequence[Incline],
    repeats: int,
    progress: bool | None = None,
) -> list[Run]:
    # Live progress counter, only when printing to a terminal
    if progress is None:
        progress = sys.stdout.isatty()
    plain = map_index.graph
    runs: list[Run] = []

    # Make sure Dijkstra runs first, as the others are compared with it
    order = [REFERENCE] + [a for a in algorithms if a != REFERENCE]
    reported = set(algorithms)

    # Warm up every algorithm once, so the first timed search isn't slowed by
    # Python loading and caching things
    if routes:
        first = map_index.nearest(routes[0].start)[0]
        second = map_index.nearest(routes[0].end)[0]
        for name in order:
            ALGORITHMS[name](plain, first, second, None)

    total = len(routes) * len(inclines)
    done = 0
    for route in routes:
        start, start_gap = map_index.nearest(route.start)
        end, end_gap = map_index.nearest(route.end)
        if max(start_gap, end_gap) > MAX_SNAP_DISTANCE_M:
            print(f"Skipping {route.name}: start or end is off the map")
            done += len(inclines)
            continue
        straight = haversine(plain.coords[start], plain.coords[end])
        areas = make_areas(route.avoid_areas)

        for incline in inclines:
            graph, _ = map_index.routing_graph(incline, areas)
            reference_cost: float | None = None
            reference_visited: int | None = None

            for name in order:
                search = ALGORITHMS[name]

                # One run with a counter to see how many nodes are visited...
                visited = 0

                def count(_node: Node, _parent: Node | None, _d: int) -> None:
                    nonlocal visited
                    visited += 1

                cost, path = search(graph, start, end, count)

                # ...then timed runs without it, so counting doesn't slow them
                median_ms, min_ms = time_search(
                    search, graph, start, end, repeats
                )

                found = cost != math.inf
                if name == REFERENCE:
                    reference_cost = cost if found else None
                    reference_visited = visited

                ratio = (
                    cost / reference_cost
                    if found and reference_cost
                    else (1.0 if found and reference_cost == 0 else None)
                )
                gain = (
                    route_elevation_change(plain, path)[0]
                    if found and plain.elevations
                    else None
                )
                if name in reported:
                    runs.append(
                        Run(
                            route=route.name,
                            source=route.source,
                            band=band_of(straight),
                            straight_line_m=round(straight, 1),
                            algorithm=name,
                            incline=incline.value,
                            found=found,
                            cost=round(cost, 3) if found else None,
                            distance_m=(
                                round(route_length(plain, path), 3)
                                if found
                                else None
                            ),
                            elevation_gain_m=(
                                round(gain, 2) if gain is not None else None
                            ),
                            visited=visited,
                            runtime_ms=round(median_ms, 4),
                            runtime_min_ms=round(min_ms, 4),
                            reference_cost=(
                                round(reference_cost, 3)
                                if reference_cost is not None
                                else None
                            ),
                            cost_ratio=(
                                round(ratio, 6) if ratio is not None else None
                            ),
                            optimal=(
                                math.isclose(cost, reference_cost, rel_tol=1e-9)
                                if found and reference_cost is not None
                                else None
                            ),
                            visited_vs_reference=(
                                round(visited / reference_visited, 4)
                                if reference_visited
                                else None
                            ),
                        )
                    )
            done += 1
            if progress:
                print(
                    f"\r  {done}/{total} route x incline combinations", end=""
                )
    if progress:
        print()
    return runs


# --------------------------------------------------------------------- summary


def summarise(runs: Iterable[Run], keys: Sequence[str]) -> list[dict[str, Any]]:
    groups: dict[tuple[Any, ...], list[Run]] = {}
    for run in runs:
        groups.setdefault(tuple(getattr(run, k) for k in keys), []).append(run)

    rows = []
    for key, group in groups.items():
        found = [r for r in group if r.found]
        compared = [r for r in found if r.optimal is not None]
        ratios = [r.cost_ratio for r in found if r.cost_ratio is not None]
        vs_ref = [
            r.visited_vs_reference
            for r in group
            if r.visited_vs_reference is not None
        ]
        times = [r.runtime_ms for r in group]
        rows.append(
            {
                **dict(zip(keys, key, strict=True)),
                "routes": len(group),
                "found_pct": round(100 * len(found) / len(group), 1),
                "optimal_pct": (
                    round(
                        100
                        * sum(bool(r.optimal) for r in compared)
                        / len(compared),
                        1,
                    )
                    if compared
                    else None
                ),
                "mean_cost_ratio": (
                    round(statistics.mean(ratios), 4) if ratios else None
                ),
                "max_cost_ratio": round(max(ratios), 4) if ratios else None,
                "median_runtime_ms": round(statistics.median(times), 3),
                "mean_runtime_ms": round(statistics.mean(times), 3),
                "mean_visited": round(
                    statistics.mean(r.visited for r in group), 1
                ),
                "mean_visited_vs_dijkstra": (
                    round(statistics.mean(vs_ref), 3) if vs_ref else None
                ),
            }
        )
    order = {name: i for i, name in enumerate(ALGORITHMS)}
    incline_order = {level.value: i for i, level in enumerate(Incline)}
    band_order = {name: i for i, (name, _, _) in enumerate(BANDS)}
    rows.sort(
        key=lambda r: (
            incline_order.get(r.get("incline", ""), 0),
            band_order.get(r.get("band", ""), 0),
            order.get(r["algorithm"], 99),
        )
    )
    return rows


def write_csv(rows: Sequence[dict[str, Any]], path: Path) -> None:
    if not rows:
        return
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)


def print_table(rows: Sequence[dict[str, Any]], columns: Sequence[str]) -> None:
    def fmt(value: Any) -> str:
        return "-" if value is None else str(value)

    widths = [max(len(c), *(len(fmt(r.get(c))) for r in rows)) for c in columns]
    print("  ".join(c.ljust(w) for c, w in zip(columns, widths, strict=True)))
    print("  ".join("-" * w for w in widths))
    for row in rows:
        print(
            "  ".join(
                fmt(row.get(c)).ljust(w)
                for c, w in zip(columns, widths, strict=True)
            )
        )


# ------------------------------------------------------------------------- main


def parse_args(argv: Sequence[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Benchmark the routing algorithms over test routes."
    )
    parser.add_argument(
        "--routes",
        type=Path,
        action="append",
        default=[],
        help="JSON file of hand-picked routes (can be given more than once)",
    )
    parser.add_argument(
        "--random", type=int, default=90, help="number of random routes"
    )
    parser.add_argument(
        "--seed", type=int, default=42, help="seed for the random routes"
    )
    parser.add_argument(
        "--algorithms",
        default=",".join(ALGORITHMS),
        help="comma-separated algorithm names",
    )
    parser.add_argument(
        "--inclines",
        default=",".join(level.value for level in Incline),
        help="comma-separated incline levels",
    )
    parser.add_argument(
        "--repeats", type=int, default=5, help="timed runs per search"
    )
    parser.add_argument(
        "--map", type=Path, default=GRAPH_FILE, help="map .graphml file"
    )
    parser.add_argument(
        "--out", type=Path, default=None, help="folder to save results in"
    )
    return parser.parse_args(argv)


def main(argv: Sequence[str] | None = None, graph: Graph | None = None) -> Path:
    args = parse_args(argv)

    algorithms = [a.strip() for a in args.algorithms.split(",") if a.strip()]
    unknown = [a for a in algorithms if a not in ALGORITHMS]
    if unknown:
        sys.exit(f"Unknown algorithm(s): {', '.join(unknown)}")
    inclines = [Incline(i.strip()) for i in args.inclines.split(",")]

    if graph is None:
        print(f"Loading map {args.map} ...")
        graph = load_graph(args.map)
    map_index = MapIndex(graph)
    if not map_index.has_elevation and inclines != [Incline.NONE]:
        print("Map has no elevation data, so only testing incline 'none'")
        inclines = [Incline.NONE]

    routes: list[TestRoute] = []
    for path in args.routes:
        loaded = load_routes(path)
        print(f"Loaded {len(loaded)} routes from {path}")
        routes += loaded
    random_routes = pick_random_routes(map_index, args.random, args.seed)
    if random_routes:
        print(f"Picked {len(random_routes)} random routes (seed {args.seed})")
    routes += random_routes
    if not routes:
        sys.exit("No routes to test - give --routes and/or --random")

    out = args.out or RESULTS_DIR / datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
    out.mkdir(parents=True, exist_ok=True)
    save_routes(routes, out / "routes.json")

    print(
        f"Running {len(algorithms)} algorithms x {len(inclines)} inclines x "
        f"{len(routes)} routes, {args.repeats} timed runs each"
    )
    runs = run_benchmarks(map_index, routes, algorithms, inclines, args.repeats)

    summary = summarise(runs, ["incline", "algorithm"])
    bands = summarise(runs, ["incline", "band", "algorithm"])
    write_csv([asdict(r) for r in runs], out / "runs.csv")
    write_csv(summary, out / "summary.csv")
    write_csv(bands, out / "bands.csv")
    (out / "settings.json").write_text(
        json.dumps(
            {
                "map": str(args.map),
                "nodes": len(map_index.graph.graph),
                "seed": args.seed,
                "repeats": args.repeats,
                "algorithms": algorithms,
                "inclines": [i.value for i in inclines],
                "routes": len(routes),
                "python": sys.version.split()[0],
                "date": datetime.now().isoformat(timespec="seconds"),
            },
            indent=2,
        ),
        encoding="utf-8",
    )

    print()
    print_table(
        summary,
        [
            "incline",
            "algorithm",
            "routes",
            "optimal_pct",
            "max_cost_ratio",
            "median_runtime_ms",
            "mean_visited",
            "mean_visited_vs_dijkstra",
        ],
    )
    print(f"\nResults saved in {out}")
    return out


if __name__ == "__main__":
    main()
