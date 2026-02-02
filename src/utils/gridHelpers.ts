import type { NodeData, GridType } from '../types';

export const DEFAULT_START_NODE_ROW = 10;
export const DEFAULT_START_NODE_COL = 15;
export const DEFAULT_FINISH_NODE_ROW = 10;
export const DEFAULT_FINISH_NODE_COL = 35;
export const DEFAULT_GRID_ROWS = 20;
export const DEFAULT_GRID_COLS = 50;

// Re-export for compatibility with existing imports, though we should migrate them
export const START_NODE_ROW = DEFAULT_START_NODE_ROW;
export const START_NODE_COL = DEFAULT_START_NODE_COL;
export const FINISH_NODE_ROW = DEFAULT_FINISH_NODE_ROW;
export const FINISH_NODE_COL = DEFAULT_FINISH_NODE_COL;
export const GRID_ROWS = DEFAULT_GRID_ROWS;
export const GRID_COLS = DEFAULT_GRID_COLS;

export const createNode = (
  col: number,
  row: number,
  startNode: { row: number, col: number } = { row: START_NODE_ROW, col: START_NODE_COL },
  finishNode: { row: number, col: number } = { row: FINISH_NODE_ROW, col: FINISH_NODE_COL }
): NodeData => {
  return {
    col,
    row,
    isStart: row === startNode.row && col === startNode.col,
    isEnd: row === finishNode.row && col === finishNode.col,
    isWall: false,
    isVisited: false,
    isPath: false,
    weight: 1,
    distance: Infinity,
    heuristic: Infinity,
    totalCost: Infinity,
    heapIndex: -1,
    previousNode: null,
  };
};

export const getInitialGrid = (
  rows: number = GRID_ROWS,
  cols: number = GRID_COLS,
  startNode: { row: number, col: number } = { row: START_NODE_ROW, col: START_NODE_COL },
  finishNode: { row: number, col: number } = { row: FINISH_NODE_ROW, col: FINISH_NODE_COL }
): GridType => {
  const grid: GridType = [];
  for (let row = 0; row < rows; row++) {
    const currentRow: NodeData[] = [];
    for (let col = 0; col < cols; col++) {
      currentRow.push(createNode(col, row, startNode, finishNode));
    }
    grid.push(currentRow);
  }
  return grid;
};

export const getNewGridWithWallToggled = (
  grid: GridType,
  row: number,
  col: number
): GridType => {
  const newGrid = [...grid];
  const newRow = [...newGrid[row]];
  const node = newRow[col];
  const newNode = {
    ...node,
    isWall: !node.isWall,
    weight: 1, // Reset weight if wall is toggled
  };
  newRow[col] = newNode;
  newGrid[row] = newRow;
  return newGrid;
};

export const getNewGridWithWallSet = (
  grid: GridType,
  row: number,
  col: number,
  isWall: boolean
): GridType => {
  const newGrid = [...grid];
  const newRow = [...newGrid[row]];
  const node = newRow[col];

  // Optimization: If it's already in the desired state, return original grid
  if (node.isWall === isWall && node.weight === 1) return grid;

  const newNode = {
    ...node,
    isWall: isWall,
    weight: 1, // Walls always have weight 1 (technically infinity/unwalkable, but for data consistency)
  };
  newRow[col] = newNode;
  newGrid[row] = newRow;
  return newGrid;
};

export const getNewGridWithWeightToggled = (
  grid: GridType,
  row: number,
  col: number,
  weight: number
): GridType => {
  const newGrid = [...grid];
  const newRow = [...newGrid[row]];
  const node = newRow[col];

  // If clicking with same weight, toggle it off (reset to 1). Otherwise set new weight.
  // Also clear wall if setting weight.
  const newWeight = node.weight === weight ? 1 : weight;

  const newNode = {
    ...node,
    isWall: false,
    weight: newWeight,
  };
  newRow[col] = newNode;
  newGrid[row] = newRow;
  return newGrid;
};

export const getNewGridWithWeightSet = (
  grid: GridType,
  row: number,
  col: number,
  weight: number
): GridType => {
  const newGrid = [...grid];
  const newRow = [...newGrid[row]];
  const node = newRow[col];

  // Optimization
  if (node.weight === weight && !node.isWall) return grid;

  const newNode = {
    ...node,
    isWall: false,
    weight: weight,
  };
  newRow[col] = newNode;
  newGrid[row] = newRow;
  return newGrid;
};

