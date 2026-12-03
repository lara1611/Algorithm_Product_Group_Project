# Smart Route Planner

> An interactive route mapping system powered by the A\* search algorithm family, for urban explorers looking for safe journeys around Exeter, with capability to avoid specified areas.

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
- [Frontend](#frontend)
- [Backend](#backend)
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

#### Prerequisites

- [Python](https://www.python.org/) 3.12 or newer
- [Node.js](https://nodejs.org/) 18 or newer (includes `npm`)
- [Git](https://git-scm.com/)

Recommended tools (used automatically when available):

- [just](https://github.com/casey/just) 1.59+ — task runner for the recipes in `justfile`
- [uv](https://docs.astral.sh/uv/) — Python package manager (falls back to `pip` + `.venv`)
- [pnpm](https://pnpm.io/) — Node package manager (falls back to `npm`)

> On Windows, `just` recipes run in PowerShell (`pwsh.exe`).

#### 1. Clone the repository

```powershell
git clone https://github.com/lara1611/Algorithm_Product_Group_Project.git
cd Algorithm_Product_Group_Project
```

#### 2. Install dependencies

**Recommended (with `just`):**

```powershell
just install
```

This installs backend Python dependencies and frontend Node dependencies. Run `just doctor` to see which tools were detected.

**Manual install (without `just`):**

Backend (with `uv`):

```powershell
cd backend
uv sync
```

Backend (without `uv`, using `pip`):

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1   # Windows PowerShell
# source .venv/bin/activate    # macOS/Linux
python -m pip install --upgrade pip
python -m pip install -e . --group dev
```

Frontend:

```powershell
cd frontend
pnpm install
# or, without pnpm:
npm install
```

#### 3. First-run note

On first startup, the backend looks for `backend/exeter_walk.graphml`. If the file is missing, it downloads the Exeter walking network from OpenStreetMap (`network_type="walk"`). This needs internet access and can take a few minutes.

The downloaded graph may not include elevation data. Without elevation data, incline weighting is disabled and the API reports `incline_applied: false`. To add elevations (optional, one-off):

```powershell
cd backend
uv run python -m app.services.elevation
```

### Running the Application

**Recommended:**

```powershell
just dev
```

This starts the backend at `http://localhost:4567` and the frontend at
`http://localhost:5173`.

**Run separately:**

```powershell
just dev-backend
just dev-frontend
```

**Without `just`:**

```powershell
# Backend
cd backend
uv run python -m uvicorn app.main:app --reload --port 4567

# Frontend (in a separate terminal)
cd frontend
pnpm dev
```

Open `http://localhost:5173/map` to use the interactive route planner. The Vite dev server proxies `/api/*` requests to the backend.

### Testing

```powershell
just test
```

Or run each suite separately:

```powershell
just test-backend
just test-frontend
```

**Without `just`:**

```powershell
# Backend
cd backend
uv run pytest

# Frontend
cd frontend
pnpm run test
```

For the full quality gate (format check, lint, typecheck, tests):

```powershell
just check
```

---

## The A\* Algorithm

A\* combines **Dijkstra's algorithm** with a **heuristic**.

- Dijkstra's algorithm always expands the node with the lowest cost so far.
- The heuristic estimates how far each node is from the goal.
- Combining the two steers the search towards the goal while still guaranteeing the shortest path.

### How It Works

For each node _n_, A\* computes an estimated total cost:

$$
f(n) = g(n) + h(n)
$$

| Term   | Name                 | Meaning                                                                             |
| ------ | -------------------- | ----------------------------------------------------------------------------------- |
| $g(n)$ | Accumulated cost     | Cost of the path so far from the start state to node _n_                            |
| $h(n)$ | Heuristic            | Estimate of the lowest cost from node _n_ to the goal state                         |
| $f(n)$ | Estimated total cost | Estimated cost of the cheapest path from start to goal that passes through node _n_ |

The algorithm repeats three steps:

1. Choose the unexpanded node _n_ with the lowest value of $f(n)$, the most promising node.
2. Expand _n_: update the accumulated cost of each of its unexpanded neighbours if a cheaper path to that neighbour goes through _n_.
3. Stop when the goal node is expanded.

**Optimality:** With a _consistent_ heuristic, a node that has been expanded is guaranteed to have the lowest possible cost from the start state. A consistent heuristic never overestimates and satisfies $h(n) \le \text{Cost}(n, m) + h(m)$ for every edge from $n$ to $m$. Straight-line distance between two points is consistent for road networks.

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

| Measure | Complexity          |
| ------- | ------------------- |
| Time    | $O((V + E) \log V)$ |
| Space   | $O(V)$              |

- **V** is the number of nodes (vertices). **E** is the number of edges.
- The time bound assumes a binary-heap priority queue and is the worst case.
- In the worst case each node is removed from the queue once and each edge is checked once.
- Each queue operation costs $O(\log V)$.
- In practice a good heuristic means far fewer nodes are explored than this bound suggests.

---

## File Structure
project/
|-- backend/
|  |-- app/
|  |  |-- algorithms/
|  |  |-- api/
|  |  |-- schemas/
|  |  |-- services/
|  |-- benchmarks/
|  |  |-- results/
|  |-- tests/
| -- frontend/
|  |  |-- node_modules/
|  |  |-- src/
|  |  |  |-- components/
|  |  |  |  |-- graph/
|  |  |  |  |-- layout/
|  |  |  |  |-- map/
|  |  |  |  |-- ui/
|  |  |  |-- contexts/
|  |  |  |-- hooks/
|  |  |  |-- pages/
|  |  |  |  |-- images/
|  |  |  |-- services/
|  |  |  |-- test/
|  |  |  |-- App.tsx
|  |  |  |-- index.css
|  |  |  |-- main.tsx
|-- docs/

## Frontend

This folder contains files formulating the user interface of the project, allowing the user interact and use the application. Additionally containing files linking the front and backends together. All following files are contained within frontend/src.

- GraphOverlay.tsx
  frontend/src/components/graph
  This file draws the algorithms search path on the displayed map, showing the edges explored and final route. Using the inputs: `nodes`, `events`, `progress`, `route` and `routeProgress`. `interpolateChord` finds a point between two coordinates, alowing the route to render smoothly. The explored edges for each visable event draws a line between the parent and following node. The leading edge is partially drawn based on the fractional part of progress. Forward and backward search edges are respectivley displayed as blue and purple. A frontier marker displays a circle on most recent node, and the final route is visualised in yellow, turning `routeProgress` into a number of full segments plus a fraction of the next.

- GraphTypes.ts
  frontend/src/components/graph
  This file holds the shared Type-Script types for the data passed between the front and back ends. Defining within `LatLangTuple`, a coordinate pair, `SEARCH_DIRECTION`/`SearchDirection` - constants for forward (0) and backwards (1) searches, matching graph.py as const alongside the derived type, resulting in `SearchDirection` being exactly 1 or 0. `VisitEvent` providing a single step of the search log. `RouteStats`: the number of nodes visited and runtime. `RouteResponse`: the full api route response. `AlgorithmName`: The four algorithm keys matching the backend registry. `InclineLevel` setting selected.

- MockGraph.ts
  frontend/src/components/graph
  This file provides fake route data for A* search algorithm, shaped like a real `RouteResponce`, allowing the map overlay and animation to be built and tested without running the backend.

- AppLayout.tsx
  frontend/src/components/layout
  This provides the core structure for each page, containing the sidebar, header, and page content within <main>.

- Header.tsx
  frontend/src/components/layout
  Formats the Header component, of which is displayed at the top of every page, displaying the page title, retrieving the current URL path from `useLocation`; and a dark/light theme toggle, uilizing the current theme, and a `toggleTheme` function from `useTheme` context.

- Sidebar.tsx
frontend/src/components/layout
This formalises the sidebar component displayed on the page, allowing for page navigation - displaying home, map, algorithms and recources entries. Each entry comprising of a path, label and Lucide icon, alongside an end flag.

- BlockedAreaControls.tsx
frontend/src/components/map
This file formalises the panel displayed under the map, whilst the user has drawn or is in the process of drawing areas to avoid. This maps the avoid_areas polygons to the backend. Utilising the Props:`drawing`: Dictates whether drawing mode is on, `areas`: The finished polygons as a list of `[lat, lng]`' coordinate points, `draft`: Points of currently polygone being drawn, `onFinish`, `onUndo`, `onClear`: callbacks supplied by parent.

- MapClickHandler.tsx
frontend/src/components/map
This file utilises react-leaflet `useMapEvents` hook to listen for clicks on the map. Upon each click it takes the coordinates from the Leaflet event and passes them onto the onSelect callback.

- MapSettings.tsx
frontend/src/components/map
This file structures the settings panel displayed within the Map page, as a collapsable component. Displayed as a two column grid wrapping contents within an `ExpandBox` providing algorithm and incline drop down options.


- RouteMap.tsx
frontend/src/components/map
This file provides the Leaflet map, containing the drawing animation, start and end markers, blocked areas and polygon currently drawn. `DraftArea` displaying the polygon currently being drawn, and `RouteMap` rendering a `MapContainer` containing data refering to the visualisation of these features.

- types.ts
frontend/src/components/map
This file's used to define a single type denoted as `MapPosition` refering to a point that has been clicked on the map stored as `{ lat, lng }` coordinates.


- Button.tsx
frontend/src/components/ui
This file contains a resuable `button` component, wrapping the naive <button> and allowing for consistant styling. Aditionally containing a `variant` and `size`, with these mapped to Tailwind classes. Defualting to a medium secondary button, stopping accidiental forms from being submitted.

- ErrorPopup.tsx
frontend/src/components/ui
This file forms a dismissable error popup notification, appearing when an issue arises on the page.

- ExpandBox.tsx
frontend/src/components/ui
This file structures a shared collapsible panel utilised by the algorithms and map settings.


- theme-context.ts
  frontend/src/contexts
  This sets up the shared theme for the app, defining the Theme - (dark/light), `ThemeContextValue` - dentoting the shape components gain from the context (`Theme` and `toggleTheme()`), `ThemeContext` - React context default set to undefined.

- ThemeContext.tsx
  frontend/src/contexts
  This file is the `ThemeProvider` component, setting the theme state and passing it to the rest of the app through `ThemeContext`. The `getInitialTheme()`, decides the starting theme. `ThemeProvider` stores the theme in `useState` and initalises it with `getInitialTheme`; passing the function lazily. Further `useEffect` runs when the theme changes changing the dark/light class in <html>, and sets CSS `color-scheme`, then saves this to `localStorage`.

- useTheme.ts
frontend/src/contexts
This file provides components access to the theme. Working by reading `ThemeContext` with `useContext`. Thowing an error if the component isnt inside a `ThemeProvider`, allowing for components to use the result without checking for `undefined`.

- useBlockedAreas.ts
frontend/src/hooks
This file structures a hook that owns all the state for drawing blocked areas. `MapPage` calls this, then passes its values and functions into `RouteMap`, `BlockedAreaControls` and `MapSettings`.

- useSearchAnimation.ts
frontend/src/hooks
This file structures the animation logic, controling how thr search and final route are displayed on the map page.

- AlgorithmsPage.tsx
frontend/src/pages
This file provides the algorithms page, providing information explaining all four pathfinding algorithms. Using two helpers `Table` and `ExpandBox` respectivley rendering a <table> from an array of headers and a 2D array of rows; and providing an accordion section,  that can be toggled to display content.

- HomePage.tsx
  frontend/src/pages
  This file formalises the home page, displaying a header, intro, and two images implemented as buttons. The buttons upon click, call `useNavigate` to send the user to the selected page.

- MapPage.tsx
frontend/src/pages
This file coordinates the main map page of the application, holding the states: start/end points, route result, loading/error states and chosen algorithm and incline. Using both `useBlockedAreas` and `useSearchAnimation` hooks, respectivley to draw areas to avoid and play the search animation.

- NotFoundPage.tsx
frontend/src/pages
This file provides a 404 page not found error, displayed when the URL does not match a route.

- Resources.tsx
  frontend/src/pages
  This file contains the recources crediting any third-party libraries or bits of data used within the frontend.

- api.ts
frontend/src/services
This module helps provide communication between the projects front and back end.

- setup.ts
frontend/src/test
This file structures the Vitest settup, funning before each test file.

- App.tsx
  frontend/src
  This file provides the root component, linking the themes, router and pages. Conducting a backend health check on first load, using `useEffect` to call `checkBackend()`, logging the result to the console or an error if the backend cannot be reached. Everything is wrapped in `ThemeProvider` so `useTheme`, works everywhere, and in `BrowserRouter` enabling URL-based routing. With each page nested within `AppLayout`, providing each page with a sidebar and header, rendered through the layouts <Outlet />.

- main.tsx
  frontend/src
  This file provides the apps entry point, importing the global style sheet (index.css), inclduing Tailwind and theme variables. Finds the <div id="root"> in `index.html`, and creates a React root in that location and renders <App /> inside <StrictMode>

## Backend

The backend directory contains the app directory, which houses the backend code.

- astar.py
  backend/app/algorithms
  This is the file containing the A* algorithm, a search algorithm that employs a heuristic to search for paths in the direction of the goal
  It takes an input in the form of a graph object, as well as source and goal nodes, and returns the length of the found route and a list of the nodes that make it up.

- bi_directional.py
  backend/app/algorithms
  This file contains the bi-directional A* algorithm code. This algorithm starts two instances of the A* algorithm, one starting at the source node and one starting at the goal node
  The aim is for the two searches to meet in the middle, reducing the overall number of nodes expanded in the search
  It also takes a graph, source, and goal as an input and returns the length of the path found, as well as the nodes comprising it.

- dijkstra.py
  backend/app/algorithms
  This is a file containing the code for Dijkstra’s algorithm
  This is similar to A*, however does not use a heuristic, and instead has a greedy approach of expanding the node with the lowest total cost from the source first. It has the same input and outputs as the other algorithms.

- graph.py
  backend/app/algrithms
  This file handles the data from the OSMNX map in the frontend, converting the map data into a graph that the search algorithms can interact with

- incline.py
  backend/app/algrithms
  This file adds hills to route costs, allowing the algrithms pasths to be adjusted by user preference, depending on the users incline setting.

- resgistry.py
  backend/app/algorithms
  This file provides the mapping between each algoriothms name as used by the API and the bemchmarks, to the function that runs it. Importing the four search functions and defining an Algorithm type alias.

- wieghted_astar.py
  backend/app/algorithms
  This file allows for an implementation of the A* algorithm with a weight that influences heuristic estimates to reduce the number of nodes expanded.

- routes.py
  backend/app/api
  This file provides the backends API router (FastAPI) defining each api endpoint (GET:/health, /algorithms, /inclines, /geojson?Place=..., and POST /route) that the frontend is able to call.

- node.py
  backend/app/schemas
  This file is a Pydantic schema used to define the shape of the node data that the API returns. Defining: `Node`, a single OpenStreetMap node, and `NodesResponce`, a responce containing a count and a list of `Node S`.

- route.py
  backend/app/schemas
  This file contains Pydantic schemas needed for the routing API. Defining and validating the responce bodies used by `/route`, `/inclines` and `/compare` endpoint.

- elevation.py
backend/app/services/
This file is a one-off script setup used to add an elevation to each node within the saved Exeter map, providing data for the incline settings.

- map.py
backend/app/services/
This file contains the backends map service. Loading the map and preparing the graph that each route service requests.

- osm.py
backend/app/services/
This file provides the OSM (Open Street Map) service, loading the map and converting it to `GeoJSON` for the `/api/geojson` endpoint.

- benchmarks/
backend/app/
This folder is used to store previous test results, allowing for referencing and analysis of algorithms performance.

- run_benchmarks.py
backend/app/benchmarks
This file provides the framework for comparison of all routing algorithms. This file builds a set of test routes, loaded from JSON files (`handpicked_routes.json`), optionally containing blocked out areas. With 90 default random routes chosen with a fixed seed, allowing for reproducability. With lengths varying between short (<1km), medium (1-3km), and long (>3km), with a pair only being kept if a route exists bwteen two points. Next every combination of route including incline level and algorithm is ran. Results recorded as: `routes.json`: Exact routes tested,`runs.csv`: One row per run, `summary.csv`: Averages per algorithm and incline level, `bands.csv`: The same averages split by route length, and `settings.json`: The seed, number of repeats, alongside Python verson and date.

- test_api.py
backend/app/tests
This file is a pytest file for the backend API, utilising FastAPI's `TestClient`, sending requests to the application in memory without starting a server.

- main.py
  backend/app
  This is an implementation of fastAPI. This file allows the backend to communicate with the frontend, receiving map coordinates and returning the path found from start to destination.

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

| Resource                                        | Description                                                                                             | Licence                                            |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| [OpenStreetMap](https://www.openstreetmap.org/) | Open, community-maintained map data covering the whole world                                            | [ODbL](https://opendatacommons.org/licenses/odbl/) |
| [OSMnx](https://github.com/gboeing/osmnx)       | Python package for downloading, modelling, analysing and visualising street networks from OpenStreetMap | MIT                                                |

- **OpenStreetMap** data is free to use under the Open Database License. The licence requires attribution: _© OpenStreetMap contributors_.
- **OSMnx** connects this project to OpenStreetMap. It retrieves street networks and converts them into graphs that the A\* algorithm can search.

### Limitations

<!-- TODO: Describe limitations of the resources used (e.g. data completeness/accuracy, API rate limits, download times for large areas). -->

_Limitations to be added._

---

## Contribution Division

| Team Member | Contributions |
| ----------- | ------------- |
| Alex        | Graph overlay and animation, frontend implementation of incline weighting           |
| Thomas      | Repository scaffolding, UI setup, API middleware, map viewer           |
| Lucas       | Frontend development, pseudocode, README, backend documentation           |
| Alfie       | Bi-directional A* + Dijkstra algorithms, graph functionality on backend, benchmarking           |
| Lara        | Presentation, A* + Weighted A* algorithm implementation           |
| Eleanor     | README, frontend documentation, pseudocode          |

_Contribution division to be added._

---

## Generative AI Statement

<!-- TODO: State how (or whether) generative AI tools were used in this project. -->

_Generative AI statement to be added._
