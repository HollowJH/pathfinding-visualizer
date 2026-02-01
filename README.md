# Pathfinding & Maze Visualizer

A high-performance, interactive visualizer for graph algorithms built with React and TypeScript. This project was developed as a technical portfolio piece to demonstrate proficiency in advanced algorithms, data structures, and frontend performance optimization.

## 🚀 Live Demo

[Link to Live Demo]

## 🎯 Features

### Algorithms
*   **A* Search:** The industry standard for pathfinding (Weighted).
*   **Dijkstra's Algorithm:** Guarantees the shortest path (Unweighted/Weighted).
*   **Bi-directional Search:** Explores from start and end simultaneously to meet in the middle.

### Terrain & Mazes
*   **Weighted Terrain:**
    *   **Forest (Cost 5)** & **Water (Cost 10)**: Demonstrates how algorithms trade off distance vs. movement cost.
*   **Procedural Generation:**
    *   **Recursive Division:** Generates structured, room-like mazes.
    *   **Prim's Algorithm:** Generates organic, spreading mazes.
    *   **Random Walls:** Noise generation for stress testing.

## 🛠 Technical Implementation & Challenges

This project goes beyond a standard React app by implementing several advanced optimization techniques to ensure 60fps performance even on large grids.

### 1. Concurrency with Web Workers
**Challenge:** Pathfinding algorithms (especially on 50x50 grids) are computationally expensive and would freeze the main UI thread, causing jank.
**Solution:** The core pathfinding logic runs in a separate **Web Worker**. This keeps the React UI responsive (buttons clickable, hover effects active) while the heavy calculation happens in the background.

### 2. Hybrid Rendering Engine
**Challenge:** React's virtual DOM reconciliation is too slow for animating thousands of nodes in sequence (visiting 1000 nodes = 1000 re-renders).
**Solution:**
*   **React** handles the grid structure and application state.
*   **Direct DOM Manipulation** is used for the animation loop. The algorithm returns an ordered list of visited nodes, and a `requestAnimationFrame` equivalent loop updates class lists directly on DOM elements.
*   **Result:** Visualizations run smoothly at maximum browser frame rates.

### 3. Data Structures (Min-Heap)
**Challenge:** A naïve implementation of A* using a standard array to sort open nodes results in $O(n \log n)$ or $O(n)$ performance per step.
**Solution:** Implemented a custom **Min-Heap (Priority Queue)** class from scratch. This allows for $O(1)$ retrieval of the lowest-cost node and $O(\log n)$ insertion, drastically speeding up the search process.

### 4. Interaction Polish (Bresenham's Algorithm)
**Challenge:** Moving the mouse quickly while drawing walls caused "gaps" in the wall structure because `mousemove` events don't fire every pixel.
**Solution:** Implemented **Bresenham's Line Algorithm** to interpolate and fill in the missing cells between the previous and current mouse position, ensuring smooth, continuous drawing.

## 📂 Project Structure

*   `src/algorithms/`: Core logic (A*, Dijkstra, MinHeap, Maze Gen).
*   `src/workers/`: Web Worker for background processing.
*   `src/components/`: React UI components.
*   `src/utils/`: Helper functions for grid math and line interpolation.

## 🏃‍♂️ Getting Started

1.  **Clone & Install:**
    ```bash
    git clone https://github.com/yourusername/pathfinding-visualizer.git
    cd pathfinding-visualizer
    npm install
    ```

2.  **Run Development Server:**
    ```bash
    npm run dev
    ```

## 📄 License
MIT
