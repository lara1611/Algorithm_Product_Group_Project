/**
 * useBlockedAreas.ts
 * @author Thomas Noakes
 */

import { useCallback, useState } from "react";

import type { LatLngTuple } from "../components/graph/GraphTypes";

type BlockedAreas = {
    drawing: boolean;
    areas: LatLngTuple[][];
    draft: LatLngTuple[];
    setDrawingMode: (enabled: boolean) => void;
    addPoint: (point: LatLngTuple) => void;
    finish: () => boolean;
    undoPoint: () => void;
    clear: () => void;
};

/**
 * Owns the blocked-area drawing state: completed polygons and the draft.
 *
 * @returns {BlockedAreas} Drawing state and mutators.
 */
export function useBlockedAreas(): BlockedAreas {
    const [drawing, setDrawing] = useState(false);
    const [areas, setAreas] = useState<LatLngTuple[][]>([]);
    const [draft, setDraft] = useState<LatLngTuple[]>([]);

    // Turning drawing off discards an unfinished polygon but keeps closed areas.
    const setDrawingMode = useCallback((enabled: boolean) => {
        setDrawing(enabled);
        if (!enabled) {
            setDraft([]);
        }
    }, []);

    const addPoint = useCallback((point: LatLngTuple) => {
        setDraft((prev) => [...prev, point]);
    }, []);

    /**
     * Closes the draft if it has at least three points.
     *
     * @returns {boolean} Whether a polygon was completed.
     */
    const finish = useCallback((): boolean => {
        if (draft.length < 3) {
            return false;
        }
        setAreas((prev) => [...prev, draft]);
        setDraft([]);
        return true;
    }, [draft]);

    const undoPoint = useCallback(() => {
        setDraft((prev) => prev.slice(0, -1));
    }, []);

    const clear = useCallback(() => {
        setAreas([]);
        setDraft([]);
    }, []);

    return {
        drawing,
        areas,
        draft,
        setDrawingMode,
        addPoint,
        finish,
        undoPoint,
        clear,
    };
}
