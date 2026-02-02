// MinHeap implementation specifically for A* Nodes
import type { NodeData } from '../types';

export class MinHeap {
  heap: NodeData[];

  /**
   * MinHeap vs Sorted Array:
   * A Min-Heap is used for the priority queue to achieve O(log n) insertion and extraction.
   * Combined with the heapIndex lookup, this makes the A* open set operations significantly
   * more efficient than an O(n) sorted array or O(n) search.
   */
  constructor() {
    this.heap = [];
  }

  getParentIndex(i: number): number {
    return Math.floor((i - 1) / 2);
  }

  getLeftChildIndex(i: number): number {
    return 2 * i + 1;
  }

  getRightChildIndex(i: number): number {
    return 2 * i + 2;
  }

  /**
   * Swap two nodes in the heap array.
   * CRITICAL: Updates the .heapIndex property on the nodes themselves.
   * This allows us to perform subsequent lookups/updates in O(1) time.
   */
  swap(i1: number, i2: number): void {
    const temp = this.heap[i1];
    this.heap[i1] = this.heap[i2];
    this.heap[i2] = temp;

    this.heap[i1].heapIndex = i1;
    this.heap[i2].heapIndex = i2;
  }

  /**
   * O(log n) Insertion.
   * Adds the node to the end and bubbles it up to its correct position.
   */
  insert(node: NodeData): void {
    node.heapIndex = this.heap.length;
    this.heap.push(node);
    this.bubbleUp();
  }

  /**
   * O(log n) Removal.
   * Removes and returns the node with the lowest totalCost (or heuristic if tie).
   */
  extractMin(): NodeData | undefined {
    if (this.isEmpty()) return undefined;

    const minNode = this.heap[0];
    const lastNode = this.heap.pop();

    if (this.heap.length > 0 && lastNode) {
      this.heap[0] = lastNode;
      this.heap[0].heapIndex = 0;
      this.bubbleDown();
    }

    // Reset index for removed node
    if (minNode) minNode.heapIndex = -1;

    return minNode;
  }

  isEmpty(): boolean {
    return this.heap.length === 0;
  }

  contains(node: NodeData): boolean {
    return node.heapIndex !== -1;
  }

  /**
   * O(log n) Update.
   * Because we track heapIndex on the node object itself, we can find it in O(1)
   * and then just bubble it up or down as needed.
   * Standard implementations without a map/index would take O(n) to find the node first.
   */
  update(node: NodeData): void {
    if (node.heapIndex !== -1) {
      this.bubbleUp(node.heapIndex);
      this.bubbleDown(node.heapIndex);
    }
  }

  bubbleUp(index: number = this.heap.length - 1): void {
    while (index > 0) {
      const parentIndex = this.getParentIndex(index);
      if (this.compare(this.heap[index], this.heap[parentIndex]) < 0) {
        this.swap(index, parentIndex);
        index = parentIndex;
      } else {
        break;
      }
    }
  }

  bubbleDown(index: number = 0): void {
    while (true) {
      let swapIndex = -1;
      const leftChildIndex = this.getLeftChildIndex(index);
      const rightChildIndex = this.getRightChildIndex(index);
      const length = this.heap.length;

      if (leftChildIndex < length) {
        if (this.compare(this.heap[leftChildIndex], this.heap[index]) < 0) {
          swapIndex = leftChildIndex;
        }
      }

      if (rightChildIndex < length) {
        if (swapIndex === -1) {
          if (this.compare(this.heap[rightChildIndex], this.heap[index]) < 0) {
            swapIndex = rightChildIndex;
          }
        } else {
          if (this.compare(this.heap[rightChildIndex], this.heap[leftChildIndex]) < 0) {
            swapIndex = rightChildIndex;
          }
        }
      }

      if (swapIndex !== -1) {
        this.swap(index, swapIndex);
        index = swapIndex;
      } else {
        break;
      }
    }
  }

  // Compare based on totalCost (f), then heuristic (h) as a tie-breaker
  compare(nodeA: NodeData, nodeB: NodeData): number {
    // If totalCosts are equal, choose the one with lower heuristic (closer to end)
    // This makes the path 'cleaner' visually
    if (nodeA.totalCost !== nodeB.totalCost) {
      return nodeA.totalCost - nodeB.totalCost;
    }
    return nodeA.heuristic - nodeB.heuristic;
  }
}
