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

<!-- TODO: Add test cases and results (e.g. a table of start/end locations, expected vs. actual route lengths, run times). -->

_Test cases and results to be added._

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