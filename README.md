# Smart Route Planner

> An interactive route mapping system powered by the A\* search algorithm.

**Algorithm_Product_Group_Project**

![Python](https://img.shields.io/badge/python-3.x-blue)
![OSMnx](https://img.shields.io/badge/built%20with-OSMnx-green)
![OpenStreetMap](https://img.shields.io/badge/data-OpenStreetMap-7ebc6f)

---

## Table of Contents

- [Overview](#overview)
- [Getting Started](#getting-started)
  - [Installation](#installation)
  - [Running the Application](#running-the-application)
  - [Testing](#testing)
- [The A\* Algorithm](#the-a-algorithm)
  - [How It Works](#how-it-works)
  - [Pseudocode](#pseudocode)
  - [Complexity](#complexity)
- [Test Cases and Results](#test-cases-and-results)
- [Third-Party Resources](#third-party-resources)
  - [Limitations](#limitations)
- [Contribution Division](#contribution-division)
- [Generative AI Statement](#generative-ai-statement)

---

## Overview

Smart Route Planner finds the shortest route between two locations on a real-world street network. It uses map data from [OpenStreetMap](https://www.openstreetmap.org/) and finds the route with the A\* search algorithm.

---

## Getting Started

### Installation

<!-- TODO: Add installation instructions. For example:

```bash
git clone https://github.com/<user>/Algorithm_Product_Group_Project.git
cd Algorithm_Product_Group_Project
pip install -r requirements.txt
```
-->

_Installation instructions to be added._

### Running the Application

<!-- TODO: Add instructions for running the application, e.g. `python main.py`. -->

_Running instructions to be added._

### Testing

<!-- TODO: Add instructions for running the test suite, e.g. `pytest`. -->

_Testing instructions to be added._

---

## The A\* Algorithm

A\* combines **Dijkstra's algorithm** with a **heuristic**.

- Dijkstra's algorithm always expands the node with the lowest cost so far.
- The heuristic estimates how far each node is from the goal.
- Combining the two steers the search towards the goal while still guaranteeing the shortest path.

### How It Works

For each node *n*, A\* computes an estimated total cost:

$$
f(n) = g(n) + h(n)
$$

| Term | Name | Meaning |
|------|------|---------|
| $g(n)$ | Accumulated cost | Cost of the path so far from the start state to node *n* |
| $h(n)$ | Heuristic | Estimate of the lowest cost from node *n* to the goal state |
| $f(n)$ | Estimated total cost | Estimated cost of the cheapest path from start to goal that passes through node *n* |

The algorithm repeats three steps:

1. Choose the unexpanded node *n* with the lowest value of $f(n)$, the most promising node.
2. Expand *n*: update the accumulated cost of each of its unexpanded neighbours if a cheaper path to that neighbour goes through *n*.
3. Stop when the goal node is expanded.

**Optimality:** With a *consistent* heuristic, a node that has been expanded is guaranteed to have the lowest possible cost from the start state. A consistent heuristic never overestimates and satisfies $h(n) \le \text{Cost}(n, m) + h(m)$ for every edge from $n$ to $m$. Straight-line distance between two points is consistent for road networks.

### Pseudocode

```text
Initialise a priority queue Q containing the start state Xs
Set g(Xs) = 0 and g(n) = ∞ for every other node n

While Q is not empty:
    Remove the node n with the lowest f(n) = g(n) + h(n) from Q
    Mark node n as expanded

    If node n is the goal state:
        Return TRUE (path found)

    For each unexpanded neighbour m of node n:
        If g(n) + Cost(n, m) < g(m):
            g(m) = g(n) + Cost(n, m)
            Insert / update m in Q with f(m) = g(m) + h(m)

Return FALSE (no path exists)
```

### Complexity

| Measure | Complexity |
|---------|------------|
| Time    | $O((V + E) \log V)$ |
| Space   | $O(V)$ |

- **V** is the number of nodes (vertices). **E** is the number of edges.
- The time bound assumes a binary-heap priority queue and is the worst case.
  - In the worst case each node is removed from the queue once and each edge is checked once.
  - Each queue operation costs $O(\log V)$.
- In practice a good heuristic means far fewer nodes are explored than this bound suggests.

---

## Test Cases and Results

### Test cases

Every algorithm was run on the same **114 routes** across Exeter's walking network (14,421 nodes):

- **24 hand-picked routes** chosen to cover typical and awkward journeys, e.g. crossing the river or going round the edge of the map (`backend/benchmarks/handpicked_routes.json`)
- **90 random routes** (seed 42), spread evenly across short (< 1 km), medium (1–3 km) and long (> 3 km) straight-line distances

Each route was run with all four algorithms at all four incline settings (none, low, medium, high), giving 1,824 searches. Runtimes are the median of 5 timed runs. Dijkstra is always optimal, so it is used as the reference: a route counts as **correct** if its cost matches Dijkstra's.

To reproduce, run from `backend/`:

```bash
uv run python -m benchmarks.run_benchmarks --routes benchmarks/handpicked_routes.json
```

Results are saved to `backend/benchmarks/results/<date-time>/` (`runs.csv`, `summary.csv`, `bands.csv`, `routes.json`).

### Results

| No incline | Dijkstra | A* | Bidirectional A* | Weighted A* (w = 1.5) |
|---|---|---|---|---|
| Optimal routes | 100% | 100% | 100% | 17.5% |
| Average / worst extra cost | 0% / 0% | 0% / 0% | 0% / 0% | +2.8% / +14.9% |
| Median runtime | 8.4 ms | 3.7 ms | 3.6 ms | 0.8 ms |
| Nodes visited vs Dijkstra | 100% | 27% | 25% | 11% |

- **Correctness:** all algorithms found a route in every search. A* and bidirectional A* matched Dijkstra's cost every time, including with incline weighting on.
- **Search effort:** the straight-line heuristic lets A* skip about three-quarters of the nodes Dijkstra visits (Figure 1). Each node costs more because of the haversine calculation, so A* is typically only about 1.6× faster.
- **Bidirectional A*** visits the fewest nodes of the optimal algorithms, but its two queues add overhead, so it is only faster than A* on long routes.
- **Incline:** higher incline settings make the A* variants explore more (A* rises from 27% to 40% of Dijkstra's nodes), because the straight-line estimate ignores climbing (Figure 2). Routes stay optimal.
- **Weighted A*** is fastest at every distance, but its routes are on average 2.8% longer and at most 14.9% longer, well within its 1.5× bound (Figure 3).

![Figure 1: nodes visited against route length](docs/results/1_nodes_vs_distance.svg)

![Figure 2: effect of incline on nodes visited](docs/results/2_incline_effect.svg)

![Figure 3: weighted A* extra route cost by distance band](docs/results/3_weighted_astar_cost.svg)

Timings were measured in Python 3.12 on a single laptop, so the ratios between algorithms are more meaningful than the absolute times.

---

## Third-Party Resources

| Resource | Description | Licence |
|----------|-------------|---------|
| [OpenStreetMap](https://www.openstreetmap.org/) | Open, community-maintained map data covering the whole world | [ODbL](https://opendatacommons.org/licenses/odbl/) |
| [OSMnx](https://github.com/gboeing/osmnx) | Python package for downloading, modelling, analysing and visualising street networks from OpenStreetMap | MIT |

- **OpenStreetMap** data is free to use under the Open Database License. The licence requires attribution: *© OpenStreetMap contributors*.
- **OSMnx** connects this project to OpenStreetMap. It retrieves street networks and converts them into graphs that the A\* algorithm can search.

### Limitations

<!-- TODO: Describe limitations of the resources used (e.g. data completeness/accuracy, API rate limits, download times for large areas). -->

_Limitations to be added._

---

## Contribution Division

<!-- TODO: List team members and their contributions, e.g.:

| Team Member | Contributions |
|-------------|---------------|
| Name        | ...           |
-->

_Contribution division to be added._

---

## Generative AI Statement

<!-- TODO: State how (or whether) generative AI tools were used in this project. -->

_Generative AI statement to be added._