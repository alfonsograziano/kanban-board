'use client';

import { useState, useEffect } from 'react';
import { Task, Priority, CustomField } from '@/lib/types';
import CustomFieldsManager from './CustomFieldsManager';

interface TaskModalProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: Task) => void;
}

// Priority color mapping
const priorityColors = {
  low: 'bg-blue-500/20 text-blue-300 border-blue-500/50',
  medium: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/50',
  high: 'bg-orange-500/20 text-orange-300 border-orange-500/50',
  critical: 'bg-red-500/20 text-red-300 border-red-500/50',
};

export default function TaskModal({ task, isOpen, onClose, onSave }: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [titleError, setTitleError] = useState('');

  // Initialize form with task data when modal opens
  useEffect(() => {
    if (task && isOpen) {
      setTitle(task.title);
      setDescription(task.description);
      setPriority(task.priority);
      setCustomFields(task.customFields || []);
      setTitleError('');
    }
  }, [task, isOpen]);

  // Handle close - discard changes
  const handleClose = () => {
    setTitleError('');
    onClose();
  };

  // Validate title
  const validateTitle = (value: string): boolean => {
    if (!value.trim()) {
      setTitleError('Title cannot be empty or whitespace only');
      return false;
    }
    setTitleError('');
    return true;
  };

  // Handle save
  const handleSave = () => {
    if (!task) return;
    
    if (!validateTitle(title)) {
      return;
    }

    const updatedTask: Task = {
      ...task,
      title: title.trim(),
      description: description.trim(),
      priority,
      customFields,
      updatedAt: new Date().toISOString(),
    };

    onSave(updatedTask);
    handleClose();
  };

  // Format timestamp for display
  const formatTimestamp = (isoString: string): string => {
    const date = new Date(isoString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  // Don't render if not open or no task
  if (!isOpen || !task) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn"
      onClick={handleClose}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Modal */}
      <div
        className="glass-modal rounded-xl p-4 sm:p-6 w-full max-w-2xl relative z-10 animate-scaleIn max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-4 sm:mb-6">
          <h2 className="text-xl sm:text-2xl font-semibold text-white">Edit Task</h2>
          <button
            onClick={handleClose}
            className="text-white/60 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-white/30 rounded p-1"
            aria-label="Close modal"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Form */}
        <div className="space-y-5">
          {/* Title Field */}
          <div>
            <label htmlFor="task-title" className="block text-sm font-medium text-white/80 mb-2">
              Title <span className="text-red-400">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (titleError) validateTitle(e.target.value);
              }}
              onBlur={() => validateTitle(title)}
              className={`
                glass-input w-full px-4 py-2.5 rounded-lg
                ${titleError ? 'border-red-500 focus:border-red-500 focus:ring-red-500/30' : ''}
                text-white placeholder-white/40
                transition-all
              `}
              placeholder="Enter task title"
            />
            {titleError && (
              <p className="mt-1 text-sm text-red-400">{titleError}</p>
            )}
          </div>

          {/* Description Field */}
          <div>
            <label htmlFor="task-description" className="block text-sm font-medium text-white/80 mb-2">
              Description
            </label>
            <textarea
              id="task-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="
                glass-input w-full px-4 py-2.5 rounded-lg
                text-white placeholder-white/40
                resize-none
              "
              placeholder="Enter task description (optional)"
            />
          </div>

          {/* Priority Field */}
          <div>
            <label htmlFor="task-priority" className="block text-sm font-medium text-white/80 mb-2">
              Priority
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(['low', 'medium', 'high', 'critical'] as Priority[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`
                    px-3 sm:px-4 py-2 rounded-lg capitalize text-sm sm:text-base
                    border transition-all duration-200
                    focus:outline-none focus:ring-2 focus:ring-white/30
                    ${priority === p 
                      ? `${priorityColors[p]} scale-105` 
                      : 'bg-white/5 text-white/60 border-white/20 hover:bg-white/10 hover:border-white/30'
                    }
                  `}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Fields */}
          <CustomFieldsManager
            fields={customFields}
            onChange={setCustomFields}
          />

          {/* Timestamps */}
          <div className="pt-4 border-t border-white/10">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-sm">
              <div>
                <span className="text-white/60">Created:</span>
                <p className="text-white mt-1">{formatTimestamp(task.createdAt)}</p>
              </div>
              <div>
                <span className="text-white/60">Last Modified:</span>
                <p className="text-white mt-1">{formatTimestamp(task.updatedAt)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row justify-end gap-3 mt-6">
          <button
            onClick={handleClose}
            className="
              px-6 py-2.5 rounded-lg
              glass-button text-white/80 hover:text-white
              font-medium
              focus:outline-none focus:ring-2 focus:ring-white/30
            "
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="
              px-6 py-2.5 rounded-lg
              bg-white/10 border border-white/20
              text-white hover:bg-white/20 hover:scale-105
              font-medium transition-all duration-200
              focus:outline-none focus:ring-2 focus:ring-white/30
            "
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
