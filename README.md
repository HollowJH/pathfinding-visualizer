# A* Pathfinding Visualizer

A React-based interactive visualizer for graph algorithms, designed with a Cyberpunk/Sci-Fi aesthetic. This project demonstrates proficiency in advanced algorithms, data structures (Priority Queue/Min-Heap), Web Workers, and performance optimization in React.

## 🚀 Live Demo

[Link to Live Demo if deployed] (Instructions for deployment below)

## 🎯 Features

*   **Interactive Grid:** Click and drag to draw walls or move nodes.
*   **Multiple Algorithms:**
    *   **A* Search:** The gold standard for pathfinding (weighted).
    *   **Bi-directional Search:** Explores from start and end simultaneously to meet in the middle.
*   **Weighted Terrain:**
    *   Draw **Forest** (Cost 5) or **Water** (Cost 10) nodes.
    *   Demonstrates how A* balances distance vs. effort ($g$ cost).
*   **Procedural Maze Generation:**
    *   **Recursive Division:** Generates structured, room-like mazes.
    *   **Prim's Algorithm:** Generates organic, spreading mazes.
    *   **Random Walls:** Quickly generates noise for stress testing.
*   **High Performance:**
    *   **Web Workers:** Pathfinding calculations run on a background thread to keep the UI responsive.
    *   **Instant Re-pathing:** Drag start/end nodes to see the path update instantly in real-time.
    *   **Batched Rendering:** Optimized animations for large grids.
*   **Real-time Metrics:** Tracks "Time Taken", "Nodes Visited", and "Path Length".
*   **Responsive Design:** Fully usable on mobile and desktop.

## 🛠 Tech Stack

*   **Frontend:** React 18, TypeScript, Vite
*   **Styling:** CSS3 Variables (Cyberpunk Theme), Glassmorphism, CSS Grid/Flexbox
*   **Architecture:** Web Workers, Custom Min-Heap

## 🏃‍♂️ Getting Started

### Prerequisites

*   Node.js (v14+)
*   npm

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/yourusername/astar-visualizer.git
    cd astar-visualizer
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Run the development server:
    ```bash
    npm run dev
    ```

4.  Open `http://localhost:5173` in your browser.

## 🧠 How It Works

1.  **Grid Representation:** The world is a 2D array of `Node` objects. Each node stores its state (Start, End, Wall) and A* costs (`gCost`, `hCost`, `fCost`).
2.  **Web Worker:** Heavy pathfinding logic is offloaded to `pathfindingWorker.ts` to prevent the main thread from blocking during complex calculations.
3.  **Visualization:** React manages the state, but animations use **direct DOM manipulation** to bypass React's render cycle for maximum frame rate (60fps+).

## 📂 Project Structure

*   `src/algorithms/`: Core logic (A*, Bi-directional, Maze Gen).
*   `src/workers/`: Web Worker for background processing.
*   `src/components/`: React UI components.
*   `src/types/`: TypeScript definitions.

## 🎓 Academic Context

This project is part of a portfolio for admission into the **Advanced Game Development** program at **Bow Valley College**. It demonstrates:
*   **Graph Theory:** Implementation of A*, Bi-directional search, and MST algorithms (Prim's).
*   **Optimization:** Use of Web Workers and batched DOM updates.
*   **UX/UI Design:** Creating a polished, accessible, and thematic user interface.

## 📄 License

MIT
