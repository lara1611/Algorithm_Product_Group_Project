# One-off script: add an elevation (metres) to every node of the saved map, so
# incline settings can change routes. The result is saved back into the same
# .graphml file, so this only needs running once.
#
# Run from the backend folder:
#     uv run python -m app.services.elevation
#
# Elevations come from the free Open Topo Data API, using the EU-DEM 25 m dataset
# (which covers the UK). Its public limits are 100 points per request, 1 request
# per second and 1000 requests per day, so the whole of Exeter takes a few
# minutes but fits easily within a day's limit.
# OSMnx caches the responses, so re-running after a failure doesn't start again.
# https://www.opentopodata.org/

import logging
import math
import sys
from pathlib import Path

from app.services.map import GRAPH_FILE, load_osmnx_graph

OPEN_TOPO_DATA_URL = (
    "https://api.opentopodata.org/v1/eudem25m?locations={locations}"
)
BATCH_SIZE = 100  # max points per request on the public API
PAUSE_S = 1.1  # just over the 1 request per second limit


def add_elevations(path: Path = GRAPH_FILE) -> None:
    import osmnx as ox

    ox.settings.use_cache = True
    ox.settings.log_console = True
    ox.settings.elevation_url_template = OPEN_TOPO_DATA_URL

    G = load_osmnx_graph(path)
    ox.elevation.add_node_elevations_google(
        G, batch_size=BATCH_SIZE, pause=PAUSE_S
    )

    # Points the dataset has no value for come back empty - drop them so those
    # edges are treated as flat, rather than saving "nan" into the file
    missing = [
        node
        for node, data in G.nodes(data=True)
        if data.get("elevation") is None or math.isnan(float(data["elevation"]))
    ]
    for node in missing:
        del G.nodes[node]["elevation"]

    ox.save_graphml(G, path)
    logging.info(
        "Saved elevations for %d of %d nodes to %s",
        len(G) - len(missing),
        len(G),
        path,
    )


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    add_elevations(Path(sys.argv[1]) if len(sys.argv) > 1 else GRAPH_FILE)
