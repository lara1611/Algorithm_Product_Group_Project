import os

import networkx as nx
import osmnx as ox

# Cache results
ox.settings.use_cache = True
ox.settings.cache_folder = "./.osmnx_cache"

EXETER_PLACE = "Exeter, Devon, England"

# Walking network, to match the routing graph (routes are pedestrian only)
NETWORK_TYPE = "walk"
DEFAULT_GRAPH_FP = "data/exeter_walk.graphml"


def _get_graph_from_place(place: str = EXETER_PLACE) -> nx.MultiDiGraph:
    """
    Uses OSMnx (Overpass API wrapper) to get a list of nodes for a given area.

    Initial download takes a while.
    """
    G = ox.graph_from_place(
        place, network_type=NETWORK_TYPE, simplify=False, retain_all=False
    )

    return G



def _save_graph(G: nx.MultiDiGraph, fp: str = DEFAULT_GRAPH_FP) -> None:
    """
    Saves the graph to a local file.
    """
    ox.save_graphml(G, fp)


def get_graph(
    place: str = EXETER_PLACE,
    save: bool = True,
    *,
    fp: str = DEFAULT_GRAPH_FP,
) -> nx.MultiDiGraph:
    """
    Gets the graph of nodes.

    Checks if the data has already been downloaded. If not, download by a
    place name and optionally save to file.
    """
    if os.path.exists(fp):
        # Data already downloaded
        G = ox.load_graphml(fp)
        return G
    else:
        # Get the data
        G = _get_graph_from_place(place)
        if save:
            # Choose to save it
            _save_graph(G, fp)
        return G


def _sanitise_value(value: object) -> object:
    """Convert an attribute value into something JSON serialisable."""
    if isinstance(value, (list, tuple, set)):
        return [_sanitise_value(item) for item in value]
    if isinstance(value, bool):
        return value
    if isinstance(value, (int, float, str)):
        return value
    return str(value)


def graph_to_geojson(G: nx.MultiDiGraph) -> dict[str, object]:
    """
    Convert an OSMnx graph into a GeoJSON FeatureCollection.

    Nodes become Point features and edges become LineString features, using
    longitude/latitude ordering so the result can be consumed directly by
    Leaflet's ``L.geoJSON`` helper.
    """
    features: list[dict[str, object]] = []

    for node_id, data in G.nodes(data=True):
        lon = float(data["x"])
        lat = float(data["y"])
        properties: dict[str, object] = {"id": _sanitise_value(node_id)}
        for key, value in data.items():
            if key not in ("x", "y"):
                properties[key] = _sanitise_value(value)

        features.append(
            {
                "type": "Feature",
                "geometry": {"type": "Point", "coordinates": [lon, lat]},
                "properties": properties,
            }
        )

    for u, v, key, data in G.edges(keys=True, data=True):
        try:
            start_lon = float(G.nodes[u]["x"])
            start_lat = float(G.nodes[u]["y"])
            end_lon = float(G.nodes[v]["x"])
            end_lat = float(G.nodes[v]["y"])
        except (KeyError, TypeError, ValueError):
            continue

        properties = {
            "u": _sanitise_value(u),
            "v": _sanitise_value(v),
            "key": _sanitise_value(key),
        }
        for attr_key, value in data.items():
            properties[attr_key] = _sanitise_value(value)

        features.append(
            {
                "type": "Feature",
                "geometry": {
                    "type": "LineString",
                    "coordinates": [
                        [start_lon, start_lat],
                        [end_lon, end_lat],
                    ],
                },
                "properties": properties,
            }
        )

    return {"type": "FeatureCollection", "features": features}


_geojson_cache: dict[str, object] | None = None
_geojson_cache_place: str | None = None


def get_geojson(place: str = EXETER_PLACE) -> dict[str, object]:
    """
    Get the (cached) GeoJSON representation of the OSM graph for ``place``.

    Defaults to Exeter.
    """
    global _geojson_cache, _geojson_cache_place

    if _geojson_cache is None or _geojson_cache_place != place:
        graph = get_graph(place=place)
        _geojson_cache = graph_to_geojson(graph)
        _geojson_cache_place = place

    return _geojson_cache
