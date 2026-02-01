
# Product Requirements Document (PRD): A* Pathfinding Visualizer

## 1. Project Overview
**Project Name:** A* Pathfinding Visualizer
**Type:** Interactive Algorithm Visualization / Educational Tool
**Purpose:** Portfolio submission for Bow Valley College's Advanced Game Development program.
**Goal:** Demonstrate competency in algorithms (Graph Theory), data structures (Priority Queues), and front-end engineering (State Management, UI/UX).

## 2. Technical Stack
*   **Core:** React (Functional Components, Hooks)
*   **Language:** TypeScript (Demonstrates type safety and scalability, highly valued in game dev C# environments)
*   **Build Tool:** Vite (Fast, modern)
*   **Styling:** CSS Modules or Tailwind CSS (Clean UI)
*   **Deployment:** Vercel / Netlify / GitHub Pages

## 3. Core Features (MVP)

### 3.1 The Grid System
*   **Dynamic Grid:** A 2D grid representation (default ~20x20 or responsive).
*   **Node States:**
    *   `Empty` (Walkable, Default)
    *   `Wall` (Impassable)
    *   `Start Node` (Green - Movable)
    *   `Target Node` (Red - Movable)
    *   `Visited` (Animated visualization of search process)
    *   `Path` (Final shortest path highlighted)

### 3.2 User Interaction
*   **Mouse Input:**
    *   Click & Drag to draw Walls.
    *   Click & Drag to move Start/Target nodes.
    *   Click to remove walls (Eraser mode or toggle).
*   **Controls:**
    *   **Visualize!**: Starts the algorithm.
    *   **Clear Board**: Resets all walls and paths.
    *   **Clear Path**: Resets only the path/search history (keeps walls).

### 3.3 The Algorithm (A*)
*   **Logic:** Standard A* implementation.
*   **Heuristic:** Manhattan Distance ($|x_1 - x_2| + |y_1 - y_2|$) for 4-directional movement.
*   **Data Structure:** Implementation of a Min-Heap (Priority Queue) for efficient Open Set retrieval ($O(1)$ access, $O(\log n)$ insertion/removal). *Crucial for demonstrating computer science fundamentals.*

### 3.4 Visualization Engine
*   **Execution:** Step-by-step rendering loop (using `setTimeout` or `requestAnimationFrame`).
*   **Animation:**
    *   Nodes in *Open Set* turn one color (e.g., Cyan).
    *   Nodes in *Closed Set* turn another color (e.g., Yellow/Light Blue).
    *   *Shortest Path* animates from Start to Target after target is found.
*   **Speed Control:** Slider to adjust the visualization speed (Fast/Medium/Slow).

## 4. Enhancements & Stretch Goals (Portfolio Polish)

These features distinguish a "student project" from a "developer portfolio".

### 4.1 Advanced Mechanics
*   **Weighted Nodes:** Add "Mud" or "Water" tiles that cost more to traverse (e.g., Cost = 5). Shows understanding of $gCost$ vs just simple distance.
*   **Diagonal Movement:** Allow 8-directional movement (requires Euclidean or Octile heuristic).
*   **Real-time Update:** If the path is already found, dragging the Start/End node instantly updates the path without re-animating (highly responsive feel).

### 4.2 Algorithm Comparison
*   **Dijkstra's Algorithm:** A* with heuristic = 0. Shows guaranteed shortest path without directional bias.
*   **Greedy Best-First Search:** A* with $gCost$ = 0. Shows speed but non-optimal paths.
*   **Breadth-First Search (BFS):** Unweighted, guarantees shortest path.
*   **Depth-First Search (DFS):** Unweighted, does not guarantee shortest path (good for bad examples).

### 4.3 Procedural Generation (Maze Algorithms)
*   **Recursive Division:** Generates a maze with a clear solution.
*   **Random Terrain:** Randomly places walls/weights to test the algorithm.

### 4.4 Analytics/Stats Panel
*   Display metrics after run:
    *   Total Nodes Visited.
    *   Path Length (Cost).
    *   Time Elapsed (ms).

## 5. Development Phases

### Phase 1: Setup & Grid (Hours 1-2)
*   Initialize React + TS project.
*   Render the grid.
*   Implement mouse handlers (drawing walls).

### Phase 2: Algorithm Implementation (Hours 3-5)
*   Implement A* logic (pure TypeScript class/function).
*   Implement Min-Heap data structure.
*   Connect logic to grid state.

### Phase 3: Visualization & Animation (Hours 6-8)
*   Create the animation loop.
*   Handle state updates for "Visited" and "Path" nodes.
*   Add Speed controls.

### Phase 4: Polish & Deploy (Hours 9-10)
*   CSS styling for professional look.
*   Add Legend.
*   Deploy to public URL.

## 6. Technical Considerations for Admissions Review
*   **Code Quality:** Clean, modular components. Custom hooks for logic (`usePathfinding`).
*   **Performance:** React rendering can be slow with thousands of DOM nodes. Use `React.memo` or careful state management to minimize re-renders, or consider a Canvas overlay for the grid if size exceeds 50x50.
*   **Accessibility:** Keyboard controls for start/end points (optional but impressive).
