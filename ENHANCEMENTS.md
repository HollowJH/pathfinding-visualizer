# Enhancements & Future Roadmap

This document outlines potential improvements and features that could be added to the A* Pathfinding Visualizer given more development time. These ideas serve to demonstrate a broader understanding of the domain and product lifecycle.

## 1. Advanced Pathfinding Features

*   **Diagonal Movement:**
    *   *Feature:* Allow movement in 8 directions.
    *   *Goal:* Requires updating the Heuristic function (from Manhattan to Euclidean or Octile Distance).

## 2. Algorithm Comparison

*   **Multiple Algorithms:**
    *   Implement Dijkstra's Algorithm (A* with h=0).
    *   Implement Greedy Best-First Search (A* with g=0).
    *   Implement Breadth-First Search (BFS) and Depth-First Search (DFS).
    *   *Goal:* Visually compare the efficiency and behavior of different graph search strategies.

## 3. Procedural Generation (Mazes)

*   **Maze Algorithms:**
    *   Implement **Recursive Division** or **Prim's Algorithm** to automatically generate complex mazes.
    *   *Goal:* Provides a quick way to test edge cases and complex scenarios.

## 4. UX & Performance Polish

*   **Responsive Design:**
    *   Implemented dynamic grid sizing that calculates rows and columns based on window dimensions on load.
    *   Added CSS media queries to adjust the control panel layout for mobile devices.
    *   Enabled horizontal scrolling for small screens to prevent layout breakage.
*   **Performance Metrics:**
    *   Display stats: "Nodes Visited," "Path Length," and "Time Taken (ms)."

## 5. Architectural Improvements

*   **Web Workers:**
    *   Move the pathfinding logic to a Web Worker to prevent the UI thread from freezing on extremely large grids.
## 6. Implemented Enhancements

*   **Instant Re-pathing:**
    *   Implemented a system where dragging the start/end nodes after a path is found instantly updates the path without re-animating.
    *   Added a `drawInstantPath` function to handle immediate DOM updates for high performance.
    *   Updated the Web Worker to handle "instant" requests differently from animated ones.
*   **Random Walls:**
    *   Added a "Random Walls" button that generates a random distribution of walls (noise) to quickly test the algorithm.
*   **Bi-Directional Search:**
    *   Implemented a Bi-directional Search algorithm that expands from both the start and end nodes simultaneously.
    *   Added visual differentiation for the two frontiers (cyan for start, magenta for end).
*   **Recursive Division Maze Generation:**
    *   Implemented a recursive division algorithm to procedurally generate complex mazes.
    *   Added animation to visualize the wall-building process.
    *   **Optimization:** Implemented batched rendering (20 walls/frame) to significantly speed up generation on large grids.
*   **Prim's Algorithm Maze Generation:**
    *   Implemented Randomized Prim's Algorithm for organic, solvable maze generation.
    *   Added "subtractive" carving animation to distinguish it from wall-building algorithms.
*   **Web Workers:**
    *   Offloaded pathfinding calculations to a Web Worker to prevent UI freezing on large grids.
*   **Performance Metrics:**
    *   Added real-time display of execution time, nodes visited, and path length.
*   **Weighted Terrain:**
    *   Implemented support for variable movement costs (Weight 1, 5, 10).
    *   Added visual indicators (Forest/Water icons) and legend entries.
    *   Updated A* heuristics to account for terrain cost ($g$ cost).
*   **Improved Drawing Interaction:**
    *   Implemented "Paint" mode for walls/weights to prevent flickering when dragging over the same node.
    *   Added **Line Interpolation (Bresenham's Algorithm)** to ensure continuous lines even when moving the mouse quickly.
