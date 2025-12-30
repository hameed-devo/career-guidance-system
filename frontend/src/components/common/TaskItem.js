import React, { useState } from 'react';
import './TaskItem.css';

const TaskItem = ({ 
  title, 
  description, 
  completed, 
  dueDate, 
  onToggle, 
  onDelete,
  showDelete = false 
}) => {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = () => {
    setIsDeleting(true);
    setTimeout(() => {
      if (onDelete) onDelete();
    }, 300);
  };

  return (
    <div className={`task-item ${completed ? 'completed' : ''} ${isDeleting ? 'deleting' : ''}`}>
      <div className="task-content" onClick={onToggle}>
        <div className="task-checkbox">
          {completed ? '✅' : '⏳'}
        </div>
        <div className="task-details">
          <h4 className="task-title">{title}</h4>
          {description && <p className="task-description">{description}</p>}
          {dueDate && (
            <div className="task-due-date">
              📅 Due: {new Date(dueDate).toLocaleDateString()}
            </div>
          )}
        </div>
      </div>
      {showDelete && (
        <button className="delete-button" onClick={handleDelete}>
          🗑️
        </button>
      )}
    </div>
  );
};

export default TaskItem;