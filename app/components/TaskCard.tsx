'use client';

import { memo } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { Task, CustomField } from '@/lib/types';

interface TaskCardProps {
  task: Task;
  onClick: () => void;
  onDelete: (id: string) => void;
}

// Priority color mapping based on design spec
const priorityColors = {
  low: 'border-blue-500',
  medium: 'border-yellow-500',
  high: 'border-orange-500',
  critical: 'border-red-500',
};

const priorityBgColors = {
  low: 'bg-blue-500/20',
  medium: 'bg-yellow-500/20',
  high: 'bg-orange-500/20',
  critical: 'bg-red-500/20',
};

function TaskCard({ task, onClick, onDelete }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: {
      task,
    },
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  // Format custom field value for display
  const formatFieldValue = (field: CustomField): string => {
    if (field.value === null || field.value === undefined) return '-';
    
    switch (field.type) {
      case 'string':
        const strValue = field.value as string;
        return strValue.length > 30 ? strValue.substring(0, 30) + '...' : strValue;
      case 'number':
        return (field.value as number).toString();
      case 'boolean':
        return field.value ? '✓' : '✗';
      case 'date':
        const date = new Date(field.value as string);
        return date.toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric', 
          year: 'numeric' 
        });
      default:
        return String(field.value);
    }
  };

  const visibleFields = (task.customFields || []).filter(field => field.visible);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        glass-card rounded-lg p-3 sm:p-4 cursor-grab active:cursor-grabbing
        transition-all duration-200
        hover:scale-[1.02] hover:brightness-110 hover:shadow-lg
        border-l-4 ${priorityColors[task.priority]}
        ${isDragging ? 'opacity-50 scale-105 rotate-2 shadow-2xl' : 'opacity-100'}
        focus-within:ring-2 focus-within:ring-white/30
      `}
      {...attributes}
      {...listeners}
    >
      <div className="flex items-start justify-between gap-3">
        {/* Task Content - clickable area */}
        <div 
          className="flex-1 min-w-0 cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
            onClick();
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onClick();
            }
          }}
        >
          <h3 className="text-white font-medium text-sm sm:text-base mb-2 truncate">
            {task.title}
          </h3>
          
          {/* Priority Badge */}
          <div className="flex items-center gap-2 mb-2">
            <span 
              className={`
                text-xs px-2 py-0.5 sm:py-1 rounded-full capitalize
                ${priorityBgColors[task.priority]}
                text-white font-medium
                transition-all duration-200
              `}
            >
              {task.priority}
            </span>
          </div>

          {/* Visible Custom Fields */}
          {visibleFields.length > 0 && (
            <div className="space-y-1 mt-2 pt-2 border-t border-white/10">
              {visibleFields.map((field) => (
                <div 
                  key={field.id}
                  className="flex items-start gap-2 text-xs"
                >
                  <span className="text-white/60 font-medium shrink-0">
                    {field.name}:
                  </span>
                  <span className="text-white/90 break-words">
                    {formatFieldValue(field)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Delete Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(task.id);
          }}
          className="
            glass-button rounded p-1.5 
            text-red-400 hover:text-red-300 hover:bg-red-500/20
            flex-shrink-0 transition-all duration-200
            focus:outline-none focus:ring-2 focus:ring-red-400/50
          "
          aria-label="Delete task"
          title="Delete task"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}

// Wrap with React.memo for performance optimization
// Only re-render if task properties, onClick, or onDelete change
export default memo(TaskCard);
