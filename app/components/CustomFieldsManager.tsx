'use client';

import { useState } from 'react';
import { CustomField, CustomFieldType } from '@/lib/types';

interface CustomFieldsManagerProps {
  fields: CustomField[];
  onChange: (fields: CustomField[]) => void;
}

// Simple UUID generator for browser
const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

export default function CustomFieldsManager({ fields, onChange }: CustomFieldsManagerProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldType, setNewFieldType] = useState<CustomFieldType>('string');
  const [newFieldValue, setNewFieldValue] = useState<string | number | boolean>('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editValue, setEditValue] = useState<string | number | boolean>('');

  // Handle adding a new field
  const handleAddField = () => {
    if (!newFieldName.trim()) return;

    let value: string | number | boolean = newFieldValue;
    
    // Convert value based on type
    if (newFieldType === 'number') {
      value = Number(newFieldValue) || 0;
    } else if (newFieldType === 'boolean') {
      value = newFieldValue === 'true' || newFieldValue === true;
    } else if (newFieldType === 'date') {
      value = newFieldValue ? new Date(newFieldValue as string).toISOString() : new Date().toISOString();
    }

    const newField: CustomField = {
      id: generateUUID(),
      name: newFieldName.trim(),
      type: newFieldType,
      value,
      visibleOnCard: false,
    };

    onChange([...fields, newField]);
    
    // Reset form
    setNewFieldName('');
    setNewFieldValue('');
    setNewFieldType('string');
    setIsAdding(false);
  };

  // Handle deleting a field
  const handleDeleteField = (id: string) => {
    onChange(fields.filter(f => f.id !== id));
  };

  // Handle toggling visibility
  const handleToggleVisibility = (id: string) => {
    onChange(fields.map(f => 
      f.id === id ? { ...f, visibleOnCard: !f.visibleOnCard } : f
    ));
  };

  // Start editing a field
  const handleStartEdit = (field: CustomField) => {
    setEditingId(field.id);
    setEditName(field.name);
    setEditValue(field.value);
  };

  // Save edited field
  const handleSaveEdit = (id: string, type: CustomFieldType) => {
    if (!editName.trim()) return;

    let value: string | number | boolean = editValue;
    
    // Convert value based on type
    if (type === 'number') {
      value = Number(editValue) || 0;
    } else if (type === 'boolean') {
      value = editValue === 'true' || editValue === true;
    }

    onChange(fields.map(f => 
      f.id === id ? { ...f, name: editName.trim(), value } : f
    ));
    
    setEditingId(null);
    setEditName('');
    setEditValue('');
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingId(null);
    setEditName('');
    setEditValue('');
  };

  // Render value input based on type
  const renderValueInput = (
    type: CustomFieldType,
    value: string | number | boolean,
    onChange: (value: string | number | boolean) => void,
    isEdit = false
  ) => {
    switch (type) {
      case 'string':
        return (
          <input
            type="text"
            value={value as string}
            onChange={(e) => onChange(e.target.value)}
            className="glass-input px-3 py-2 rounded-lg text-white text-sm flex-1"
            placeholder="Enter value"
          />
        );
      case 'number':
        return (
          <input
            type="number"
            value={value as number}
            onChange={(e) => onChange(e.target.value)}
            className="glass-input px-3 py-2 rounded-lg text-white text-sm flex-1"
            placeholder="Enter number"
          />
        );
      case 'boolean':
        return (
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={value as boolean}
              onChange={(e) => onChange(e.target.checked)}
              className="w-4 h-4 rounded border-white/20 bg-white/5 text-white focus:ring-white/30"
            />
            <span className="text-white/80 text-sm">
              {value ? 'True' : 'False'}
            </span>
          </label>
        );
      case 'date':
        const dateValue = value ? new Date(value as string).toISOString().split('T')[0] : '';
        return (
          <input
            type="date"
            value={dateValue}
            onChange={(e) => onChange(e.target.value ? new Date(e.target.value).toISOString() : '')}
            className="glass-input px-3 py-2 rounded-lg text-white text-sm flex-1"
          />
        );
      default:
        return null;
    }
  };

  // Format value for display
  const formatValue = (field: CustomField): string => {
    switch (field.type) {
      case 'boolean':
        return field.value ? '✓' : '✗';
      case 'date':
        return new Date(field.value as string).toLocaleDateString();
      case 'number':
        return (field.value as number).toLocaleString();
      default:
        return String(field.value);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-white/80">
          Custom Fields
        </label>
        {!isAdding && (
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            className="text-xs px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-all"
          >
            + Add Field
          </button>
        )}
      </div>

      {/* Existing fields */}
      <div className="space-y-2">
        {fields.map((field) => (
          <div
            key={field.id}
            className="glass rounded-lg p-3 space-y-2"
          >
            {editingId === field.id ? (
              // Edit mode
              <div className="space-y-2">
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="glass-input px-3 py-2 rounded-lg text-white text-sm w-full"
                  placeholder="Field name"
                />
                <div className="flex items-center gap-2">
                  {renderValueInput(field.type, editValue, setEditValue, true)}
                  <button
                    type="button"
                    onClick={() => handleSaveEdit(field.id, field.type)}
                    className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs transition-all"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 text-xs transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              // Display mode
              <div className="flex items-center justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-white/60 text-sm font-medium">{field.name}:</span>
                    <span className="text-white text-sm">{formatValue(field)}</span>
                    <span className="text-white/40 text-xs px-2 py-0.5 rounded bg-white/5">
                      {field.type}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {/* Visibility toggle */}
                  <button
                    type="button"
                    onClick={() => handleToggleVisibility(field.id)}
                    className={`p-1.5 rounded transition-all ${
                      field.visibleOnCard 
                        ? 'text-blue-400 hover:text-blue-300 bg-blue-500/20' 
                        : 'text-white/40 hover:text-white/60 bg-white/5'
                    }`}
                    title={field.visibleOnCard ? 'Visible on card' : 'Hidden on card'}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      {field.visibleOnCard ? (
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
                  {/* Edit button */}
                  <button
                    type="button"
                    onClick={() => handleStartEdit(field)}
                    className="p-1.5 rounded text-white/60 hover:text-white hover:bg-white/10 transition-all"
                    title="Edit field"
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
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                      />
                    </svg>
                  </button>
                  {/* Delete button */}
                  <button
                    type="button"
                    onClick={() => handleDeleteField(field.id)}
                    className="p-1.5 rounded text-red-400 hover:text-red-300 hover:bg-red-500/20 transition-all"
                    title="Delete field"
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
            )}
          </div>
        ))}
      </div>

      {/* Add new field form */}
      {isAdding && (
        <div className="glass rounded-lg p-3 space-y-3 border border-white/20">
          <input
            type="text"
            value={newFieldName}
            onChange={(e) => setNewFieldName(e.target.value)}
            className="glass-input px-3 py-2 rounded-lg text-white text-sm w-full"
            placeholder="Field name"
            autoFocus
          />
          
          <div className="flex gap-2">
            <select
              value={newFieldType}
              onChange={(e) => {
                setNewFieldType(e.target.value as CustomFieldType);
                // Reset value when type changes
                if (e.target.value === 'boolean') {
                  setNewFieldValue(false);
                } else if (e.target.value === 'number') {
                  setNewFieldValue(0);
                } else if (e.target.value === 'date') {
                  setNewFieldValue(new Date().toISOString());
                } else {
                  setNewFieldValue('');
                }
              }}
              className="glass-input px-3 py-2 rounded-lg text-white text-sm"
            >
              <option value="string">Text</option>
              <option value="number">Number</option>
              <option value="boolean">Yes/No</option>
              <option value="date">Date</option>
            </select>
            
            {renderValueInput(newFieldType, newFieldValue, setNewFieldValue)}
          </div>

          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setNewFieldName('');
                setNewFieldValue('');
                setNewFieldType('string');
              }}
              className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 text-sm transition-all"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAddField}
              disabled={!newFieldName.trim()}
              className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add Field
            </button>
          </div>
        </div>
      )}

      {fields.length === 0 && !isAdding && (
        <p className="text-white/40 text-sm text-center py-2">
          No custom fields yet
        </p>
      )}
    </div>
  );
}

