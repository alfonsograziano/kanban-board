'use client';

import { memo } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { Task, TaskStatus } from '@/lib/types';
import TaskCard from './TaskCard';

interface ColumnProps {
  status: TaskStatus;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onTaskDelete: (id: string) => void;
  onAddTask: (status: TaskStatus) => void;
}

// Status display labels
const statusLabels: Record<TaskStatus, string> = {
  'todo': 'To Do',
  'in-progress': 'In Progress',
  'done': 'Done',
};

function Column({ status, tasks, onTaskClick, onTaskDelete, onAddTask }: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
    data: {
      status,
    },
  });

  return (
    <div className="flex flex-col h-full min-w-[280px] sm:min-w-[320px] flex-1 animate-slideUp">
      {/* Column Header */}
      <div className="mb-4">
        <div className="flex items-center justify-between px-2">
          <div>
            <h2 className="text-white text-lg sm:text-xl font-semibold">
              {statusLabels[status]}
            </h2>
            <div className="text-white/60 text-xs sm:text-sm mt-1">
              {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
            </div>
          </div>
          <button
            onClick={() => onAddTask(status)}
            className="glass-button px-3 py-1.5 rounded-lg text-white text-sm font-medium flex items-center gap-1 hover:scale-105 active:scale-95 transition-transform"
            title="Add task"
            aria-label={`Add task to ${statusLabels[status]}`}
          >
            <span className="text-lg leading-none">+</span>
            <span className="hidden sm:inline">Add</span>
          </button>
        </div>
      </div>

      {/* Droppable Zone */}
      <div
        ref={setNodeRef}
        className={`
          glass rounded-lg p-3 sm:p-4 flex-1 min-h-[300px] sm:min-h-[400px]
          transition-all duration-300 ease-out
          ${isOver ? 'ring-2 ring-white/40 bg-white/10 scale-[1.02]' : ''}
        `}
      >
        {/* Task List */}
        {tasks.length > 0 ? (
          <div className="space-y-3">
            {tasks.map((task, index) => (
              <div
                key={task.id}
                style={{ animationDelay: `${index * 50}ms` }}
                className="animate-slideUp"
              >
                <TaskCard
                  task={task}
                  onClick={() => onTaskClick(task)}
                  onDelete={onTaskDelete}
                />
              </div>
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="flex flex-col items-center justify-center h-full text-white/40 text-sm gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-12 w-12 opacity-50"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
            <span>No tasks yet</span>
          </div>
        )}
      </div>
    </div>
  );
}

// Wrap with React.memo for performance optimization
export default memo(Column);
