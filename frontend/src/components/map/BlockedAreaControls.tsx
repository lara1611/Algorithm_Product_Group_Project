/**
 * BlockedAreaControls.tsx
 * @author Thomas Noakes
 */

import type { LatLngTuple } from "../graph/GraphTypes";
import { Button } from "../ui/Button";

type BlockedAreaControlsProps = {
    drawing: boolean;
    areas: LatLngTuple[][];
    draft: LatLngTuple[];
    onFinish: () => void;
    onUndo: () => void;
    onClear: () => void;
};

/**
 * Controls displayed beneath the map while drawing or after areas exist.
 *
 * @param {BlockedAreaControlsProps} props - Drawing state and actions.
 *
 * @returns {JSX.Element | null} The blocked-area panel, when relevant.
 */
export function BlockedAreaControls({
    drawing,
    areas,
    draft,
    onFinish,
    onUndo,
    onClear,
}: BlockedAreaControlsProps) {
    if (!drawing && areas.length === 0) {
        return null;
    }

    return (
        <div
            className="flex flex-col gap-3 border-t border-border
                       bg-red-500/5 p-4 sm:flex-row sm:items-center
                       sm:justify-between"
        >
            <div>
                <p className="text-sm font-semibold">
                    {draft.length > 0
                        ? `Drawing blocked area · ${draft.length} point${draft.length === 1 ? "" : "s"}${areas.length > 0 ? ` · ${areas.length} closed` : ""}`
                        : drawing
                          ? `Drawing blocked area${areas.length > 0 ? ` · ${areas.length} closed` : " · click the map to start"}`
                          : `Blocked areas: ${areas.length}`}
                </p>
                <p className="mt-1 text-xs text-muted">
                    {drawing
                        ? "Add at least 3 points, then click the first point or Finish area. Untick Block out area to select a route."
                        : "These areas are excluded from the next route calculation."}
                </p>
            </div>

            <div className="flex flex-wrap gap-2">
                <Button
                    size="sm"
                    onClick={onFinish}
                    disabled={draft.length < 3}
                >
                    Finish area
                </Button>
                <Button
                    size="sm"
                    onClick={onUndo}
                    disabled={draft.length === 0}
                >
                    Undo point
                </Button>
                <Button
                    size="sm"
                    variant="ghost"
                    onClick={onClear}
                    disabled={areas.length === 0 && draft.length === 0}
                >
                    Clear areas
                </Button>
            </div>
        </div>
    );
}
