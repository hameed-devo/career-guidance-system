import React from 'react';
import './ProgressBar.css';

const ProgressBar = ({ percentage, height = 20, color = '#3498db' }) => {
  return (
    <div className="progress-bar-container" style={{ height: `${height}px` }}>
      <div 
        className="progress-bar-fill" 
        style={{ 
          width: `${percentage}%`, 
          backgroundColor: color,
          height: '100%'
        }}
      >
        <span className="progress-text">{Math.round(percentage)}%</span>
      </div>
    </div>
  );
};

export default ProgressBar;