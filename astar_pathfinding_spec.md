# Portfolio Project Spec: A* Pathfinding Visualizer

## Overview
**Type:** Tool / Algorithm Visualization
**Focus:** Data Structures, Graph Algorithms, Debug Tooling
**Estimated Time:** 8-10 Hours

This project proves you understand fundamental game AI algorithms. By visualizing the process, you demonstrate an ability to build tools, which is highly valued in technical game dev roles.

## Core Concepts

### The Grid
- Represent the world as a 2D array of `Nodes`.
- Each `Node` tracks:
    - `isWalkable` (bool)
    - `worldPosition` (Vector2)
    - `gCost` (Distance from start node)
    - `hCost` (Heuristic: estimated distance to end node)
    - `fCost` (gCost + hCost)
    - `parent` (Node reference, used to retrace the path)

### The Algorithm (A*)
1. **Open Set:** List of nodes to be evaluated (starts with just the Start Node).
2. **Closed Set:** List of nodes already evaluated.
3. **Loop:**
    - Pick node in Open Set with lowest `fCost`.
    - If node == Target, path found!
    - Move node to Closed Set.
    - Check all neighbors (Up, Down, Left, Right):
        - If neighbor is not walkable or in Closed Set, skip.
        - If new path to neighbor is shorter OR neighbor is not in Open Set:
            - Set fCost of neighbor.
            - Set parent of neighbor to current node.
            - Add to Open Set if not there.

## Implementation Plan

### Phase 1: Grid Generation & Interaction
- Generate a visual grid (e.g., 20x20).
- Implement mouse interaction:
    - Left Click: Place/Remove "Wall" (toggle `isWalkable`).
    - Shift + Click: Set "Start" position.
    - Ctrl + Click: Set "End" position.

### Phase 2: The Pathfinder
- Implement the A* logic purely in code first.
- **Heuristic Function:** Use **Manhattan Distance** (`Math.abs(nodeA.x - nodeB.x) + Math.abs(nodeA.y - nodeB.y)`) for 4-directional movement.
- When the target is found, retrace steps: `current = target; while(current.parent != null) { path.add(current); current = current.parent; }`

### Phase 3: Visualization (The "Portfolio" Feature)
Do not just show the result. Show the *process*.
- Use a coroutine or `setTimeout` loop to execute one step of the algorithm per frame.
- **Color Coding:**
    - **Green:** Start Node
    - **Red:** End Node
    - **Black:** Wall
    - **Cyan:** Open Set (Nodes being considered)
    - **Yellow:** Closed Set (Nodes visited)
    - **White:** Final Path (draw this line at the end)

## Stretch Goals (The "Advanced" Polish)
1. **Weighted Nodes (Terrain Cost):**
   - Add "Mud" (brown tiles). Walking through mud costs 5 movement points instead of 1.
   - Shows you understand `gCost` is not just distance, but "effort".
2. **Smooth Pathing:**
   - Instead of movement strictly center-to-center of tiles, use "String Pulling" or simple smoothing to make the path look natural.
3. **Dijkstra Toggle:**
   - Add a button to switch between A* (targeted) and Dijkstra (breadth-first flood fill, hCost = 0).
   - Visually comparing the efficiency of A* vs Dijkstra is a classic demo.

## Technical Skills Demonstrated
- Graph Theory (Nodes, Edges)
- Priority Queues (managing the Open Set efficiently)
- Heuristics (Manhattan vs Euclidean)
- Recursive/Iterative Logic
- Debug Visualization
