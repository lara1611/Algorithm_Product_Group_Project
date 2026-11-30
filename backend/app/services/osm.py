import os

import networkx as nx
import osmnx as ox

# Cache results
ox.settings.use_cache = True
ox.settings.cache_folder = "./.osmnx_cache"

EXETER_PLACE = "Exeter, Devon, England"


def _get_graph_from_place(place: str = EXETER_PLACE) -> nx.MultiDiGraph:
    """
    Uses OSMnx (Overpass API wrapper) to get a list of nodes for a given area.

    Initial download takes a while.
    """
    G = ox.graph_from_place(
        place, network_type="drive", simplify=False, retain_all=False
    )

    return G


def _save_graph(G: nx.MultiDiGraph, fp: str = "data/exeter.graphml") -> None:
    """
    Saves the graph to a local file.
    """
    ox.save_graphml(G, fp)


def get_graph(
    place: str = EXETER_PLACE,
    save: bool = True,
    *,
    fp: str = "data/exeter.graphml",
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


G = get_graph(save=True)
