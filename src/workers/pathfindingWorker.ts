import { astar, dijkstra, getNodesInShortestPathOrder } from '../algorithms/astar';
import { bidirectionalSearch, getNodesInBidirectionalPathOrder } from '../algorithms/bidirectional';
import type { PathfindingRequest, PathfindingResponse, NodeData, VisitedNode } from '../types';

self.onmessage = (e: MessageEvent<PathfindingRequest>) => {
  const { grid, startNode, finishNode, algorithm, isInstant } = e.data;

  const startTime = performance.now();

  let visitedNodesInOrder: NodeData[] | VisitedNode[] = [];
  let nodesInShortestPathOrder: NodeData[] = [];

  // Re-establish prototype chain or methods if needed, but since we use POJOs (Plain Old JS Objects)
  // and separate MinHeap/Helpers, we should be fine as long as the data structure is consistent.
  // Note: The grid passed to the worker is a structured clone. Methods on objects (if any) are lost.
  // Our NodeData is an interface, so it's just data.
  // However, the HEAP implementation relies on the objects.
  // The algorithms modify the grid nodes in place (e.g. distance, previousNode).
  // Since we received a copy of the grid, modifying it here is fine and won't affect the main thread until we send it back.

  // CRITICAL: The startNode and finishNode passed in are COPIES.
  // We need to find the corresponding nodes in the `grid` we received to ensure reference equality
  // where the algorithms expect it (like checking `if (node === finishNode)`).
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

  // We need to clean up circular references if we want to send the full nodes back?
  // `previousNode` creates a linked list structure which is fine for structured clone usually,
  // but let's be safe. The `visitedNodesInOrder` is just an array of references.
  // `nodesInShortestPathOrder` is also an array of references.
  // The `previousNode` property on nodes creates a chain.
  // Structured Clone Algorithm supports circular references, so we should be okay sending it back directly.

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
