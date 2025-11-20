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
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [titleError, setTitleError] = useState('');
  const [customFieldErrors, setCustomFieldErrors] = useState<Record<string, string>>({});
  const [editingFieldId, setEditingFieldId] = useState<string | null>(null);

  // Initialize form with task data when modal opens
  useEffect(() => {
    if (task && isOpen) {
      setTitle(task.title);
      setDescription(task.description);
      setPriority(task.priority);
      setCustomFields(task.customFields || []);
      setTitleError('');
      setEditingFieldId(null);
    }
  }, [task, isOpen]);

  // Handle close - discard changes
  const handleClose = () => {
    setTitleError('');
    setCustomFieldErrors({});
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

  // Validate custom fields
  const validateCustomFields = (): boolean => {
    const errors: Record<string, string> = {};
    const fieldNames = new Set<string>();

    for (const field of customFields) {
      // Validate field name
      if (!field.name || field.name.trim().length === 0) {
        errors[field.id] = 'Field name is required';
        continue;
      }

      // Check for duplicate names (case-insensitive)
      const normalizedName = field.name.trim().toLowerCase();
      if (fieldNames.has(normalizedName)) {
        errors[field.id] = 'Duplicate field name';
      }
      fieldNames.add(normalizedName);
    }

    setCustomFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle save
  const handleSave = () => {
    if (!task) return;
    
    if (!validateTitle(title)) {
      return;
    }

    if (!validateCustomFields()) {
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

  // Custom field handlers
  const addCustomField = () => {
    const newField: CustomField = {
      id: `field_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: '',
      type: 'string',
      value: null,
      visible: false,
    };
    setCustomFields([...customFields, newField]);
    setEditingFieldId(newField.id);
  };

  const updateCustomField = (id: string, updates: Partial<CustomField>) => {
    setCustomFields(customFields.map(field => 
      field.id === id ? { ...field, ...updates } : field
    ));
    // Clear error for this field when it's updated
    if (customFieldErrors[id]) {
      setCustomFieldErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[id];
        return newErrors;
      });
    }
  };

  const deleteCustomField = (id: string) => {
    setCustomFields(customFields.filter(field => field.id !== id));
    if (editingFieldId === id) {
      setEditingFieldId(null);
    }
    // Clear error for this field
    if (customFieldErrors[id]) {
      setCustomFieldErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[id];
        return newErrors;
      });
    }
  };

  const toggleFieldVisibility = (id: string) => {
    setCustomFields(customFields.map(field =>
      field.id === id ? { ...field, visible: !field.visible } : field
    ));
  };

  const renderCustomFieldInput = (field: CustomField) => {
    switch (field.type) {
      case 'string':
        return (
          <input
            type="text"
            value={field.value as string || ''}
            onChange={(e) => updateCustomField(field.id, { value: e.target.value })}
            className="glass-input flex-1 px-3 py-2 rounded-lg text-white placeholder-white/40 text-sm"
            placeholder="Enter value"
          />
        );
      case 'number':
        return (
          <input
            type="number"
            value={field.value as number || ''}
            onChange={(e) => updateCustomField(field.id, { value: e.target.value ? parseFloat(e.target.value) : null })}
            className="glass-input flex-1 px-3 py-2 rounded-lg text-white placeholder-white/40 text-sm"
            placeholder="Enter number"
          />
        );
      case 'boolean':
        return (
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={field.value as boolean || false}
              onChange={(e) => updateCustomField(field.id, { value: e.target.checked })}
              className="w-5 h-5 rounded bg-white/10 border border-white/20 text-white focus:ring-2 focus:ring-white/30"
            />
            <span className="text-sm text-white/60">
              {field.value ? 'Yes' : 'No'}
            </span>
          </label>
        );
      case 'date':
        return (
          <input
            type="date"
            value={field.value ? new Date(field.value as string).toISOString().split('T')[0] : ''}
            onChange={(e) => updateCustomField(field.id, { value: e.target.value ? new Date(e.target.value).toISOString() : null })}
            className="glass-input flex-1 px-3 py-2 rounded-lg text-white text-sm"
          />
        );
    }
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

          {/* Custom Fields Section */}
          <div className="pt-4 border-t border-white/10">
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-white/80">
                Custom Fields
              </label>
              <button
                type="button"
                onClick={addCustomField}
                className="
                  px-3 py-1.5 rounded-lg text-sm
                  bg-white/10 border border-white/20
                  text-white hover:bg-white/20
                  transition-all duration-200
                  focus:outline-none focus:ring-2 focus:ring-white/30
                "
              >
                + Add Field
              </button>
            </div>

            {customFields.length === 0 ? (
              <p className="text-sm text-white/40 text-center py-4">
                No custom fields yet. Click &quot;Add Field&quot; to create one.
              </p>
            ) : (
              <div className="space-y-3">
                {customFields.map((field) => (
                  <div
                    key={field.id}
                    className="glass-card p-3 rounded-lg space-y-2"
                  >
                    <div className="flex items-start gap-2">
                      {/* Field Name */}
                      <div className="flex-1">
                        <input
                          type="text"
                          value={field.name}
                          onChange={(e) => updateCustomField(field.id, { name: e.target.value })}
                          className={`
                            glass-input w-full px-3 py-2 rounded-lg text-white placeholder-white/40 text-sm font-medium
                            ${customFieldErrors[field.id] ? 'border-red-500 focus:border-red-500' : ''}
                          `}
                          placeholder="Field name"
                        />
                        {customFieldErrors[field.id] && (
                          <p className="mt-1 text-xs text-red-400">
                            {customFieldErrors[field.id]}
                          </p>
                        )}
                      </div>

                      {/* Type Selector */}
                      <select
                        value={field.type}
                        onChange={(e) => updateCustomField(field.id, { 
                          type: e.target.value as CustomFieldType,
                          value: null // Reset value when type changes
                        })}
                        className="glass-input px-3 py-2 rounded-lg text-white text-sm"
                      >
                        <option value="string">Text</option>
                        <option value="number">Number</option>
                        <option value="boolean">Yes/No</option>
                        <option value="date">Date</option>
                      </select>

                      {/* Visibility Toggle */}
                      <button
                        type="button"
                        onClick={() => toggleFieldVisibility(field.id)}
                        className={`
                          p-2 rounded-lg transition-all duration-200
                          focus:outline-none focus:ring-2 focus:ring-white/30
                          ${field.visible 
                            ? 'bg-white/20 text-white hover:bg-white/30' 
                            : 'bg-white/5 text-white/40 hover:bg-white/10'
                          }
                        `}
                        title={field.visible ? 'Hide on card' : 'Show on card'}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          {field.visible ? (
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                            />
                          ) : (
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                            />
                          )}
                        </svg>
                      </button>

                      {/* Delete Button */}
                      <button
                        type="button"
                        onClick={() => deleteCustomField(field.id)}
                        className="
                          p-2 rounded-lg
                          bg-red-500/10 text-red-400 hover:bg-red-500/20
                          transition-all duration-200
                          focus:outline-none focus:ring-2 focus:ring-red-500/30
                        "
                        title="Delete field"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5"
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

                    {/* Value Input */}
                    <div className="flex items-center gap-2">
                      {renderCustomFieldInput(field)}
                    </div>
                  </div>
                ))}
              </div>
            )}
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
