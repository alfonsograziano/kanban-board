'use client';

import { useState, useEffect } from 'react';
import { Task, Priority, CustomField, CustomFieldType } from '@/lib/types';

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
  const [titleError, setTitleError] = useState('');
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  
  // New field form state
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldType, setNewFieldType] = useState<CustomFieldType>('string');
  const [newFieldValue, setNewFieldValue] = useState<string>('');
  const [isAddingField, setIsAddingField] = useState(false);

  // Initialize form with task data when modal opens
  useEffect(() => {
    if (task && isOpen) {
      setTitle(task.title);
      setDescription(task.description);
      setPriority(task.priority);
      setCustomFields(task.customFields || []);
      setTitleError('');
      setIsAddingField(false);
      setNewFieldName('');
      setNewFieldValue('');
    }
  }, [task, isOpen]);

  // Handle close - discard changes
  const handleClose = () => {
    setTitleError('');
    setIsAddingField(false);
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

  // Add custom field
  const handleAddField = () => {
    if (!newFieldName.trim()) return;

    let parsedValue: string | number | boolean | null = null;
    
    switch (newFieldType) {
      case 'string':
        parsedValue = newFieldValue;
        break;
      case 'number':
        parsedValue = newFieldValue ? parseFloat(newFieldValue) : 0;
        break;
      case 'boolean':
        parsedValue = newFieldValue === 'true';
        break;
      case 'date':
        parsedValue = newFieldValue || new Date().toISOString();
        break;
    }

    const newField: CustomField = {
      id: `field-${Date.now()}-${Math.random()}`,
      name: newFieldName.trim(),
      type: newFieldType,
      value: parsedValue,
      isVisible: false,
    };

    setCustomFields([...customFields, newField]);
    setNewFieldName('');
    setNewFieldValue('');
    setIsAddingField(false);
  };

  // Update custom field value
  const handleUpdateField = (id: string, value: string | number | boolean) => {
    setCustomFields(customFields.map(field => 
      field.id === id ? { ...field, value } : field
    ));
  };

  // Toggle field visibility
  const handleToggleVisibility = (id: string) => {
    setCustomFields(customFields.map(field =>
      field.id === id ? { ...field, isVisible: !field.isVisible } : field
    ));
  };

  // Delete custom field
  const handleDeleteField = (id: string) => {
    setCustomFields(customFields.filter(field => field.id !== id));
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
          <div className="pt-4 border-t border-white/10">
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-white/80">
                Custom Fields
              </label>
              {!isAddingField && (
                <button
                  type="button"
                  onClick={() => setIsAddingField(true)}
                  className="text-sm text-white/60 hover:text-white transition-colors flex items-center gap-1"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Add Field
                </button>
              )}
            </div>

            {/* Existing Custom Fields */}
            {customFields.length > 0 && (
              <div className="space-y-2 mb-3">
                {customFields.map((field) => (
                  <div key={field.id} className="glass-input p-3 rounded-lg">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex-1">
                        <label className="text-xs text-white/60 mb-1 block">{field.name}</label>
                        {field.type === 'boolean' ? (
                          <select
                            value={field.value ? 'true' : 'false'}
                            onChange={(e) => handleUpdateField(field.id, e.target.value === 'true')}
                            className="glass-input w-full px-2 py-1.5 rounded text-sm text-white"
                          >
                            <option value="true">True</option>
                            <option value="false">False</option>
                          </select>
                        ) : field.type === 'date' ? (
                          <input
                            type="date"
                            value={field.value ? new Date(field.value as string).toISOString().split('T')[0] : ''}
                            onChange={(e) => handleUpdateField(field.id, e.target.value ? new Date(e.target.value).toISOString() : '')}
                            className="glass-input w-full px-2 py-1.5 rounded text-sm text-white"
                          />
                        ) : field.type === 'number' ? (
                          <input
                            type="number"
                            value={field.value as number || 0}
                            onChange={(e) => handleUpdateField(field.id, parseFloat(e.target.value) || 0)}
                            className="glass-input w-full px-2 py-1.5 rounded text-sm text-white"
                          />
                        ) : (
                          <input
                            type="text"
                            value={field.value as string || ''}
                            onChange={(e) => handleUpdateField(field.id, e.target.value)}
                            className="glass-input w-full px-2 py-1.5 rounded text-sm text-white"
                          />
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        {/* Visibility Toggle */}
                        <button
                          type="button"
                          onClick={() => handleToggleVisibility(field.id)}
                          className={`p-1.5 rounded transition-colors ${
                            field.isVisible 
                              ? 'text-blue-400 hover:text-blue-300' 
                              : 'text-white/40 hover:text-white/60'
                          }`}
                          title={field.isVisible ? 'Hide on card' : 'Show on card'}
                        >
                          {field.isVisible ? (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                            </svg>
                          )}
                        </button>
                        {/* Delete Button */}
                        <button
                          type="button"
                          onClick={() => handleDeleteField(field.id)}
                          className="p-1.5 rounded text-red-400 hover:text-red-300 transition-colors"
                          title="Delete field"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add New Field Form */}
            {isAddingField && (
              <div className="glass-input p-3 rounded-lg space-y-3">
                <div>
                  <label className="text-xs text-white/60 mb-1 block">Field Name</label>
                  <input
                    type="text"
                    value={newFieldName}
                    onChange={(e) => setNewFieldName(e.target.value)}
                    placeholder="Enter field name"
                    className="glass-input w-full px-2 py-1.5 rounded text-sm text-white placeholder-white/40"
                  />
                </div>
                <div>
                  <label className="text-xs text-white/60 mb-1 block">Field Type</label>
                  <select
                    value={newFieldType}
                    onChange={(e) => {
                      setNewFieldType(e.target.value as CustomFieldType);
                      setNewFieldValue('');
                    }}
                    className="glass-input w-full px-2 py-1.5 rounded text-sm text-white"
                  >
                    <option value="string">Text</option>
                    <option value="number">Number</option>
                    <option value="boolean">Yes/No</option>
                    <option value="date">Date</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-white/60 mb-1 block">Value</label>
                  {newFieldType === 'boolean' ? (
                    <select
                      value={newFieldValue || 'false'}
                      onChange={(e) => setNewFieldValue(e.target.value)}
                      className="glass-input w-full px-2 py-1.5 rounded text-sm text-white"
                    >
                      <option value="true">True</option>
                      <option value="false">False</option>
                    </select>
                  ) : newFieldType === 'date' ? (
                    <input
                      type="date"
                      value={newFieldValue ? new Date(newFieldValue).toISOString().split('T')[0] : ''}
                      onChange={(e) => setNewFieldValue(e.target.value ? new Date(e.target.value).toISOString() : '')}
                      className="glass-input w-full px-2 py-1.5 rounded text-sm text-white"
                    />
                  ) : newFieldType === 'number' ? (
                    <input
                      type="number"
                      value={newFieldValue}
                      onChange={(e) => setNewFieldValue(e.target.value)}
                      placeholder="Enter number"
                      className="glass-input w-full px-2 py-1.5 rounded text-sm text-white placeholder-white/40"
                    />
                  ) : (
                    <input
                      type="text"
                      value={newFieldValue}
                      onChange={(e) => setNewFieldValue(e.target.value)}
                      placeholder="Enter value"
                      className="glass-input w-full px-2 py-1.5 rounded text-sm text-white placeholder-white/40"
                    />
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleAddField}
                    className="flex-1 px-3 py-1.5 rounded bg-white/10 border border-white/20 text-white hover:bg-white/20 text-sm transition-colors"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingField(false);
                      setNewFieldName('');
                      setNewFieldValue('');
                    }}
                    className="flex-1 px-3 py-1.5 rounded glass-button text-white/80 hover:text-white text-sm transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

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