export const getNewGridWithStartMoved = (
  grid: GridType,
  row: number,
  col: number,
  prevRow: number,
  prevCol: number
): GridType => {
  const newGrid = [...grid];

  // Optimization: Only clones the specific rows changed by the move to maintain immutability with minimal memory allocation.
  // Create a copy of the previous row
  const prevRowArray = [...newGrid[prevRow]];
  const prevNode = prevRowArray[prevCol];

  // Update previous node
  prevRowArray[prevCol] = {
    ...prevNode,
    isStart: false,
  };

  // Assign the modified row back to the grid
  newGrid[prevRow] = prevRowArray;

  // If start and new position are in the same row, reuse the modified row array
  // Otherwise, copy the new row
  const rowArray = row === prevRow ? prevRowArray : [...newGrid[row]];
  const newNode = rowArray[col];

  // Update new node
  rowArray[col] = {
    ...newNode,
    isStart: true,
    isWall: false,
  };

  // Assign back (redundant if row === prevRow, but safe)
  newGrid[row] = rowArray;

  return newGrid;
};

export const getNewGridWithEndMoved = (
  grid: GridType,
  row: number,
  col: number,
  prevRow: number,
  prevCol: number
): GridType => {
  const newGrid = [...grid];

  const prevRowArray = [...newGrid[prevRow]];
  const prevNode = prevRowArray[prevCol];

  prevRowArray[prevCol] = {
    ...prevNode,
    isEnd: false,
  };

  newGrid[prevRow] = prevRowArray;

  const rowArray = row === prevRow ? prevRowArray : [...newGrid[row]];
  const newNode = rowArray[col];

  rowArray[col] = {
    ...newNode,
    isEnd: true,
    isWall: false,
  };

  newGrid[row] = rowArray;

  return newGrid;
};

export const getNewGridWithRandomWalls = (grid: GridType): GridType => {
  return grid.map(row => row.map(node => {
    if (!node.isStart && !node.isEnd) {
      return {
        ...node,
        isWall: Math.random() < 0.3, // 30% chance of being a wall
      };
    }
    return { ...node }; // Return a copy of the node to ensure full immutability
  }));
};

export const getNewGridWithMaze = (grid: GridType, walls: NodeData[]): GridType => {
  const newGrid = grid.map(row => row.map(node => ({ ...node, isWall: false })));
  for (const wall of walls) {
    const { row, col } = wall;
    const node = newGrid[row][col];
    node.isWall = true;
  }
  return newGrid;
};

export const getNewGridFullOfWalls = (grid: GridType): GridType => {
  return grid.map(row => row.map(node => {
    if (!node.isStart && !node.isEnd) {
      return {
        ...node,
        isWall: true,
      };
    }
    return { ...node, isWall: false };
  }));
};

export const getNewGridWithCarvedPath = (grid: GridType, passages: NodeData[]): GridType => {
  // Perform a shallow clone of the grid and its rows to maintain immutability
  // while avoiding the overhead of a full recursive deep clone.
  const newGrid = grid.map(row => row.map(node => ({ ...node })));

  for (const passage of passages) {
    const { row, col } = passage;
    if (!newGrid[row][col].isStart && !newGrid[row][col].isEnd) {
      newGrid[row][col].isWall = false;
    }
  }
  return newGrid;
};

// Bresenham's Line Algorithm to get all cells between two points
// Using Bresenham's algorithm ensures we use only integer addition, subtraction and bit shifting,
// which are very cheap operations, while guaranteeing a contiguous line of nodes without gaps.
export const getPointsOnLine = (r0: number, c0: number, r1: number, c1: number): { row: number, col: number }[] => {
  const points: { row: number, col: number }[] = [];
  const dx = Math.abs(c1 - c0);
  const dy = Math.abs(r1 - r0);
  const sx = c0 < c1 ? 1 : -1;
  const sy = r0 < r1 ? 1 : -1;
  let err = dx - dy;

  let r = r0;
  let c = c0;

  while (true) {
    points.push({ row: r, col: c });
    if (r === r1 && c === c1) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      c += sx;
    }
    if (e2 < dx) {
      err += dx;
      r += sy;
    }
  }
  return points;
};

export const getNewGridWithBatchSet = (
  grid: GridType,
  points: { row: number; col: number }[],
  type: 'wall' | 'weight',
  value: number | boolean
): GridType => {
  // Optimization: Start with a shallow copy of rows, then copy specific rows as we modify them.
  // This "Copy-On-Write" strategy minimizes memory allocation during high-frequency updates.
  const newGrid = [...grid];

  // Track modified rows to avoid re-cloning
  const modifiedRows = new Set<number>();

  for (const point of points) {
    const { row, col } = point;
    if (row < 0 || row >= grid.length || col < 0 || col >= grid[0].length) continue;

    if (!modifiedRows.has(row)) {
      newGrid[row] = [...newGrid[row]];
      modifiedRows.add(row);
    }

    const node = newGrid[row][col];
    // Skip start/end nodes
    if (node.isStart || node.isEnd) continue;

    if (type === 'wall') {
      const isWall = value as boolean;
      if (node.isWall !== isWall) {
        newGrid[row][col] = {
          ...node,
          isWall: isWall,
          weight: 1,
        };
      }
    } else {
      const weight = value as number;
      if (node.weight !== weight || node.isWall) {
        newGrid[row][col] = {
          ...node,
          isWall: false,
          weight: weight,
        };
      }
    }
  }

  return newGrid;
};
