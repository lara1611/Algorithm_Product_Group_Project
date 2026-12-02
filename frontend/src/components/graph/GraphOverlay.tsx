/**
 * GraphOverlay.tsx
 * @author Alexander Thomson
 */

import { CircleMarker, Polyline } from "react-leaflet";

import {
    SEARCH_DIRECTION,
    type LatLngTuple,
    type VisitEvent,
} from "./GraphTypes";

type GraphOverlayProps = {
    nodes: Record<string, LatLngTuple>;
    events: readonly VisitEvent[];
    progress: number;
    route: readonly LatLngTuple[];
    routeProgress: number;
};

// Converts backend [lng, lat] pairs to Leaflet's [lat, lng] order.
// Change to `return [first, second]` if your backend sends [lat, lng] instead.
function toLeafletCoord([first, second]: LatLngTuple): LatLngTuple {
    return [second, first];
}

// Linearly interpolates between two [lat, lng] points for smooth edge growth.
function interpolateCoord(
    from: LatLngTuple,
    to: LatLngTuple,
    t: number,
): LatLngTuple {
    return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
}

export function GraphOverlay({
    nodes,
    events,
    progress,
    route,
    routeProgress,
}: GraphOverlayProps) {
    const completedCount = Math.floor(progress);
    const partialFraction = progress - completedCount;
    const totalVisible = Math.min(
        events.length,
        partialFraction > 0 ? completedCount + 1 : completedCount,
    );

    if (totalVisible === 0 && routeProgress <= 0) {
        return null;
    }

    const visibleEvents = events.slice(0, totalVisible);

    // Build smoothly growing final route coordinates based on routeProgress (0 -> 1)
    const fullRouteCoords = route.map(toLeafletCoord);
    const visibleRouteCoords: LatLngTuple[] = [];

    if (routeProgress > 0 && fullRouteCoords.length > 1) {
        const totalSegments = fullRouteCoords.length - 1;
        const scaled = routeProgress * totalSegments;
        const fullSegments = Math.floor(scaled);
        const segFraction = scaled - fullSegments;

        for (let i = 0; i <= Math.min(fullSegments, totalSegments); i++) {
            const coord = fullRouteCoords[i];
            if (coord) {
                visibleRouteCoords.push(coord);
            }
        }

        const segStart = fullRouteCoords[fullSegments];
        const segEnd = fullRouteCoords[fullSegments + 1];
        if (segStart && segEnd && segFraction > 0) {
            visibleRouteCoords.push(
                interpolateCoord(segStart, segEnd, segFraction),
            );
        }
    }

    const activeEvent = visibleEvents[visibleEvents.length - 1];
    const activeRawCoord = activeEvent ? nodes[activeEvent[0]] : undefined;
    const activeCoord = activeRawCoord
        ? toLeafletCoord(activeRawCoord)
        : undefined;

    return (
        <>
            {/* Explored street edges from [nodeId, parentId, direction] tuples */}
            {visibleEvents.map((event, index) => {
                const [nodeId, parentId, direction] = event;
                if (parentId === null) {
                    return null;
                }

                const rawFrom = nodes[parentId];
                const rawTo = nodes[nodeId];
                if (!rawFrom || !rawTo) {
                    return null;
                }

                const fromCoord = toLeafletCoord(rawFrom);
                const toCoord = toLeafletCoord(rawTo);
                const isLeadingEdge =
                    index === completedCount && partialFraction > 0;
                const endCoord = isLeadingEdge
                    ? interpolateCoord(fromCoord, toCoord, partialFraction)
                    : toCoord;

                const edgeColor =
                    direction === SEARCH_DIRECTION.BACKWARD
                        ? "#9333ea"
                        : "#2563eb";

                return (
                    <Polyline
                        key={`edge-${parentId}-${nodeId}-${index}`}
                        positions={[fromCoord, endCoord]}
                        pathOptions={{
                            color: edgeColor,
                            weight: 3.5,
                            opacity: 0.65,
                            lineCap: "round",
                            lineJoin: "round",
                        }}
                        interactive={false}
                    />
                );
            })}

            {/* Frontier marker at the latest explored node */}
            {activeCoord && routeProgress <= 0 && (
                <CircleMarker
                    center={activeCoord}
                    radius={5}
                    pathOptions={{
                        color: "#1d4ed8",
                        fillColor: "#93c5fd",
                        fillOpacity: 0.95,
                        weight: 2,
                    }}
                    interactive={false}
                />
            )}

            {/* Final winning route sweeping from start to destination */}
            {visibleRouteCoords.length > 1 && (
                <Polyline
                    positions={visibleRouteCoords}
                    pathOptions={{
                        color: "#eab308",
                        weight: 6,
                        opacity: 0.95,
                        lineCap: "round",
                        lineJoin: "round",
                    }}
                    interactive={false}
                />
            )}
        </>
    );
}
