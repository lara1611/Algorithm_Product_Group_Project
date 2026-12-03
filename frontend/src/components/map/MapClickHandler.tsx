/**
 * MapClickHandler.tsx
 * @author Thomas Noakes, Lucas Cunningham, Alexander Thomson
 */

import type { LeafletMouseEvent } from "leaflet";
import { useMapEvents } from "react-leaflet";

import type { MapPosition } from "./types";

type MapClickHandlerProps = {
    onSelect: (position: MapPosition) => void;
};

/**
 * Registers a Leaflet click handler and forwards the clicked coordinates.
 *
 * @param {MapClickHandlerProps} props - The click callback.
 *
 * @returns {null} Registers map events without rendering an element.
 */
export function MapClickHandler({ onSelect }: MapClickHandlerProps) {
    useMapEvents({
        click(event: LeafletMouseEvent) {
            onSelect({
                lat: event.latlng.lat,
                lng: event.latlng.lng,
            });
        },
    });

    return null;
}
