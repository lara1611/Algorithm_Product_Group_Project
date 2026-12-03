/**
 * useSearchAnimation.ts
 * @author Thomas Noakes
 */

import { useCallback, useEffect, useRef, useState } from "react";

// Explored nodes revealed per second, and the duration of the final route sweep.
const STEPS_PER_SECOND = 150;
const ROUTE_SWEEP_SECONDS = 0.6;

type SearchAnimation = {
    progress: number;
    routeProgress: number;
    isPlaying: boolean;
    play: () => void;
    reset: () => void;
};

/**
 * Drives the exploration and final-route animations with requestAnimationFrame.
 *
 * @param {number} totalSteps - Number of visited-node events to animate.
 * @param {boolean} routeFound - Whether the final route should be swept.
 *
 * @returns {SearchAnimation} Animation progress and controls.
 */
export function useSearchAnimation(
    totalSteps: number,
    routeFound: boolean,
): SearchAnimation {
    const [progress, setProgress] = useState(0);
    const [routeProgress, setRouteProgress] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const lastFrameTimeRef = useRef<number | null>(null);

    const play = useCallback(() => {
        setProgress(0);
        setRouteProgress(0);
        setIsPlaying(true);
    }, []);

    const reset = useCallback(() => {
        setProgress(0);
        setRouteProgress(0);
        setIsPlaying(false);
    }, []);

    // Advances the explored edge animation at ~60fps while playing.
    useEffect(() => {
        if (!isPlaying) {
            lastFrameTimeRef.current = null;
            return;
        }

        let frameId = 0;

        const tick = (now: number) => {
            if (lastFrameTimeRef.current === null) {
                lastFrameTimeRef.current = now;
            }
            const dtSeconds = (now - lastFrameTimeRef.current) / 1000;
            lastFrameTimeRef.current = now;

            setProgress((prev) => {
                if (prev < totalSteps) {
                    return Math.min(
                        prev + dtSeconds * STEPS_PER_SECOND,
                        totalSteps,
                    );
                }
                return prev;
            });

            frameId = window.requestAnimationFrame(tick);
        };

        frameId = window.requestAnimationFrame(tick);
        return () => window.cancelAnimationFrame(frameId);
    }, [isPlaying, totalSteps]);

    // Sweeps the final yellow route smoothly once exploration finishes.
    useEffect(() => {
        if (!isPlaying || progress < totalSteps) {
            return;
        }
        if (!routeFound) {
            const stopId = window.requestAnimationFrame(() => {
                setIsPlaying(false);
            });
            return () => window.cancelAnimationFrame(stopId);
        }

        let frameId = 0;
        let prevTime: number | null = null;

        const sweepRoute = (now: number) => {
            if (prevTime === null) {
                prevTime = now;
            }
            const dt = (now - prevTime) / 1000;
            prevTime = now;

            setRouteProgress((prev) => {
                const next = Math.min(prev + dt / ROUTE_SWEEP_SECONDS, 1);
                if (next >= 1) {
                    setIsPlaying(false);
                }
                return next;
            });

            frameId = window.requestAnimationFrame(sweepRoute);
        };

        frameId = window.requestAnimationFrame(sweepRoute);
        return () => window.cancelAnimationFrame(frameId);
    }, [isPlaying, progress, totalSteps, routeFound]);

    return { progress, routeProgress, isPlaying, play, reset };
}
