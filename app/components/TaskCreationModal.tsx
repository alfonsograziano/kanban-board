'use client';

import { useState, FormEvent } from 'react';
import { Priority, TaskStatus } from '@/lib/types';

interface TaskCreationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (title: string, description: string, priority: Priority, status: TaskStatus) => void;
  defaultStatus?: TaskStatus;
}

export default function TaskCreationModal({ 
  isOpen, 
  onClose, 
  onCreate,
  defaultStatus = 'todo'
}: TaskCreationModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [validationError, setValidationError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    
    // Validate title - check for empty or whitespace-only
    const trimmedTitle = title.trim();
    if (!trimmedTitle || trimmedTitle.length === 0) {
      setValidationError('Title cannot be empty or contain only whitespace');
      return;
    }

    // Clear validation error and create task
    setValidationError('');
    onCreate(trimmedTitle, description, priority, defaultStatus);
    
    // Reset form
    setTitle('');
    setDescription('');
    setPriority('medium');
    onClose();
  };

  const handleClose = () => {
    // Reset form and close
    setTitle('');
    setDescription('');
    setPriority('medium');
    setValidationError('');
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn"
      onClick={handleClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      
      {/* Modal */}
      <div 
        className="glass-modal rounded-lg p-6 w-full max-w-md relative z-10 animate-scaleIn"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-white mb-1">Create New Task</h2>
          <p className="text-white/60 text-sm">Add a new task to your board</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title Field */}
          <div>
            <label htmlFor="title" className="block text-white text-sm font-medium mb-2">
              Title <span className="text-red-400">*</span>
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setValidationError('');
              }}
              className={`glass-input w-full px-4 py-2.5 rounded-lg text-white placeholder-white/40 ${validationError ? 'border-red-500 focus:border-red-500 focus:ring-red-500/30' : ''}`}
              placeholder="Enter task title"
              autoFocus
            />
            {validationError && (
              <p className="text-red-400 text-sm mt-1 animate-slideUp">{validationError}</p>
            )}
          </div>

          {/* Description Field */}
          <div>
            <label htmlFor="description" className="block text-white text-sm font-medium mb-2">
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="glass-input w-full px-4 py-2.5 rounded-lg text-white placeholder-white/40 resize-none"
              placeholder="Enter task description (optional)"
              rows={3}
            />
          </div>

          {/* Priority Selector */}
          <div>
            <label htmlFor="priority" className="block text-white text-sm font-medium mb-2">
              Priority
            </label>
            <select
              id="priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="glass-input w-full px-4 py-2.5 rounded-lg text-white cursor-pointer"
            >
              <option value="low" className="bg-gray-800">Low</option>
              <option value="medium" className="bg-gray-800">Medium</option>
              <option value="high" className="bg-gray-800">High</option>
              <option value="critical" className="bg-gray-800">Critical</option>
            </select>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 px-4 py-2.5 rounded-lg glass-button text-white font-medium hover:scale-105 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-white/30"
            >
              Create Task
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2.5 rounded-lg glass-button text-white/80 font-medium hover:text-white transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-white/30"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
