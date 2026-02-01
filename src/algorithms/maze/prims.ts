import type { GridType, NodeData } from '../../types';

/**
 * Randomized Prim's Algorithm for Maze Generation
 * -----------------------------------------------
 * Generates an "organic" looking maze by treating the grid as a Minimum Spanning Tree (MST) problem.
 *
 * Approach:
 * 1. Start with a grid full of walls.
 * 2. Pick a cell, mark it as part of the maze, and add its neighbors to a "wall list".
 * 3. While the wall list is not empty:
 *    - Pick a random wall from the list.
 *    - If the cell on the opposite side isn't in the maze yet:
 *      - Make the wall a passage and mark the cell as part of the maze.
 *      - Add the neighboring walls of the cell to the wall list.
 *
 * Result: A maze with many short dead ends and a branching structure, different from Recursive Division.
 */
// Returns the nodes that become passages (carved out) in order
export function primsMaze(
  grid: GridType,
  startNode: NodeData,
  finishNode: NodeData
): NodeData[] {
  return runPrims(grid, startNode, finishNode);
}

function runPrims(grid: GridType, startNode: NodeData, finishNode: NodeData): NodeData[] {
  const rows = grid.length;
  const cols = grid[0].length;
  const passages: NodeData[] = [];
  const visited: boolean[][] = Array(rows).fill(false).map(() => Array(cols).fill(false));
  const walls: { r: number; c: number; parentR: number; parentC: number }[] = [];

  // Start coordinates (must be odd to fit the lattice)
  // Ensure startRow/Col are valid odd indices within bounds
  // We'll just pick (1,1) as a seed if startNode is even,
  // but logically we should respect startNode if possible.
  // Ideally startNode is part of the maze.
  let startRow = startNode.row;
  let startCol = startNode.col;

  // Snap to odd if even
  if (startRow % 2 === 0) startRow = Math.max(1, Math.min(rows - 2, startRow + 1));
  if (startCol % 2 === 0) startCol = Math.max(1, Math.min(cols - 2, startCol + 1));

  // Mark start cell as visited
  visited[startRow][startCol] = true;
  passages.push(grid[startRow][startCol]);

  // Add neighbors to wall list
  addWalls(startRow, startCol, rows, cols, walls);

  while (walls.length > 0) {
    // Pick random wall
    const randIdx = Math.floor(Math.random() * walls.length);
    const { r, c, parentR, parentC } = walls[randIdx];
    walls.splice(randIdx, 1);

    if (!visited[r][c]) {
        // This is an unvisited cell.
        visited[r][c] = true;

        // 1. Carve the cell itself
        passages.push(grid[r][c]);

        // 2. Carve the wall between this cell and its parent
        const wallR = (r + parentR) / 2;
        const wallC = (c + parentC) / 2;
        passages.push(grid[wallR][wallC]);

        // 3. Add neighbors
        addWalls(r, c, rows, cols, walls);
    }
  }

  // Ensure Start and End nodes are cleared
  passages.push(startNode);
  passages.push(finishNode);

  // Also clear neighbors of start/end to ensure connectivity to the lattice
  const startNeighbors = getNeighbors(startNode.row, startNode.col, grid);
  for (const n of startNeighbors) passages.push(n);

  const endNeighbors = getNeighbors(finishNode.row, finishNode.col, grid);
  for (const n of endNeighbors) passages.push(n);

  return passages;
}

function addWalls(
    r: number,
    c: number,
    rows: number,
    cols: number,
    walls: { r: number; c: number; parentR: number; parentC: number }[]
) {
    // Up
    if (r - 2 > 0) walls.push({ r: r - 2, c: c, parentR: r, parentC: c });
    // Down
    if (r + 2 < rows - 1) walls.push({ r: r + 2, c: c, parentR: r, parentC: c });
    // Left
    if (c - 2 > 0) walls.push({ r: r, c: c - 2, parentR: r, parentC: c });
    // Right
    if (c + 2 < cols - 1) walls.push({ r: r, c: c + 2, parentR: r, parentC: c });
}

function getNeighbors(row: number, col: number, grid: GridType): NodeData[] {
    const neighbors: NodeData[] = [];
    if (row > 0) neighbors.push(grid[row - 1][col]);
    if (row < grid.length - 1) neighbors.push(grid[row + 1][col]);
    if (col > 0) neighbors.push(grid[row][col - 1]);
    if (col < grid[0].length - 1) neighbors.push(grid[row][col + 1]);
    return neighbors;
}
