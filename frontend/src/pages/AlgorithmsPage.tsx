/**
 * AlgorithmsPage.tsx
 * @author Lucas Cunningham
 */

/**
 * AlgorithmsPage
 *
 * Introduces the application and explains the algorithms.
 *
 * @returns {JSX.Element} The algorithms page.
 */

import type { ReactNode } from "react";

import { ExpandBox } from "../components/ui/ExpandBox";

type TableProps = {
    headers: string[];
    rows: ReactNode[][];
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

export function AlgorithmsPage() {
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
                <p>Weighted A* is a variant of A* that prioritises computational efficiency over path optimality by including a weight parameter that changes the heuristic estimate in the node evaluation. 
                    This weight allows for control over the balance of number of node expansions and the suboptimality of the found path. 
                    Classic A* guarantees the finding of the shortest path, whereas weighted A* provides increased speed and scalability at the cost of some optimality. </p>
            </ExpandBox>
        </div>
    );
}
