import React, { useState, useEffect, useCallback, useRef } from 'react';
import Node from './Node';
import {
  getInitialGrid,
  getNewGridWithStartMoved,
  getNewGridWithEndMoved,
  getNewGridWithRandomWalls,
  getNewGridWithMaze,
  getNewGridFullOfWalls,
  getNewGridWithCarvedPath,
  getNewGridWithWallSet,
  getNewGridWithWeightSet,
  getPointsOnLine,
  getNewGridWithBatchSet,
} from '../utils/gridHelpers';
import { recursiveDivisionMaze } from '../algorithms/maze/recursiveDivision';
import { primsMaze } from '../algorithms/maze/prims';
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
  const [isRunning, setIsRunning] = useState(false);
  const [algorithm, setAlgorithm] = useState<'astar' | 'bidirectional'>('astar');
  const [mazeAlgorithm, setMazeAlgorithm] = useState<'recursive-division' | 'prims'>('recursive-division');
  const [activeTool, setActiveTool] = useState<'wall' | 'weight-5' | 'weight-10'>('wall');
  const [status, setStatus] = useState<string>('');
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [isPathFinished, setIsPathFinished] = useState(false);

  // Calculate initial dimensions based on window size
  // This ensures the grid fits the viewport while maintaining a minimum size for usability
  const calculateDimensions = useCallback(() => {
    const nodeSize = 25;
    const gridPadding = 40;
    const controlsHeight = 300; // Header + Controls + Padding estimation

    const width = window.innerWidth;
    const height = window.innerHeight;

    let cols = Math.floor((width - gridPadding) / nodeSize);
    let rows = Math.floor((height - controlsHeight) / nodeSize);

    // Bounds
    const maxCols = 50;
    const maxRows = 25;

    cols = Math.max(10, Math.min(maxCols, cols));
    rows = Math.max(10, Math.min(maxRows, rows));

    const startRow = Math.floor(rows / 2);
    const startCol = Math.floor(cols * 0.15);
    const endRow = Math.floor(rows / 2);
    const endCol = Math.floor(cols * 0.85);

    return { rows, cols, startRow, startCol, endRow, endCol };
  }, []);

  // Store initial dimensions in a ref to persist them for resets
  const initialDims = useRef(calculateDimensions());

  // Track the current drag action (adding/removing walls or specific weights)
  const dragActionRef = useRef<{ type: 'wall'; value: boolean } | { type: 'weight'; value: number } | null>(null);

  // Track previous mouse position for interpolation
  const prevMouseRef = useRef<{ row: number, col: number } | null>(null);

  const [startNodePos, setStartNodePos] = useState({
    row: initialDims.current.startRow,
    col: initialDims.current.startCol
  });
  const [endNodePos, setEndNodePos] = useState({
    row: initialDims.current.endRow,
    col: initialDims.current.endCol
  });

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
    isPathFinished,
    mazeAlgorithm,
    activeTool,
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
      isPathFinished,
      mazeAlgorithm,
      activeTool,
    };
  }, [grid, isMousePressed, isMovingStart, isMovingEnd, startNodePos, endNodePos, isRunning, algorithm, status, metrics, isPathFinished, mazeAlgorithm, activeTool]);

  const handleMouseDown = useCallback((row: number, col: number) => {
    const { grid: currentGrid, isRunning: running, activeTool } = stateRef.current;
    if (running) return;
    const node = currentGrid[row][col];

    // Reset previous position on new click
    prevMouseRef.current = { row, col };

    if (node.isStart) {
      setIsMovingStart(true);
      setIsMousePressed(true);
    } else if (node.isEnd) {
      setIsMovingEnd(true);
      setIsMousePressed(true);
    } else {
      let newGrid;
      if (activeTool === 'wall') {
        const shouldAddWall = !node.isWall;
        dragActionRef.current = { type: 'wall', value: shouldAddWall };
        newGrid = getNewGridWithWallSet(currentGrid, row, col, shouldAddWall);
      } else {
        const targetWeight = activeTool === 'weight-5' ? 5 : 10;
        const shouldAddWeight = node.weight !== targetWeight;
        const newWeight = shouldAddWeight ? targetWeight : 1;
        dragActionRef.current = { type: 'weight', value: newWeight };
        newGrid = getNewGridWithWeightSet(currentGrid, row, col, newWeight);
      }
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
      prevMouseRef.current = { row, col }; // Update position
      if (row === endPos.row && col === endPos.col) return;
      const newGrid = getNewGridWithStartMoved(currentGrid, row, col, startPos.row, startPos.col);
      setGrid(newGrid);
      setStartNodePos({ row, col });
      if (stateRef.current.isPathFinished) {
          visualizeAlgorithm(true, newGrid, { row, col }, endPos);
      }
    } else if (movingEnd) {
      prevMouseRef.current = { row, col }; // Update position
      if (row === startPos.row && col === startPos.col) return;
      const newGrid = getNewGridWithEndMoved(currentGrid, row, col, endPos.row, endPos.col);
      setGrid(newGrid);
      setEndNodePos({ row, col });
      if (stateRef.current.isPathFinished) {
          visualizeAlgorithm(true, newGrid, startPos, { row, col });
      }
    } else {
      // Use the cached drag action to determine what to do
      const action = dragActionRef.current;
      if (!action) return;

      // Get points between previous mouse position and current
      const points = prevMouseRef.current
        ? getPointsOnLine(prevMouseRef.current.row, prevMouseRef.current.col, row, col)
        : [{ row, col }];

      // Update prev ref
      prevMouseRef.current = { row, col };

      // Apply batch update
      const newGrid = getNewGridWithBatchSet(
        currentGrid,
        points,
        action.type,
        action.value
      );

      setGrid(newGrid);
    }
  }, []);

  const handleMouseUp = useCallback(() => {
    setIsMousePressed(false);
    setIsMovingStart(false);
    setIsMovingEnd(false);
    dragActionRef.current = null;
    prevMouseRef.current = null;
  }, []);

  /**
   * HYBRID RENDERING ENGINE
   * -----------------------
   * The following animation functions bypass React's state/render cycle for performance.
   * Updating React state for 2500+ nodes in a loop causes significant frame drops.
   * By directly manipulating the DOM, we achieve 60fps performance while keeping
   * the grid structure management in React.
   */
  const animateShortestPath = useCallback((nodesInShortestPathOrder: NodeData[]) => {
    if (nodesInShortestPathOrder.length === 0) {
      setStatus('No Path Found!');
      setIsRunning(false);
      setIsPathFinished(true); // Even if no path, we consider the attempt finished
      return;
    }

    let i = 0;
    const animate = () => {
      if (i >= nodesInShortestPathOrder.length) {
        setIsRunning(false);
        setIsPathFinished(true);
        setStatus('Path Found!');
        return;
      }
      const node = nodesInShortestPathOrder[i];
      if (!node.isStart && !node.isEnd) {
        const element = document.getElementById(`node-${node.row}-${node.col}`);
        if (element) {
          const weightClass = node.weight > 1 ? ` node-weight-${node.weight}` : '';
          element.className = `node node-path${weightClass}`;
        }
      }
      i++;
      setTimeout(animate, 50);
    };
    animate();
  }, []);

  const animateAStar = useCallback((visitedNodesInOrder: NodeData[], nodesInShortestPathOrder: NodeData[]) => {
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
          const weightClass = node.weight > 1 ? ` node-weight-${node.weight}` : '';
          element.className = `node node-visited${weightClass}`;
        }
      }
      i++;
      setTimeout(animate, 10);
    };
    animate();
  }, [animateShortestPath]);

  const animateBidirectional = useCallback((visitedNodesInOrder: VisitedNode[], nodesInShortestPathOrder: NodeData[]) => {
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
          const weightClass = node.weight > 1 ? ` node-weight-${node.weight}` : '';
          element.className = side === 'start'
            ? `node node-visited-start${weightClass}`
            : `node node-visited-end${weightClass}`;
        }
      }
      i++;
      setTimeout(animate, 10);
    };
    animate();
  }, [animateShortestPath]);

  const drawInstantPath = useCallback((visitedNodesInOrder: NodeData[] | VisitedNode[], nodesInShortestPathOrder: NodeData[], algorithm: 'astar' | 'bidirectional') => {
    // Clear previous path/visited status first (visually)
    // We can do this by iterating over the grid, or just relying on the class updates below if we are thorough.
    // Ideally, we should clean the board visuals first to avoid artifacts.
    // However, since we are dragging, we might want to just overwrite classes.

    // 1. Reset all non-start/end/wall nodes to default state visually
    // This might be expensive to do on every mouse move if we iterate the whole DOM.
    // Instead, let's just rely on the fact that we are updating the grid state and re-rendering?
    // No, we are manipulating DOM directly for performance.
    // So we should probably clear the old path.
    // But since we don't track the *previous* path nodes easily without state, let's iterate all nodes?
    // Or maybe just the ones that were visited?
    // For now, let's try just updating the classes of the new result.
    // Actually, if the path changes, old path nodes need to be cleared.
    // So we definitely need to clear the board visuals (except walls/start/end).

    const { grid: currentGrid } = stateRef.current;

    // Fast clear of visual state
    for (let row = 0; row < currentGrid.length; row++) {
      for (let col = 0; col < currentGrid[0].length; col++) {
        const node = currentGrid[row][col];
        if (!node.isStart && !node.isEnd && !node.isWall) {
             const element = document.getElementById(`node-${row}-${col}`);
             if (element) {
               const weightClass = node.weight > 1 ? ` node-weight-${node.weight}` : '';
               element.className = `node${weightClass}`;
             }
        }
      }
    }

    // Draw visited nodes
    if (algorithm === 'astar') {
        for (const node of visitedNodesInOrder as NodeData[]) {
            if (!node.isStart && !node.isEnd) {
                const element = document.getElementById(`node-${node.row}-${node.col}`);
                if (element) {
                  const weightClass = node.weight > 1 ? ` node-weight-${node.weight}` : '';
                  element.className = `node node-visited node-instant${weightClass}`;
                }
            }
        }
    } else {
        for (const item of visitedNodesInOrder as VisitedNode[]) {
            const { node, side } = item;
            if (!node.isStart && !node.isEnd) {
                const element = document.getElementById(`node-${node.row}-${node.col}`);
                if (element) {
                    const weightClass = node.weight > 1 ? ` node-weight-${node.weight}` : '';
                    element.className = side === 'start'
                        ? `node node-visited-start node-instant${weightClass}`
                        : `node node-visited-end node-instant${weightClass}`;
                }
            }
        }
    }

    // Draw shortest path
    if (nodesInShortestPathOrder.length === 0) {
        setStatus('No Path Found!');
    } else {
        setStatus('Path Found!');
        for (const node of nodesInShortestPathOrder) {
            if (!node.isStart && !node.isEnd) {
                const element = document.getElementById(`node-${node.row}-${node.col}`);
                if (element) {
                  const weightClass = node.weight > 1 ? ` node-weight-${node.weight}` : '';
                  element.className = `node node-path node-instant${weightClass}`;
                }
            }
        }
    }
  }, []);

  useEffect(() => {
    // Initialize Web Worker
    workerRef.current = new Worker(new URL('../workers/pathfindingWorker.ts', import.meta.url), { type: 'module' });

    workerRef.current.onmessage = (e: MessageEvent<PathfindingResponse>) => {
      const { visitedNodesInOrder, nodesInShortestPathOrder, metrics, isInstant } = e.data;

      setMetrics(metrics);
      const { algorithm } = stateRef.current;

      if (isInstant) {
        drawInstantPath(visitedNodesInOrder, nodesInShortestPathOrder, algorithm);
      } else {
          if (algorithm === 'astar') {
            animateAStar(visitedNodesInOrder as NodeData[], nodesInShortestPathOrder);
          } else {
            animateBidirectional(visitedNodesInOrder as VisitedNode[], nodesInShortestPathOrder);
          }
      }
    };

    const initialGrid = getInitialGrid(
      initialDims.current.rows,
      initialDims.current.cols,
      { row: initialDims.current.startRow, col: initialDims.current.startCol },
      { row: initialDims.current.endRow, col: initialDims.current.endCol }
    );
    setGrid(initialGrid);

    return () => {
      workerRef.current?.terminate();
    };
  }, [animateAStar, animateBidirectional, drawInstantPath]);

  const animateMaze = (walls: NodeData[]) => {
    let i = 0;
    const batchSize = 20;

    const animate = () => {
      if (i >= walls.length) {
        setIsRunning(false);
        setStatus('Maze Generated!');
        const finalGrid = getNewGridWithMaze(stateRef.current.grid, walls);
        setGrid(finalGrid);
        return;
      }

      const end = Math.min(i + batchSize, walls.length);

      for (let j = i; j < end; j++) {
        const wall = walls[j];
        const element = document.getElementById(`node-${wall.row}-${wall.col}`);
        if (element) {
          element.className = 'node node-wall';
        }
      }

      i = end;
      setTimeout(animate, 10);
    };

    animate();
  };

  const animateMazeCarving = (passages: NodeData[]) => {
    let i = 0;
    const batchSize = 20;

    const animate = () => {
      if (i >= passages.length) {
        setIsRunning(false);
        setStatus('Maze Generated!');
        const finalGrid = getNewGridWithCarvedPath(stateRef.current.grid, passages);
        setGrid(finalGrid);
        return;
      }

      const end = Math.min(i + batchSize, passages.length);

      for (let j = i; j < end; j++) {
        const passage = passages[j];
        if (!passage.isStart && !passage.isEnd) {
            const element = document.getElementById(`node-${passage.row}-${passage.col}`);
            if (element) {
                element.className = 'node';
            }
        }
      }

      i = end;
      setTimeout(animate, 10);
    };
    animate();
  };

  const generateMaze = () => {
    if (isRunning) return;
    setIsPathFinished(false);

    const { mazeAlgorithm } = stateRef.current;
    let initialMazeGrid: GridType;

    if (mazeAlgorithm === 'prims') {
        const baseGrid = grid.map(row => row.map(node => ({
            ...node,
            isVisited: false,
            isPath: false,
            distance: Infinity,
            totalCost: Infinity,
            previousNode: null,
            heapIndex: -1
        })));
        initialMazeGrid = getNewGridFullOfWalls(baseGrid);
    } else {
        initialMazeGrid = grid.map(row => row.map(node => ({
            ...node,
            isWall: false,
            isVisited: false,
            isPath: false,
            distance: Infinity,
            totalCost: Infinity,
            previousNode: null,
            heapIndex: -1
        })));
    }

    // Clear DOM classes
    for (let row = 0; row < grid.length; row++) {
      for (let col = 0; col < grid[0].length; col++) {
        const node = initialMazeGrid[row][col];
        const element = document.getElementById(`node-${row}-${col}`);
        if (element) {
           if (node.isStart) element.className = 'node node-start';
           else if (node.isEnd) element.className = 'node node-end';
           else if (node.isWall) element.className = 'node node-wall';
           else element.className = 'node';
        }
      }
    }

    setGrid(initialMazeGrid);
    setStatus('Generating Maze...');
    setIsRunning(true);

    const startNode = initialMazeGrid[startNodePos.row][startNodePos.col];
    const finishNode = initialMazeGrid[endNodePos.row][endNodePos.col];

    if (mazeAlgorithm === 'prims') {
        const passages = primsMaze(initialMazeGrid, startNode, finishNode);
        stateRef.current.grid = initialMazeGrid;
        animateMazeCarving(passages);
    } else {
        const walls = recursiveDivisionMaze(initialMazeGrid, startNode, finishNode);
        stateRef.current.grid = initialMazeGrid;
        animateMaze(walls);
    }
  };

  const visualizeAlgorithm = (
    isInstant = false,
    gridOverride?: GridType,
    startNodePosOverride?: { row: number; col: number },
    endNodePosOverride?: { row: number; col: number }
  ) => {
    if (isRunning && !isInstant) return;
    if (!isInstant) {
        setIsRunning(true);
        setIsPathFinished(false);
    }
    setStatus(isInstant ? 'Updating...' : 'Searching...');

    const { algorithm: currentAlgorithm } = stateRef.current;

    // Use overrides if provided, otherwise use current state
    const currentGrid = gridOverride || grid;
    const currentStartPos = startNodePosOverride || startNodePos;
    const currentEndPos = endNodePosOverride || endNodePos;

    // Reset visited/path visuals
    const cleanGrid = currentGrid.map(row => row.map(node => ({
      ...node,
      isVisited: false,
      isPath: false,
      distance: Infinity,
      totalCost: Infinity,
      previousNode: null,
      heapIndex: -1
    })));

    // Only clear classes if not instant (instant handles clearing itself efficiently)
    if (!isInstant) {
        for (let row = 0; row < grid.length; row++) {
            for (let col = 0; col < grid[0].length; col++) {
                const node = grid[row][col];
                const element = document.getElementById(`node-${row}-${col}`);
                if (element) {
                if (node.isStart) element.className = 'node node-start';
                else if (node.isEnd) element.className = 'node node-end';
                else if (node.isWall) element.className = 'node node-wall';
                else {
                  const weightClass = node.weight > 1 ? ` node-weight-${node.weight}` : '';
                  element.className = `node${weightClass}`;
                }
                }
            }
        }
    }

    const startNode = cleanGrid[currentStartPos.row][currentStartPos.col];
    const finishNode = cleanGrid[currentEndPos.row][currentEndPos.col];

    workerRef.current?.postMessage({
      grid: cleanGrid,
      startNode,
      finishNode,
      algorithm: currentAlgorithm,
      isInstant
    } as PathfindingRequest);
  };

  const generateRandomWalls = () => {
    if (isRunning) return;
    setIsPathFinished(false);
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
    setIsPathFinished(false);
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
          else {
            const weightClass = node.weight > 1 ? ` node-weight-${node.weight}` : '';
            element.className = `node${weightClass}`;
          }
        }
      }
    }
    setGrid(cleanGrid);
    setStatus('');
  };

  const clearBoard = () => {
    if (isRunning) return;
    setIsPathFinished(false);

    const { rows, cols, startRow, startCol, endRow, endCol } = initialDims.current;

    const initialGrid = getInitialGrid(
      rows,
      cols,
      { row: startRow, col: startCol },
      { row: endRow, col: endCol }
    );

    setGrid(initialGrid);
    setStartNodePos({ row: startRow, col: startCol });
    setEndNodePos({ row: endRow, col: endCol });
    setStatus('');

    // Clear DOM classes using the current dimensions
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const element = document.getElementById(`node-${row}-${col}`);
            if (element) {
                element.className = 'node';
            }
        }
    }
    const startNode = document.getElementById(`node-${startRow}-${startCol}`);
    if (startNode) startNode.className = 'node node-start';
    const endNode = document.getElementById(`node-${endRow}-${endCol}`);
    if (endNode) endNode.className = 'node node-end';
  };

  return (
    <div className="grid-container">
      <div className="controls">
        <div className="control-group">
          <select
              className="btn btn-select"
              value={algorithm}
              onChange={(e) => setAlgorithm(e.target.value as 'astar' | 'bidirectional')}
              disabled={isRunning}
          >
              <option value="astar">A* Search</option>
              <option value="bidirectional">Bi-directional Search</option>
          </select>
          <button onClick={() => visualizeAlgorithm(false)} disabled={isRunning} className="btn btn-visualize">
            Visualize {algorithm === 'astar' ? 'A*' : 'Bi-directional'}
          </button>
        </div>

        <div className="control-group">
          <select
              className="btn btn-select"
              value={mazeAlgorithm}
              onChange={(e) => setMazeAlgorithm(e.target.value as 'recursive-division' | 'prims')}
              disabled={isRunning}
          >
              <option value="recursive-division">Recursive Division</option>
              <option value="prims">Prim's Algorithm</option>
          </select>
          <button onClick={generateMaze} disabled={isRunning} className="btn">
            Generate Maze
          </button>
          <button onClick={generateRandomWalls} disabled={isRunning} className="btn">
            Random Walls
          </button>
        </div>

        <div className="control-group">
          <button onClick={clearPath} disabled={isRunning} className="btn">
            Clear Path
          </button>
          <button onClick={clearBoard} disabled={isRunning} className="btn">
            Clear Board
          </button>
        </div>

        <div className="control-group tool-group">
          <div className="tool-selector">
            <label className={`tool-option ${activeTool === 'wall' ? 'active' : ''}`}>
              <input
                type="radio"
                name="tool"
                value="wall"
                checked={activeTool === 'wall'}
                onChange={() => setActiveTool('wall')}
              />
              Wall
            </label>
            <label className={`tool-option ${activeTool === 'weight-5' ? 'active' : ''}`}>
              <input
                type="radio"
                name="tool"
                value="weight-5"
                checked={activeTool === 'weight-5'}
                onChange={() => setActiveTool('weight-5')}
              />
              Forest (5)
            </label>
            <label className={`tool-option ${activeTool === 'weight-10' ? 'active' : ''}`}>
              <input
                type="radio"
                name="tool"
                value="weight-10"
                checked={activeTool === 'weight-10'}
                onChange={() => setActiveTool('weight-10')}
              />
              Water (10)
            </label>
          </div>
        </div>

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
                    weight={node.weight}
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
    </div>
  );
};

export default Grid;
