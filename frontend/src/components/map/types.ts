/**
 * types.ts
 * @author Thomas Noakes
 */

// A point selected on the Leaflet map, kept as named fields for readability.
// API coordinates remain `[lat, lng]` tuples.
export type MapPosition = {
    lat: number;
    lng: number;
};
