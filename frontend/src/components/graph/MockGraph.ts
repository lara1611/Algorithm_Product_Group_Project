/**
 * MockGraph.ts
 * @author Alexander Thomson
 */

import { SEARCH_DIRECTION, type RouteResponse } from "./GraphTypes";

// Mock Exeter search payload tracing real campus roads ([lng, lat] pairs).
export const MOCK_ROUTE_RESPONSE: RouteResponse = {
    algorithm: "astar",
    found: true,
    distance_m: 1240.0,
    cost: 1240.0,
    incline: "none",
    incline_applied: false,
    elevation_gain_m: null,
    elevation_loss_m: null,
    route: [
        [-3.5372, 50.7324], // Perry Rd / Streatham Dr junction
        [-3.5377, 50.7336], // Streatham Drive
        [-3.538, 50.7347], // Streatham Dr / Stocker Rd
        [-3.5372, 50.735], // Stocker Road
        [-3.5366, 50.7357], // Stocker Road bend
        [-3.5358, 50.7364], // Stocker Rd / The Queen's Drive
        [-3.5352, 50.7357], // The Queen's Drive
        [-3.5349, 50.7348], // Outside Forum
        [-3.5341, 50.7351], // Campus path toward roundabout
        [-3.5331, 50.7356],
        [-3.5322, 50.7361], // North Park Rd / Queen's Dr roundabout
        [-3.5326, 50.7369], // North Park Road
        [-3.5318, 50.7374], // North Park Road curve
        [-3.5301, 50.7373], // North Park Road / Rennes Drive
        [-3.5284, 50.7371], // North Park Road east
    ],
    stats: {
        visited: 21,
        runtime_ms: 0.42,
        blocked_edges: 0,
    },
    nodes: {
        // Main path nodes (Streatham Dr -> Stocker Rd -> Queen's Dr -> North Park Rd)
        "1": [-3.5372, 50.7324],
        "2": [-3.5377, 50.7336],
        "3": [-3.538, 50.7347],
        "4": [-3.5372, 50.735],
        "5": [-3.5366, 50.7357],
        "6": [-3.5358, 50.7364],
        "7": [-3.5352, 50.7357],
        "8": [-3.5349, 50.7348],
        "9": [-3.5341, 50.7351],
        "10": [-3.5331, 50.7356],
        "11": [-3.5322, 50.7361],
        "12": [-3.5326, 50.7369],
        "13": [-3.5318, 50.7374],
        "14": [-3.5301, 50.7373],
        "15": [-3.5284, 50.7371],
        // Explored branch 1: North up Streatham Drive
        "16": [-3.5374, 50.7362],
        "17": [-3.5367, 50.7376],
        // Explored branch 2: East along Prince of Wales Road curve
        "18": [-3.5355, 50.7323],
        "19": [-3.5338, 50.7327],
        "20": [-3.5323, 50.7336],
        "21": [-3.5314, 50.7349],
    },
    events: [
        ["1", null, SEARCH_DIRECTION.FORWARD],
        ["2", "1", SEARCH_DIRECTION.FORWARD],
        ["18", "1", SEARCH_DIRECTION.FORWARD],
        ["3", "2", SEARCH_DIRECTION.FORWARD],
        ["19", "18", SEARCH_DIRECTION.FORWARD],
        ["4", "3", SEARCH_DIRECTION.FORWARD],
        ["16", "3", SEARCH_DIRECTION.FORWARD],
        ["20", "19", SEARCH_DIRECTION.FORWARD],
        ["5", "4", SEARCH_DIRECTION.FORWARD],
        ["17", "16", SEARCH_DIRECTION.FORWARD],
        ["21", "20", SEARCH_DIRECTION.FORWARD],
        ["6", "5", SEARCH_DIRECTION.FORWARD],
        ["7", "6", SEARCH_DIRECTION.FORWARD],
        ["8", "7", SEARCH_DIRECTION.FORWARD],
        ["9", "8", SEARCH_DIRECTION.FORWARD],
        ["10", "9", SEARCH_DIRECTION.FORWARD],
        ["11", "10", SEARCH_DIRECTION.FORWARD],
        ["12", "11", SEARCH_DIRECTION.FORWARD],
        ["13", "12", SEARCH_DIRECTION.FORWARD],
        ["14", "13", SEARCH_DIRECTION.FORWARD],
        ["15", "14", SEARCH_DIRECTION.FORWARD],
    ],
};
