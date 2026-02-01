import React from 'react';
import './Node.css';

interface NodeProps {
  row: number;
  col: number;
  isStart: boolean;
  isEnd: boolean;
  isWall: boolean;
  isVisited: boolean;
  isPath: boolean;
  weight: number;
  onMouseDown: (row: number, col: number) => void;
  onMouseEnter: (row: number, col: number) => void;
  onMouseUp: () => void;
}

/**
 * Node Component
 * --------------
 * Represents a single cell in the grid.
 *
 * ENGINEERING NOTE: React.memo()
 * We wrap this component in React.memo to prevent unnecessary re-renders.
 * With a 50x25 grid (1250 nodes), re-rendering the entire grid on every mouse click
 * would be prohibitively expensive. This ensures only the modified node updates.
 *
 * Note: For high-frequency updates (like path animation), we bypass React entirely
 * and use direct DOM manipulation in Grid.tsx (see `animateShortestPath`).
 */
const Node: React.FC<NodeProps> = React.memo(({
  row,
  col,
  isStart,
  isEnd,
  isWall,
  isVisited,
  isPath,
  weight,
  onMouseDown,
  onMouseEnter,
  onMouseUp,
}) => {
  let extraClassName = isEnd
    ? 'node-end'
    : isStart
    ? 'node-start'
    : isWall
    ? 'node-wall'
    : isPath
    ? 'node-path'
    : isVisited
    ? 'node-visited'
    : '';

  if (weight > 1 && !isWall && !isStart && !isEnd) {
    extraClassName += ` node-weight-${weight}`;
  }

  return (
    <div
      id={`node-${row}-${col}`}
      className={`node ${extraClassName}`}
      onMouseDown={() => onMouseDown(row, col)}
      onMouseEnter={() => onMouseEnter(row, col)}
      onMouseUp={() => onMouseUp()}
    ></div>
  );
});

export default Node;
