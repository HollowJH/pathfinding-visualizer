import type { NodeData, GridType, VisitedNode } from '../types';

export const bidirectionalSearch = (
  grid: GridType,
  startNode: NodeData,
  finishNode: NodeData
): {
  visitedNodesInOrder: VisitedNode[];
  meetingNode: NodeData | null;
  parentsStart: Map<string, NodeData | null>;
  parentsEnd: Map<string, NodeData | null>;
} => {
  const visitedNodesInOrder: VisitedNode[] = [];

  // Maps to track state separate from NodeData
  const parentsStart = new Map<string, NodeData | null>();
  const parentsEnd = new Map<string, NodeData | null>();
  const visitedStart = new Set<string>();
  const visitedEnd = new Set<string>();

  // Initialize
  // We don't modify node.distance/totalCost here to avoid polluting the objects
  // since we are using external maps for the bi-directional state.
  // This essentially implements Bi-directional BFS (unweighted).

  const startQueue: NodeData[] = [startNode];
  const endQueue: NodeData[] = [finishNode];

  const startKey = `${startNode.row},${startNode.col}`;
  const endKey = `${finishNode.row},${finishNode.col}`;

  visitedStart.add(startKey);
  parentsStart.set(startKey, null);

  visitedEnd.add(endKey);
  parentsEnd.set(endKey, null);

  while (startQueue.length > 0 && endQueue.length > 0) {
    // Expand Start Side
    if (startQueue.length > 0) {
      const currStart = startQueue.shift()!;
      visitedNodesInOrder.push({ node: currStart, side: 'start' });

      // Check for intersection
      const key = `${currStart.row},${currStart.col}`;
      if (visitedEnd.has(key)) {
        return { visitedNodesInOrder, meetingNode: currStart, parentsStart, parentsEnd };
      }

      // Check all 4 directions directly to avoid array allocations
      const { row, col } = currStart;
      if (row > 0) processNeighbor(grid[row - 1][col], currStart, visitedStart, parentsStart, startQueue);
      if (row < grid.length - 1) processNeighbor(grid[row + 1][col], currStart, visitedStart, parentsStart, startQueue);
      if (col > 0) processNeighbor(grid[row][col - 1], currStart, visitedStart, parentsStart, startQueue);
      if (col < grid[0].length - 1) processNeighbor(grid[row][col + 1], currStart, visitedStart, parentsStart, startQueue);
    }

    // Expand End Side
    if (endQueue.length > 0) {
      const currEnd = endQueue.shift()!;
      visitedNodesInOrder.push({ node: currEnd, side: 'end' });

      // Check for intersection
      const key = `${currEnd.row},${currEnd.col}`;
      if (visitedStart.has(key)) {
        return { visitedNodesInOrder, meetingNode: currEnd, parentsStart, parentsEnd };
      }

      const { row, col } = currEnd;
      if (row > 0) processNeighbor(grid[row - 1][col], currEnd, visitedEnd, parentsEnd, endQueue);
      if (row < grid.length - 1) processNeighbor(grid[row + 1][col], currEnd, visitedEnd, parentsEnd, endQueue);
      if (col > 0) processNeighbor(grid[row][col - 1], currEnd, visitedEnd, parentsEnd, endQueue);
      if (col < grid[0].length - 1) processNeighbor(grid[row][col + 1], currEnd, visitedEnd, parentsEnd, endQueue);
    }
  }

  return { visitedNodesInOrder, meetingNode: null, parentsStart, parentsEnd };
};

const processNeighbor = (
  neighbor: NodeData,
  parent: NodeData,
  visited: Set<string>,
  parents: Map<string, NodeData | null>,
  queue: NodeData[]
) => {
  if (neighbor.isWall) return;
  const nKey = `${neighbor.row},${neighbor.col}`;
  if (!visited.has(nKey)) {
    visited.add(nKey);
    parents.set(nKey, parent);
    queue.push(neighbor);
  }
};

export const getNodesInBidirectionalPathOrder = (
  meetingNode: NodeData,
  parentsStart: Map<string, NodeData | null>,
  parentsEnd: Map<string, NodeData | null>
): NodeData[] => {
  const path: NodeData[] = [];

  // Trace back from meeting node to start
  let curr: NodeData | null = meetingNode;
  while (curr !== null) {
    path.unshift(curr);
    const key: string = `${curr.row},${curr.col}`;
    curr = parentsStart.get(key) || null;
  }

  // Trace back from meeting node to end
  // parentsEnd points TOWARDS the finishNode
  curr = parentsEnd.get(`${meetingNode.row},${meetingNode.col}`) || null;
  while (curr !== null) {
    path.push(curr);
    const key: string = `${curr.row},${curr.col}`;
    curr = parentsEnd.get(key) || null;
  }

  return path;
};
