# A* Pathfinding Visualizer

A React-based interactive visualizer for the A* (A-Star) pathfinding algorithm. This project was built to demonstrate proficiency in graph algorithms, data structures (Priority Queue/Min-Heap), and modern web development practices (React + TypeScript).

## 🚀 Live Demo

[Link to Live Demo if deployed] (Instructions for deployment below)

## 🎯 Features

*   **Interactive Grid:** Click and drag to draw walls.
*   **Movable Start/End:** Drag the Green (Start) and Red (Target) nodes to any position.
*   **Real-time Visualization:** Watch the A* algorithm explore nodes (Cyan) and find the shortest path (Yellow) to the target.
*   **Min-Heap Optimization:** Uses a custom Binary Heap implementation for $O(1)$ minimum element retrieval, ensuring the algorithm remains performant even on larger grids.
*   **Responsive Controls:**
    *   **Visualize A*:** Starts the animation.
    *   **Random Walls:** Generates a random maze pattern.
    *   **Clear Path:** Removes the search history but keeps the walls.
    *   **Clear Board:** Resets the entire grid.

## 🛠 Tech Stack

*   **Frontend:** React (Hooks, Functional Components)
*   **Language:** TypeScript (Strict typing for robustness)
*   **Styling:** CSS3 (Animations, Flexbox)
*   **Build Tool:** Vite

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
2.  **A* Algorithm:**
    *   **Open Set:** A Min-Heap stores nodes to be evaluated, prioritized by lowest `fCost`.
    *   **Heuristic:** Manhattan Distance is used to estimate the distance to the target.
    *   **Exploration:** The algorithm explores neighbors, updates their costs, and tracks the `previousNode` to reconstruct the path.
3.  **Visualization:** React state manages the grid structure, while direct DOM manipulation is used during the animation loop for optimal performance (avoiding thousands of React re-renders).

## 📂 Project Structure

*   `src/algorithms/`: Contains the `astar` logic and `MinHeap` data structure.
*   `src/components/`: React components (`Grid`, `Node`, `Legend`).
*   `src/utils/`: Helper functions for grid manipulation.
*   `src/types/`: TypeScript definitions.

## 🎓 Academic Context

This project is part of a portfolio for admission into the **Advanced Game Development** program at **Bow Valley College**. It demonstrates:
*   Understanding of **Graph Theory** and **Pathfinding**.
*   Implementation of **Computer Science Fundamentals** (Priority Queues).
*   Ability to build **Tools** for debugging and visualization, a key skill for Game Programmers.

## 📄 License

MIT
