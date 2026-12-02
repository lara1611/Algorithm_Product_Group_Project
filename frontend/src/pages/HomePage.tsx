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

import mapimg from "./images/mapimg.png";
import algoimg from "./images/algo.png";

import { Button } from "../components/ui/Button";
import { useNavigate } from "react-router-dom";

export function HomePage() {
    const navigate = useNavigate();
    return (
        <div className="space-y-8">
            {/* Welcome section */}
            <section>
                <p className="text-sm font-medium text-accent">
                    A* Algorithm Explorer
                </p>

                <h2 className="mt-2 text-4xl font-bold tracking-tight text-foreground">
                    Welcome to the A* Algorithm Route Planner
                </h2>
            </section>

            <section>
                <p>
                    Use multiple pathfinding algorithms to calculate optimal
                    walking routes around Exeter!
                </p>
            </section>

            <br></br>

            <div className="flex gap-4 justify-center">
                <Button
                    variant="ghost"
                    onClick={() => navigate("map")}
                    className="h-auto! w-56 p-0! overflow-hidden rounded-xl border-2 border-white/20 bg-white/5
           hover:scale-105 transition-all duration-300 cursor-pointer"
                >
                    <div className="flex w-full flex-col">
                        <img
                            src={mapimg}
                            alt="A* search"
                            className="aspect-square w-full object-cover"
                        />
                        <div className="border-t border-white/20 px-4 py-3 text-left text-lg font-semibold truncate">
                            Map
                        </div>
                    </div>
                </Button>

                <Button
                    variant="ghost"
                    onClick={() => navigate("algorithms")}
                    className="h-auto! w-56 p-0! overflow-hidden rounded-xl border-2 border-white/20 bg-white/5
           hover:scale-105 transition-all duration-300 cursor-pointer"
                >
                    <div className="flex w-full flex-col">
                        <img
                            src={algoimg}
                            alt="A* search"
                            className="aspect-square w-full object-cover"
                        />
                        <div className="border-t border-white/20 px-4 py-3 text-left text-lg font-semibold truncate">
                            Algorithms
                        </div>
                    </div>
                </Button>
            </div>
        </div>
    );
}
