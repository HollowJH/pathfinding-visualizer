import type { NodeData, GridType } from '../types';

export const START_NODE_ROW = 10;
export const START_NODE_COL = 15;
export const FINISH_NODE_ROW = 10;
export const FINISH_NODE_COL = 35;
export const GRID_ROWS = 20;
export const GRID_COLS = 50;

export const createNode = (col: number, row: number): NodeData => {
  return {
    col,
    row,
    isStart: row === START_NODE_ROW && col === START_NODE_COL,
    isEnd: row === FINISH_NODE_ROW && col === FINISH_NODE_COL,
    isWall: false,
    isVisited: false,
    isPath: false,
    distance: Infinity,
    heuristic: Infinity,
    totalCost: Infinity,
    heapIndex: -1,
    previousNode: null,
  };
};

export const getInitialGrid = (): GridType => {
  const grid: GridType = [];
  for (let row = 0; row < GRID_ROWS; row++) {
    const currentRow: NodeData[] = [];
    for (let col = 0; col < GRID_COLS; col++) {
      currentRow.push(createNode(col, row));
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
