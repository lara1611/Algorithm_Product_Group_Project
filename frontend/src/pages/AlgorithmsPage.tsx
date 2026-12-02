/**
 * HomePage.tsx
 * @author Lucas Cunningham
 */

/**
 * HomePage
 *
 * Introduces the application and explains the algorithms.
 *
 * @returns {JSX.Element} The home page's welcome section.
 */

import { Button } from "../components/ui/Button";
import { ChevronDown } from "lucide-react";
import { useState, type ReactNode } from "react";

type TableProps = {
    headers: string[];
    rows: React.ReactNode[][];
};

const Table = ({ headers, rows }: TableProps) => (
    <table>
        <thead>
            <tr>
                {headers.map((h) => (
                    <th key={h}>{h}</th>
                ))}
            </tr>
        </thead>
        <tbody>
            {rows.map((row, i) => (
                <tr key={i}>
                    {row.map((cell, j) => (
                        <td key={j}>{cell}</td>
                    ))}
                </tr>
            ))}
        </tbody>
    </table>
);

function ExpandBox({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) {
    const [open, setOpen] = useState(false);

    return (
        <div className="rounded-xl border border-white/20 bg-white/5">
            <Button
                variant="ghost"
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                className="h-auto! w-full justify-between px-6 py-5 text-left text-2xl! font-bold!"
            >
                <ChevronDown
                    className={`size-6! transition-transform duration-300 ${open ? "rotate-180" : ""}`}
                />
                {title}
            </Button>

            {open && <div className="px-6 pb-5">{children}</div>}
        </div>
    );
}

export function AlgorithmsPage() {
    //const [open, setOpen] = useState(false);
    return (
        <div className="space-y-8">
            {/* Welcome section */}
            <section>
                <p className="text-sm font-medium text-accent">
                    A* Algorithm Explorer
                </p>

                <h2 className="mt-2 text-4xl font-bold tracking-tight text-foreground">
                    Understand How The A* Algorithm Family Works
                </h2>
            </section>

            <ExpandBox title="Dijkstra's Algorithm">
                <br></br>
                <p>
                    Dijkstra's Algorithm is a pathfinding algorithm that finds
                    the shortest path from a single source to every node in a
                    weighted graph. It can work on both directed and undirected
                    graphs. Dijkstra's Algorithm is greedy; it always expands
                    the closest unexplored node. This behaviour means that a
                    node will only be explored through the shortest path from
                    the source to that node.
                </p>
            </ExpandBox>

            <ExpandBox title="A* Algorithm">
                <br></br>
                <p>
                    A* combines Dijkstra's algorithm with a heuristic, and
                    expands nodes in order of lowest f(n) = g(n) + h(n).
                    Dijkstra's algorithm always expands the node with the lowest
                    cost so far, g(n). The heuristic estimates how far each node
                    is from the goal, h(n). Combining the two steers the search
                    towards the goal while still guaranteeing the shortest path.
                </p>

                <Table
                    headers={["Measure", "Complexity"]}
                    rows={[
                        ["Time", <i>O((V + E) log V)</i>],
                        ["Space", <i>O(V)</i>],
                    ]}
                />

                <p>
                    V is the number of nodes (road intersections), E is the
                    number of edges (road segments).
                </p>
            </ExpandBox>

            <ExpandBox title="Bidirectional A* Algorithm">
                <br></br>
                <p>
                    A bidirectional search runs two instances of the A*
                    algorithm simultaneously. One algorithm searches from the
                    start node, and one from the end node, aiming to meet in the
                    middle. This greatly reduces the number of nodes needing to
                    be explored.
                </p>
            </ExpandBox>

            <ExpandBox title="Weighted A*">
                <br></br>
                <p>Test</p>
            </ExpandBox>
        </div>
    );
}
