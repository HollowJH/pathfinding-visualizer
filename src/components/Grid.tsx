import React, { useState, useEffect, useCallback, useRef } from 'react';
import Node from './Node';
import {
  getInitialGrid,
  getNewGridWithWallToggled,
  getNewGridWithStartMoved,
  getNewGridWithEndMoved,
  getNewGridWithRandomWalls,
  getNewGridWithMaze,
  START_NODE_ROW,
  START_NODE_COL,
  FINISH_NODE_ROW,
  FINISH_NODE_COL,
} from '../utils/gridHelpers';
import { recursiveDivisionMaze } from '../algorithms/maze/recursiveDivision';
import type { GridType, NodeData, VisitedNode, PathfindingRequest, PathfindingResponse } from '../types';
import './Grid.css';

interface Metrics {
  timeTaken: number;
  nodesVisited: number;
  pathLength: number;
}

const Grid: React.FC = () => {
  const [grid, setGrid] = useState<GridType>([]);
  const [isMousePressed, setIsMousePressed] = useState(false);
  const [isMovingStart, setIsMovingStart] = useState(false);
  const [isMovingEnd, setIsMovingEnd] = useState(false);
  const [startNodePos, setStartNodePos] = useState({ row: START_NODE_ROW, col: START_NODE_COL });
  const [endNodePos, setEndNodePos] = useState({ row: FINISH_NODE_ROW, col: FINISH_NODE_COL });
  const [isRunning, setIsRunning] = useState(false);
  const [algorithm, setAlgorithm] = useState<'astar' | 'bidirectional'>('astar');
  const [status, setStatus] = useState<string>('');
  const [metrics, setMetrics] = useState<Metrics | null>(null);

  const workerRef = useRef<Worker | null>(null);
  const stateRef = useRef({
    grid,
    isMousePressed,
    isMovingStart,
    isMovingEnd,
    startNodePos,
    endNodePos,
    isRunning,
    algorithm,
    status,
    metrics,
  });

  useEffect(() => {
    stateRef.current = {
      grid,
      isMousePressed,
      isMovingStart,
      isMovingEnd,
      startNodePos,
      endNodePos,
      isRunning,
      algorithm,
      status,
      metrics,
    };
  }, [grid, isMousePressed, isMovingStart, isMovingEnd, startNodePos, endNodePos, isRunning, algorithm, status, metrics]);

  useEffect(() => {
    // Initialize Web Worker
    workerRef.current = new Worker(new URL('../workers/pathfindingWorker.ts', import.meta.url), { type: 'module' });

    workerRef.current.onmessage = (e: MessageEvent<PathfindingResponse>) => {
      const { visitedNodesInOrder, nodesInShortestPathOrder, metrics } = e.data;

      setMetrics(metrics);
      const { algorithm } = stateRef.current;

      if (algorithm === 'astar') {
        animateAStar(visitedNodesInOrder as NodeData[], nodesInShortestPathOrder);
      } else {
        animateBidirectional(visitedNodesInOrder as VisitedNode[], nodesInShortestPathOrder);
      }
    };

    const initialGrid = getInitialGrid();
    setGrid(initialGrid);

    return () => {
      workerRef.current?.terminate();
    };
  }, []);

  const handleMouseDown = useCallback((row: number, col: number) => {
    const { grid: currentGrid, isRunning: running } = stateRef.current;
    if (running) return;
    const node = currentGrid[row][col];
    if (node.isStart) {
      setIsMovingStart(true);
      setIsMousePressed(true);
    } else if (node.isEnd) {
      setIsMovingEnd(true);
      setIsMousePressed(true);
    } else {
      const newGrid = getNewGridWithWallToggled(currentGrid, row, col);
      setGrid(newGrid);
      setIsMousePressed(true);
    }
  }, []);

  const handleMouseEnter = useCallback((row: number, col: number) => {
    const {
      grid: currentGrid,
      isMousePressed: mousePressed,
      isRunning: running,
      isMovingStart: movingStart,
      isMovingEnd: movingEnd,
      startNodePos: startPos,
      endNodePos: endPos,
    } = stateRef.current;

    if (!mousePressed || running) return;

    if (movingStart) {
      if (row === endPos.row && col === endPos.col) return;
      const newGrid = getNewGridWithStartMoved(currentGrid, row, col, startPos.row, startPos.col);
      setGrid(newGrid);
      setStartNodePos({ row, col });
    } else if (movingEnd) {
      if (row === startPos.row && col === startPos.col) return;
      const newGrid = getNewGridWithEndMoved(currentGrid, row, col, endPos.row, endPos.col);
      setGrid(newGrid);
      setEndNodePos({ row, col });
    } else {
      const newGrid = getNewGridWithWallToggled(currentGrid, row, col);
      setGrid(newGrid);
    }
  }, []);

  const handleMouseUp = useCallback(() => {
    setIsMousePressed(false);
    setIsMovingStart(false);
    setIsMovingEnd(false);
  }, []);

  const animateAStar = (visitedNodesInOrder: NodeData[], nodesInShortestPathOrder: NodeData[]) => {
    let i = 0;
    const animate = () => {
      if (i >= visitedNodesInOrder.length) {
        animateShortestPath(nodesInShortestPathOrder);
        return;
      }
      const node = visitedNodesInOrder[i];
      if (!node.isStart && !node.isEnd) {
        const element = document.getElementById(`node-${node.row}-${node.col}`);
        if (element) {
          element.className = 'node node-visited';
        }
      }
      i++;
      setTimeout(animate, 10);
    };
    animate();
  };

  const animateBidirectional = (visitedNodesInOrder: VisitedNode[], nodesInShortestPathOrder: NodeData[]) => {
    let i = 0;
    const animate = () => {
      if (i >= visitedNodesInOrder.length) {
        animateShortestPath(nodesInShortestPathOrder);
        return;
      }
      const { node, side } = visitedNodesInOrder[i];
      if (!node.isStart && !node.isEnd) {
        const element = document.getElementById(`node-${node.row}-${node.col}`);
        if (element) {
          element.className = side === 'start' ? 'node node-visited-start' : 'node node-visited-end';
        }
      }
      i++;
      setTimeout(animate, 10);
    };
    animate();
  };

  const animateShortestPath = (nodesInShortestPathOrder: NodeData[]) => {
    if (nodesInShortestPathOrder.length === 0) {
      setStatus('No Path Found!');
      setIsRunning(false);
      return;
    }

    let i = 0;
    const animate = () => {
      if (i >= nodesInShortestPathOrder.length) {
        setIsRunning(false);
        setStatus('Path Found!');
        return;
      }
      const node = nodesInShortestPathOrder[i];
      if (!node.isStart && !node.isEnd) {
        const element = document.getElementById(`node-${node.row}-${node.col}`);
        if (element) {
          element.className = 'node node-path';
        }
      }
      i++;
      setTimeout(animate, 50);
    };
    animate();
  };

  const animateMaze = (walls: NodeData[]) => {
    let i = 0;
    const animate = () => {
      if (i >= walls.length) {
        setIsRunning(false);
        setStatus('Maze Generated!');
        return;
      }
      const wall = walls[i];
      const newGrid = getNewGridWithWallToggled(stateRef.current.grid, wall.row, wall.col);
      stateRef.current.grid = newGrid; // Update ref for immediate access

      const element = document.getElementById(`node-${wall.row}-${wall.col}`);
      if (element) {
        element.className = 'node node-wall';
      }

      i++;
      setTimeout(animate, 10);
    };
    animate();

    // After animation, update React state to persist changes
    // We do this at the end to avoid re-rendering during animation
    setTimeout(() => {
        const finalGrid = getNewGridWithMaze(grid, walls);
        setGrid(finalGrid);
    }, 10 * walls.length);
  };

  const generateMaze = () => {
    if (isRunning) return;

    // Reset grid but keep start/end positions
    const cleanGrid = grid.map(row => row.map(node => ({
      ...node,
      isWall: false,
      isVisited: false,
      isPath: false,
      distance: Infinity,
      totalCost: Infinity,
      previousNode: null,
      heapIndex: -1
    })));

    // Clear DOM classes
    for (let row = 0; row < grid.length; row++) {
      for (let col = 0; col < grid[0].length; col++) {
        const node = grid[row][col];
        const element = document.getElementById(`node-${row}-${col}`);
        if (element) {
           if (node.isStart) element.className = 'node node-start';
           else if (node.isEnd) element.className = 'node node-end';
           else element.className = 'node';
        }
      }
    }

    setGrid(cleanGrid);
    setStatus('Generating Maze...');
    setIsRunning(true);

    const startNode = cleanGrid[startNodePos.row][startNodePos.col];
    const finishNode = cleanGrid[endNodePos.row][endNodePos.col];
    const walls = recursiveDivisionMaze(cleanGrid, startNode, finishNode);
    animateMaze(walls);
  };

  const visualizeAlgorithm = () => {
    if (isRunning) return;
    setIsRunning(true);
    setStatus('Searching...');

    const { algorithm: currentAlgorithm } = stateRef.current;

    // Reset visited/path visuals
    const cleanGrid = grid.map(row => row.map(node => ({
      ...node,
      isVisited: false,
      isPath: false,
      distance: Infinity,
      totalCost: Infinity,
      previousNode: null,
      heapIndex: -1
    })));

    for (let row = 0; row < grid.length; row++) {
        for (let col = 0; col < grid[0].length; col++) {
            const node = grid[row][col];
            const element = document.getElementById(`node-${row}-${col}`);
            if (element) {
              if (node.isStart) element.className = 'node node-start';
              else if (node.isEnd) element.className = 'node node-end';
              else if (node.isWall) element.className = 'node node-wall';
              else element.className = 'node';
            }
        }
    }
    setGrid(cleanGrid);

    const startNode = cleanGrid[startNodePos.row][startNodePos.col];
    const finishNode = cleanGrid[endNodePos.row][endNodePos.col];

    workerRef.current?.postMessage({
      grid: cleanGrid,
      startNode,
      finishNode,
      algorithm: currentAlgorithm,
    } as PathfindingRequest);
  };

  const generateRandomWalls = () => {
    if (isRunning) return;
    let cleanGrid = grid.map(row => row.map(node => ({
      ...node,
      isWall: false,
      isVisited: false,
      isPath: false,
      distance: Infinity,
      totalCost: Infinity,
      previousNode: null,
      heapIndex: -1
    })));

    const randomWallGrid = getNewGridWithRandomWalls(cleanGrid);
    setGrid(randomWallGrid);
    setStatus('');

    for (let row = 0; row < grid.length; row++) {
      for (let col = 0; col < grid[0].length; col++) {
        const node = grid[row][col];
        const element = document.getElementById(`node-${row}-${col}`);
        if (element) {
           if (node.isStart) element.className = 'node node-start';
           else if (node.isEnd) element.className = 'node node-end';
           else element.className = 'node';
        }
      }
    }
    setGrid(randomWallGrid);
  };

  const clearPath = () => {
    if (isRunning) return;
    const cleanGrid = grid.map(row => row.map(node => ({
      ...node,
      isVisited: false,
      isPath: false,
      distance: Infinity,
      totalCost: Infinity,
      previousNode: null,
      heapIndex: -1
    })));

    for (let row = 0; row < grid.length; row++) {
      for (let col = 0; col < grid[0].length; col++) {
        const node = grid[row][col];
        const element = document.getElementById(`node-${row}-${col}`);
        if (element) {
          if (node.isStart) element.className = 'node node-start';
          else if (node.isEnd) element.className = 'node node-end';
          else if (node.isWall) element.className = 'node node-wall';
          else element.className = 'node';
        }
      }
    }
    setGrid(cleanGrid);
    setStatus('');
  };

  const clearBoard = () => {
    if (isRunning) return;
    const initialGrid = getInitialGrid();
    setGrid(initialGrid);
    setStartNodePos({ row: START_NODE_ROW, col: START_NODE_COL });
    setEndNodePos({ row: FINISH_NODE_ROW, col: FINISH_NODE_COL });
    setStatus('');

    for (let row = 0; row < grid.length; row++) {
        for (let col = 0; col < grid[0].length; col++) {
            const element = document.getElementById(`node-${row}-${col}`);
            if (element) {
                element.className = 'node';
            }
        }
    }
    const startNode = document.getElementById(`node-${START_NODE_ROW}-${START_NODE_COL}`);
    if (startNode) startNode.className = 'node node-start';
    const endNode = document.getElementById(`node-${FINISH_NODE_ROW}-${FINISH_NODE_COL}`);
    if (endNode) endNode.className = 'node node-end';
  };

  return (
    <>
      <div className="controls">
        <select
            className="btn btn-select"
            value={algorithm}
            onChange={(e) => setAlgorithm(e.target.value as 'astar' | 'bidirectional')}
            disabled={isRunning}
        >
            <option value="astar">A* Search</option>
            <option value="bidirectional">Bi-directional Search</option>
        </select>
        <button onClick={visualizeAlgorithm} disabled={isRunning} className="btn btn-visualize">
          Visualize {algorithm === 'astar' ? 'A*' : 'Bi-directional'}
        </button>
        <button onClick={generateRandomWalls} disabled={isRunning} className="btn">
          Random Walls
        </button>
        <button onClick={generateMaze} disabled={isRunning} className="btn">
          Generate Maze
        </button>
        <button onClick={clearPath} disabled={isRunning} className="btn">
          Clear Path
        </button>
        <button onClick={clearBoard} disabled={isRunning} className="btn">
          Clear Board
        </button>
        {status && <div className="status-msg">{status}</div>}
        {metrics && (
          <div className="metrics">
            <span title="Time taken by the algorithm to find the path (excluding animation)">Calc Time: {metrics.timeTaken.toFixed(2)}ms</span>
            <span>Visited: {metrics.nodesVisited}</span>
            <span>Path: {metrics.pathLength}</span>
          </div>
        )}
      </div>
      <div className="grid">
        {grid.map((row, rowIdx) => {
          return (
            <div key={rowIdx} className="grid-row">
              {row.map((node, nodeIdx) => {
                const {
                  row,
                  col,
                  isEnd,
                  isStart,
                  isWall,
                  isVisited,
                  isPath,
                } = node;
                return (
                  <Node
                    key={nodeIdx}
                    col={col}
                    isEnd={isEnd}
                    isStart={isStart}
                    isWall={isWall}
                    isVisited={isVisited}
                    isPath={isPath}
                    row={row}
                    onMouseDown={handleMouseDown}
                    onMouseEnter={handleMouseEnter}
                    onMouseUp={handleMouseUp}
                  />
                );
              })}
            </div>
          );
        })}
      </div>
    </>
  );
};

export default Grid;
