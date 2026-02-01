import { astar, dijkstra, getNodesInShortestPathOrder } from '../algorithms/astar';
import { bidirectionalSearch, getNodesInBidirectionalPathOrder } from '../algorithms/bidirectional';
import type { PathfindingRequest, PathfindingResponse, NodeData, VisitedNode } from '../types';

self.onmessage = (e: MessageEvent<PathfindingRequest>) => {
  const { grid, startNode, finishNode, algorithm, isInstant } = e.data;

  const startTime = performance.now();

  let visitedNodesInOrder: NodeData[] | VisitedNode[] = [];
  let nodesInShortestPathOrder: NodeData[] = [];

  // CONCURRENCY NOTE:
  // Web Workers run in a separate thread. Data passed here is cloned via the Structured Clone Algorithm.
  // This means objects lose their prototype chain (methods), but data remains intact.
  // We work with POJOs (Plain Old JavaScript Objects) here.
  // The algorithms modify this cloned grid in-place, which is thread-safe as it doesn't affect the main UI thread.

  // CRITICAL: Reference Equality Check
  // The startNode and finishNode passed in 'e.data' are clones.
  // We must retrieve the corresponding actual node objects from our local 'grid' clone
  // to ensure reference equality checks (e.g., `if (node === finishNode)`) work correctly within the algorithms.
  const startNodeInGrid = grid[startNode.row][startNode.col];
  const finishNodeInGrid = grid[finishNode.row][finishNode.col];

  if (algorithm === 'astar') {
    visitedNodesInOrder = astar(grid, startNodeInGrid, finishNodeInGrid);
    nodesInShortestPathOrder = getNodesInShortestPathOrder(finishNodeInGrid);
  } else if (algorithm === 'dijkstra') {
    visitedNodesInOrder = dijkstra(grid, startNodeInGrid, finishNodeInGrid);
    nodesInShortestPathOrder = getNodesInShortestPathOrder(finishNodeInGrid);
  } else if (algorithm === 'bidirectional') {
    const result = bidirectionalSearch(grid, startNodeInGrid, finishNodeInGrid);
    visitedNodesInOrder = result.visitedNodesInOrder;
    if (result.meetingNode) {
      nodesInShortestPathOrder = getNodesInBidirectionalPathOrder(
        result.meetingNode,
        result.parentsStart,
        result.parentsEnd
      );
    } else {
      nodesInShortestPathOrder = [];
    }
  }

  const endTime = performance.now();
  const timeTaken = endTime - startTime;

  // The Structured Clone Algorithm supports circular references (created by previousNode pointers),
  // so we can safely post the modified nodes back to the main thread without manual cleanup.
  const response: PathfindingResponse = {
    visitedNodesInOrder,
    nodesInShortestPathOrder,
    metrics: {
      timeTaken,
      nodesVisited: visitedNodesInOrder.length,
      pathLength: nodesInShortestPathOrder.length
    },
    isInstant // Pass back the flag
  };

  self.postMessage(response);
};
