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
    weight: 1, // Reset weight if wall is toggled (though typically wall overrides weight)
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

export const getNewGridWithStartMoved = (
  grid: GridType,
  row: number,
  col: number,
  prevRow: number,
  prevCol: number
): GridType => {
  const newGrid = [...grid];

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
  // Use map to create a full deep copy of the grid structure (arrays)
  // while updating nodes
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
  // Deepish copy
  const newGrid = grid.map(row => row.map(node => ({ ...node })));

  for (const passage of passages) {
    const { row, col } = passage;
    if (!newGrid[row][col].isStart && !newGrid[row][col].isEnd) {
      newGrid[row][col].isWall = false;
    }
  }
  return newGrid;
};
