/**
 * MapSettings.tsx
 * @author Thomas Noakes
 */

import {
    Ban,
    ChevronDown,
    Cog,
    Mountain,
    Route,
    type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import { ExpandBox } from "../ui/ExpandBox";
import type { AlgorithmName, InclineLevel } from "../graph/GraphTypes";

type Option<T extends string> = {
    value: T;
    label: string;
    description: string;
};

const ALGORITHMS: Option<AlgorithmName>[] = [
    {
        value: "astar",
        label: "A* Algorithm",
        description:
            "Balanced search: uses a heuristic to aim for the destination while still finding the shortest path.",
    },
    {
        value: "dijkstra",
        label: "Dijkstra's Algorithm",
        description:
            "Explores evenly in every direction and guarantees the shortest path, at the cost of more visited nodes.",
    },
    {
        value: "bidirectional_astar",
        label: "Bidirectional A*",
        description:
            "Runs A* from both ends at once and meets in the middle, usually visiting far fewer nodes.",
    },
    {
        value: "weighted_astar",
        label: "Weighted A*",
        description:
            "Leans harder on the heuristic for a faster search, but the result may not be the true shortest path.",
    },
];

const INCLINES: Option<InclineLevel>[] = [
    {
        value: "none",
        label: "No incline",
        description:
            "Optimise distance only; hills are treated like flat ground.",
    },
    {
        value: "low",
        label: "Low",
        description: "A gentle preference for flatter streets.",
    },
    {
        value: "medium",
        label: "Medium",
        description:
            "Naismith's rule: climbing one metre costs roughly eight flat metres.",
    },
    {
        value: "high",
        label: "High",
        description:
            "Strongly avoids steep climbs, even if the route is longer.",
    },
];

type MapSettingsProps = {
    algorithm: AlgorithmName;
    onAlgorithmChange: (algorithm: AlgorithmName) => void;
    incline: InclineLevel;
    onInclineChange: (incline: InclineLevel) => void;
    blockArea: boolean;
    onBlockAreaChange: (enabled: boolean) => void;
};

type FieldProps = {
    htmlFor: string;
    label: string;
    icon: LucideIcon;
    hint: string;
    children: ReactNode;
};

/**
 * Labelled form row with a leading icon and a helper description.
 *
 * @param {FieldProps} props - Control id, label, icon, hint, and control.
 *
 * @returns {JSX.Element} The labelled field group.
 */
function Field({ htmlFor, label, icon: Icon, hint, children }: FieldProps) {
    return (
        <div className="space-y-2">
            <label
                htmlFor={htmlFor}
                className="flex items-center gap-2 text-xs font-semibold tracking-wider text-muted uppercase"
            >
                <Icon className="size-4 text-accent" aria-hidden />
                {label}
            </label>

            {children}

            <p
                id={`${htmlFor}-hint`}
                className="text-xs leading-relaxed text-muted"
            >
                {hint}
            </p>
        </div>
    );
}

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
    const selectedAlgorithm = ALGORITHMS.find(
        (option) => option.value === algorithm,
    );
    const selectedIncline = INCLINES.find((option) => option.value === incline);

    return (
        <ExpandBox
            title="Settings"
            icon={Cog}
            className="w-full"
            subtitle={`${selectedAlgorithm?.label ?? "Algorithm"} · ${selectedIncline?.label ?? "Incline"}`}
        >
            <div className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                    <Field
                        htmlFor="algorithm-select"
                        label="Algorithm"
                        icon={Route}
                        hint={
                            selectedAlgorithm?.description ??
                            "Choose how the route is searched."
                        }
                    >
                        <div className="relative">
                            <select
                                id="algorithm-select"
                                value={algorithm}
                                aria-describedby="algorithm-select-hint"
                                onChange={(e) =>
                                    onAlgorithmChange(
                                        e.target.value as AlgorithmName,
                                    )
                                }
                                className="w-full cursor-pointer appearance-none rounded-lg border border-border bg-surface-muted px-3 py-2.5 pr-9 text-sm text-foreground shadow-sm transition-[background-color,border-color,box-shadow] duration-200 ease-in-out hover:border-accent/60 focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none"
                            >
                                {ALGORITHMS.map((option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                        className="bg-surface text-foreground"
                                    >
                                        {option.label}
                                    </option>
                                ))}
                            </select>

                            <ChevronDown
                                className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted"
                                aria-hidden
                            />
                        </div>
                    </Field>

                    <Field
                        htmlFor="incline-select"
                        label="Incline effect"
                        icon={Mountain}
                        hint={
                            selectedIncline?.description ??
                            "Choose how strongly hills are penalised."
                        }
                    >
                        <div className="relative">
                            <select
                                id="incline-select"
                                value={incline}
                                aria-describedby="incline-select-hint"
                                onChange={(e) =>
                                    onInclineChange(
                                        e.target.value as InclineLevel,
                                    )
                                }
                                className="w-full cursor-pointer appearance-none rounded-lg border border-border bg-surface-muted px-3 py-2.5 pr-9 text-sm text-foreground shadow-sm transition-[background-color,border-color,box-shadow] duration-200 ease-in-out hover:border-accent/60 focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none"
                            >
                                {INCLINES.map((option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                        className="bg-surface text-foreground"
                                    >
                                        {option.label}
                                    </option>
                                ))}
                            </select>

                            <ChevronDown
                                className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted"
                                aria-hidden
                            />
                        </div>
                    </Field>
                </div>

                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-surface-muted/50 p-4 transition-colors hover:bg-surface-muted">
                    <input
                        type="checkbox"
                        checked={blockArea}
                        onChange={(e) => onBlockAreaChange(e.target.checked)}
                        className="peer sr-only"
                    />

                    {/* Visual switch driven by the hidden checkbox */}
                    <span
                        aria-hidden
                        className="relative mt-0.5 h-6 w-11 shrink-0
                            rounded-full bg-border transition-colors
                            after:absolute after:top-0.5 after:left-0.5
                            after:size-5 after:rounded-full after:bg-white
                            after:shadow after:transition-transform
                            after:content-[''] peer-checked:bg-accent
                            peer-checked:after:translate-x-5.5
                            peer-focus-visible:ring-2
                            peer-focus-visible:ring-accent/50
                            peer-focus-visible:ring-offset-2
                            peer-focus-visible:ring-offset-surface"
                    />

                    <span className="min-w-0">
                        <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                            <Ban className="size-4 text-accent" aria-hidden />
                            Block out area
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-muted">
                            Draw polygons on the map to exclude streets from
                            route calculation. Click the first point to close a
                            shape.
                        </span>
                    </span>
                </label>
            </div>
        </ExpandBox>
    );
}
