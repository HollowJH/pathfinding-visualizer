import type { GridType, NodeData } from '../../types';

// Returns the walls in the order they were visited/created for animation
export function recursiveDivisionMaze(
  grid: GridType,
  startNode: NodeData,
  finishNode: NodeData
): NodeData[] {
  const walls: NodeData[] = [];

  // Recursive function
  divide(
    1,
    grid.length - 2,
    1,
    grid[0].length - 2,
    'horizontal',
    walls,
    grid,
    startNode,
    finishNode
  );

  return walls;
}

function divide(
  rowStart: number,
  rowEnd: number,
  colStart: number,
  colEnd: number,
  orientation: 'horizontal' | 'vertical',
  walls: NodeData[],
  grid: GridType,
  startNode: NodeData,
  finishNode: NodeData
) {
  if (rowEnd < rowStart || colEnd < colStart) {
    return;
  }

  if (orientation === 'horizontal') {
    // Possible rows to place a wall
    const possibleRows: number[] = [];
    for (let r = rowStart; r <= rowEnd; r += 2) {
      possibleRows.push(r);
    }

    // Possible cols to place a hole
    const possibleCols: number[] = [];
    for (let c = colStart - 1; c <= colEnd + 1; c += 2) {
      possibleCols.push(c);
    }

    if (possibleRows.length === 0) return;

    const randomRowIndex = Math.floor(Math.random() * possibleRows.length);
    const currentRow = possibleRows[randomRowIndex];

    const randomColIndex = Math.floor(Math.random() * possibleCols.length);
    const holeCol = possibleCols[randomColIndex];

    for (let c = colStart - 1; c <= colEnd + 1; c++) {
      if (c !== holeCol && !isStartOrEnd(currentRow, c, startNode, finishNode)) {
        const node = grid[currentRow][c];
        // Don't duplicate walls
        if (!node.isWall) {
           walls.push(node);
        }
      }
    }

    if (currentRow - 2 - rowStart > colEnd - colStart) {
      divide(rowStart, currentRow - 2, colStart, colEnd, 'horizontal', walls, grid, startNode, finishNode);
    } else {
      divide(rowStart, currentRow - 2, colStart, colEnd, 'vertical', walls, grid, startNode, finishNode);
    }

    if (rowEnd - (currentRow + 2) > colEnd - colStart) {
      divide(currentRow + 2, rowEnd, colStart, colEnd, 'horizontal', walls, grid, startNode, finishNode);
    } else {
      divide(currentRow + 2, rowEnd, colStart, colEnd, 'vertical', walls, grid, startNode, finishNode);
    }

  } else {
    // Vertical
    const possibleCols: number[] = [];
    for (let c = colStart; c <= colEnd; c += 2) {
      possibleCols.push(c);
    }

    const possibleRows: number[] = [];
    for (let r = rowStart - 1; r <= rowEnd + 1; r += 2) {
      possibleRows.push(r);
    }

    if (possibleCols.length === 0) return;

    const randomColIndex = Math.floor(Math.random() * possibleCols.length);
    const currentCol = possibleCols[randomColIndex];

    const randomRowIndex = Math.floor(Math.random() * possibleRows.length);
    const holeRow = possibleRows[randomRowIndex];

    for (let r = rowStart - 1; r <= rowEnd + 1; r++) {
      if (r !== holeRow && !isStartOrEnd(r, currentCol, startNode, finishNode)) {
        const node = grid[r][currentCol];
        if (!node.isWall) {
          walls.push(node);
        }
      }
    }

    if (rowEnd - rowStart > currentCol - 2 - colStart) {
      divide(rowStart, rowEnd, colStart, currentCol - 2, 'horizontal', walls, grid, startNode, finishNode);
    } else {
      divide(rowStart, rowEnd, colStart, currentCol - 2, 'vertical', walls, grid, startNode, finishNode);
    }

    if (rowEnd - rowStart > colEnd - (currentCol + 2)) {
      divide(rowStart, rowEnd, currentCol + 2, colEnd, 'horizontal', walls, grid, startNode, finishNode);
    } else {
      divide(rowStart, rowEnd, currentCol + 2, colEnd, 'vertical', walls, grid, startNode, finishNode);
    }
  }
}

function isStartOrEnd(row: number, col: number, startNode: NodeData, finishNode: NodeData) {
  return (row === startNode.row && col === startNode.col) ||
         (row === finishNode.row && col === finishNode.col);
}
