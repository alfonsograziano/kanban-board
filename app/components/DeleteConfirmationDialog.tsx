'use client';

import { useState } from 'react';

interface DeleteConfirmationDialogProps {
  isOpen: boolean;
  taskTitle: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function DeleteConfirmationDialog({
  isOpen,
  taskTitle,
  onConfirm,
  onCancel,
}: DeleteConfirmationDialogProps) {
  const [isShaking, setIsShaking] = useState(false);

  if (!isOpen) return null;

  const handleCancel = () => {
    setIsShaking(true);
    setTimeout(() => {
      setIsShaking(false);
      onCancel();
    }, 500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn"
      onClick={handleCancel}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Dialog */}
      <div
        className={`glass-modal rounded-xl p-6 max-w-md w-full relative z-10 animate-scaleIn ${isShaking ? 'animate-shake' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Icon */}
        <div className="flex justify-center mb-4">
          <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6 text-red-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
        </div>

        {/* Title */}
        <h2 className="text-xl font-semibold text-white text-center mb-2">
          Delete Task
        </h2>

        {/* Message */}
        <p className="text-white/70 text-center mb-6">
          Are you sure you want to delete{' '}
          <span className="text-white font-medium">"{taskTitle}"</span>? This
          action cannot be undone.
        </p>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleCancel}
            className="
              flex-1 glass-button rounded-lg px-4 py-2.5
              text-white font-medium
              hover:brightness-110 transition-all duration-200
              focus:outline-none focus:ring-2 focus:ring-white/30
            "
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="
              flex-1 rounded-lg px-4 py-2.5
              bg-red-500/80 hover:bg-red-500 hover:scale-105
              text-white font-medium
              transition-all duration-200
              focus:outline-none focus:ring-2 focus:ring-red-400/50
            "
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
