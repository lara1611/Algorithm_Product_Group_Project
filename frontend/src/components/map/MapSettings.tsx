/**
 * MapSettings.tsx
 * @author Thomas Noakes
 */

import { Cog } from "lucide-react";

import { ExpandBox } from "../ui/ExpandBox";
import type { AlgorithmName, InclineLevel } from "../graph/GraphTypes";

const ALGORITHMS: { value: AlgorithmName; label: string }[] = [
    { value: "astar", label: "A* Algorithm" },
    { value: "dijkstra", label: "Djikstra's Algorithm" },
    { value: "bidirectional_astar", label: "Bidirectional A*" },
    { value: "weighted_astar", label: "Weighted A*" },
];

const INCLINES: { value: InclineLevel; label: string }[] = [
    { value: "none", label: "No Incline Included" },
    { value: "low", label: "Low Effect of Incline" },
    { value: "medium", label: "Medium Effect of Incline" },
    { value: "high", label: "High Effect of Incline" },
];

type MapSettingsProps = {
    algorithm: AlgorithmName;
    onAlgorithmChange: (algorithm: AlgorithmName) => void;
    incline: InclineLevel;
    onInclineChange: (incline: InclineLevel) => void;
    blockArea: boolean;
    onBlockAreaChange: (enabled: boolean) => void;
};

/**
 * Algorithm, incline, and blocked-area controls for the map page.
 *
 * @param {MapSettingsProps} props - Selected options and their change handlers.
 *
 * @returns {JSX.Element} The collapsible settings panel.
 */
export function MapSettings({
    algorithm,
    onAlgorithmChange,
    incline,
    onInclineChange,
    blockArea,
    onBlockAreaChange,
}: MapSettingsProps) {
    return (
        <ExpandBox title="Settings" icon={Cog} className="max-w-xs">
            <br />
            <select
                id="algorithm-select"
                aria-label="Algorithm"
                value={algorithm}
                onChange={(e) =>
                    onAlgorithmChange(e.target.value as AlgorithmName)
                }
                className="w-64 rounded-lg border-2 border-white/20 bg-white/5 px-4 py-2 cursor-pointer
                    hover:border-green-400 focus:outline-none focus:border-green-400"
            >
                {ALGORITHMS.map((algorithmOption) => (
                    <option
                        key={algorithmOption.value}
                        value={algorithmOption.value}
                        className="bg-gray-900"
                    >
                        {algorithmOption.label}
                    </option>
                ))}
            </select>

            <br />

            <select
                id="incline-select"
                aria-label="Incline Effect"
                value={incline}
                onChange={(e) =>
                    onInclineChange(e.target.value as InclineLevel)
                }
                className="w-64 rounded-lg border-2 border-white/20 bg-white/5 px-4 py-2 cursor-pointer
                    hover:border-green-400 focus:outline-none focus:border-green-400"
            >
                {INCLINES.map((inclineOption) => (
                    <option
                        key={inclineOption.value}
                        value={inclineOption.value}
                        className="bg-gray-900"
                    >
                        {inclineOption.label}
                    </option>
                ))}
            </select>

            <br />

            <label className="flex items-center gap-2 cursor-pointer">
                <input
                    type="checkbox"
                    checked={blockArea}
                    onChange={(e) => onBlockAreaChange(e.target.checked)}
                    className="h-5 w-5 cursor-pointer accent-green-400"
                />
                Block out area
            </label>
        </ExpandBox>
    );
}
