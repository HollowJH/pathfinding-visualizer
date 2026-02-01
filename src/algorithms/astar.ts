import type { NodeData, GridType } from '../types';
import { MinHeap } from './MinHeap';

export const astar = (grid: GridType, startNode: NodeData, finishNode: NodeData) => {
  return runPathfinding(grid, startNode, finishNode, 'astar');
};

export const dijkstra = (grid: GridType, startNode: NodeData, finishNode: NodeData) => {
  return runPathfinding(grid, startNode, finishNode, 'dijkstra');
};

const runPathfinding = (grid: GridType, startNode: NodeData, finishNode: NodeData, type: 'astar' | 'dijkstra') => {
  const visitedNodesInOrder: NodeData[] = [];
  const minHeap = new MinHeap();

  startNode.distance = 0;
  startNode.totalCost = 0;
  minHeap.insert(startNode);

  while (!minHeap.isEmpty()) {
    const currentNode = minHeap.extractMin();

    if (!currentNode) break;

    // If we hit a wall, skip it
    if (currentNode.isWall) continue;

    // Handle case where distance is infinite (shouldn't happen with proper init but safety first)
    if (currentNode.distance === Infinity) return visitedNodesInOrder;

    currentNode.isVisited = true;
    visitedNodesInOrder.push(currentNode);

    if (currentNode === finishNode) return visitedNodesInOrder;

    updateUnvisitedNeighbors(currentNode, grid, finishNode, minHeap, type);
  }

  return visitedNodesInOrder;
};

function updateUnvisitedNeighbors(node: NodeData, grid: GridType, finishNode: NodeData, minHeap: MinHeap, type: 'astar' | 'dijkstra') {
  const { col, row } = node;
  // Check all 4 directions directly to avoid array allocations
  // Up
  if (row > 0) processNeighbor(grid[row - 1][col], node, finishNode, minHeap, type);
  // Down
  if (row < grid.length - 1) processNeighbor(grid[row + 1][col], node, finishNode, minHeap, type);
  // Left
  if (col > 0) processNeighbor(grid[row][col - 1], node, finishNode, minHeap, type);
  // Right
  if (col < grid[0].length - 1) processNeighbor(grid[row][col + 1], node, finishNode, minHeap, type);
}

function processNeighbor(neighbor: NodeData, node: NodeData, finishNode: NodeData, minHeap: MinHeap, type: 'astar' | 'dijkstra') {
  if (neighbor.isVisited || neighbor.isWall) return;

  // Standard distance is 1 for cardinal directions, plus the node's weight
  const newDistance = node.distance + neighbor.weight;

  // If we found a shorter path to this neighbor
  if (newDistance < neighbor.distance) {
    neighbor.distance = newDistance; // g(n): Cost from start to current

    // Dijkstra: h(n) = 0 (Uniform Cost Search)
    // A*: h(n) = Manhattan Distance (Admissible heuristic for 4-direction grid)
    neighbor.heuristic = type === 'dijkstra' ? 0 : manhattanDistance(neighbor, finishNode);

    // f(n) = g(n) + h(n)
    neighbor.totalCost = neighbor.distance + neighbor.heuristic;
    neighbor.previousNode = node;

    if (minHeap.contains(neighbor)) {
      minHeap.update(neighbor);
    } else {
      minHeap.insert(neighbor);
    }
  }
}

function manhattanDistance(nodeA: NodeData, nodeB: NodeData): number {
  return Math.abs(nodeA.row - nodeB.row) + Math.abs(nodeA.col - nodeB.col);
}

export function getNodesInShortestPathOrder(finishNode: NodeData): NodeData[] {
  const nodesInShortestPathOrder: NodeData[] = [];
  let currentNode: NodeData | null = finishNode;

  // If the finish node has no previous node, it implies we never reached it (unless start==finish)
  // We should check if the distance is finite to be sure it was visited/reached
  if (finishNode.previousNode === null) {
      // Return empty array to signify no path found (unless it is the start node itself, handled by caller logic usually)
      return [];
  }

  // Backtrack from finish node to start node
  while (currentNode !== null) {
    nodesInShortestPathOrder.unshift(currentNode);
    currentNode = currentNode.previousNode;
  }

  return nodesInShortestPathOrder;
}
