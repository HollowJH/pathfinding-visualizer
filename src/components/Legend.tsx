import React from 'react';
import './Legend.css';

const Legend: React.FC = () => {
  return (
    <div className="legend">
      <div className="legend-item">
        <div className="node-icon node-start-icon"></div>
        <span>Start Node</span>
      </div>
      <div className="legend-item">
        <div className="node-icon node-end-icon"></div>
        <span>Target Node</span>
      </div>
      <div className="legend-item">
        <div className="node-icon node-wall-icon"></div>
        <span>Wall</span>
      </div>
      <div className="legend-item">
        <div className="node-icon node-visited-icon"></div>
        <span>Visited Node</span>
      </div>
      <div className="legend-item">
        <div className="node-icon node-path-icon"></div>
        <span>Shortest Path</span>
      </div>
      <div className="legend-item">
        <div className="node-icon node-unvisited-icon"></div>
        <span>Unvisited Node</span>
      </div>
      <div className="legend-item">
        <div className="node-icon node-weight-5-icon"></div>
        <span>Forest (Cost: 5)</span>
      </div>
      <div className="legend-item">
        <div className="node-icon node-weight-10-icon"></div>
        <span>Water (Cost: 10)</span>
      </div>
    </div>
  );
};

export default Legend;
