# Idea

Use A* to let a user navigate a map

## TODO

- Start with Exeter as a map
    - Can we expand to other areas/let user pick an area?
- Calculating getting around obstacles?
    - *e.g* type of path - simplicity, lowest petrol, cheapest...
- Incline can influence the weights
- Download map data *e.g.* from OpenStreetMap
    - Translate to a graph
- Web (or otherwise) frontend to compare and contrast different implementations/route settings
    - Need to be able to turn the graph nodes into a visible map
    - Need to show visited nodes
- Infrastructure:
    - Algorithm in Python 3.14.x
    - Frontend in (?)
    - API downloads for OSM data
    - Some kind of layer to use nodes/edges with real maps (OSMNx - Python module?)
