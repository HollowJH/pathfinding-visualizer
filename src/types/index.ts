export interface NodeData {
  row: number;
  col: number;
  isStart: boolean;
  isEnd: boolean;
  isWall: boolean;
  isVisited: boolean;
  isPath: boolean;
  weight: number;
  distance: number;
  heuristic: number;
  totalCost: number;
  heapIndex: number;
  previousNode: NodeData | null;
}

export interface VisitedNode {
  node: NodeData;
  side: 'start' | 'end';
}

export type GridType = NodeData[][];

export interface PathfindingRequest {
  grid: GridType;
  startNode: NodeData;
  finishNode: NodeData;
  algorithm: 'astar' | 'bidirectional' | 'dijkstra';
  isInstant?: boolean;
}

export interface PathfindingResponse {
  visitedNodesInOrder: NodeData[] | VisitedNode[];
  nodesInShortestPathOrder: NodeData[];
  metrics: {
    timeTaken: number;
    nodesVisited: number;
    pathLength: number;
  };
  isInstant?: boolean;
}
