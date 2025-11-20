'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { DndContext, DragEndEvent, DragStartEvent, MouseSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core';
import { Task, TaskStatus, Priority } from '@/lib/types';
import Column from './Column';
import TaskModal from './TaskModal';
import TaskCreationModal from './TaskCreationModal';
import DeleteConfirmationDialog from './DeleteConfirmationDialog';
import Background from './Background';

export default function KanbanBoard() {
  // State management
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreationModalOpen, setIsCreationModalOpen] = useState(false);
  const [creationDefaultStatus, setCreationDefaultStatus] = useState<TaskStatus>('todo');
  const [isLoading, setIsLoading] = useState(true);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{ isOpen: boolean; taskId: string; taskTitle: string }>({
    isOpen: false,
    taskId: '',
    taskTitle: '',
  });

  // Configure drag-and-drop sensors
  const mouseSensor = useSensor(MouseSensor, {
    activationConstraint: {
      distance: 10,
    },
  });

  const touchSensor = useSensor(TouchSensor, {
    activationConstraint: {
      delay: 250,
      tolerance: 5,
    },
  });

  const sensors = useSensors(mouseSensor, touchSensor);

  // Fetch tasks on component mount
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = useCallback(async () => {
    try {
      const response = await fetch('/api/tasks');
      if (!response.ok) {
        throw new Error('Failed to fetch tasks');
      }
      const data = await response.json();
      setTasks(data.tasks);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      alert('Failed to load tasks. Please refresh the page.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Task creation handler with optimistic updates
  const handleCreateTask = useCallback(async (title: string, description: string, priority: Priority, status: TaskStatus) => {
    // Create optimistic task
    const optimisticTask: Task = {
      id: `temp-${Date.now()}`,
      title,
      description,
      priority,
      status,
      position: tasks.filter(t => t.status === status).length,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      customFields: [],
    };

    // Optimistic update
    setTasks(prevTasks => [...prevTasks, optimisticTask]);

    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title, description, priority }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create task');
      }

      const data = await response.json();
      
      // If the task needs to be in a different status than default, move it
      if (status !== 'todo') {
        const tasksInStatus = tasks.filter(t => t.status === status);
        const moveResponse = await fetch(`/api/tasks/${data.task.id}/move`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            status,
            position: tasksInStatus.length,
          }),
        });

        if (!moveResponse.ok) {
          throw new Error('Failed to move task to desired column');
        }

        const moveData = await moveResponse.json();
        // Replace optimistic task with real task
        setTasks(prevTasks => prevTasks.map(t => t.id === optimisticTask.id ? moveData.task : t));
      } else {
        // Replace optimistic task with real task
        setTasks(prevTasks => prevTasks.map(t => t.id === optimisticTask.id ? data.task : t));
      }
    } catch (error) {
      console.error('Error creating task:', error);
      // Rollback: remove optimistic task
      setTasks(prevTasks => prevTasks.filter(t => t.id !== optimisticTask.id));
      alert(error instanceof Error ? error.message : 'Failed to create task. Please try again.');
    }
  }, [tasks]);

  // Open creation modal with default status
  const handleAddTask = useCallback((status: TaskStatus) => {
    setCreationDefaultStatus(status);
    setIsCreationModalOpen(true);
  }, []);

  // Task update handler with optimistic updates
  const handleUpdateTask = useCallback(async (updatedTask: Task) => {
    // Store original task for rollback
    const originalTask = tasks.find(t => t.id === updatedTask.id);
    
    if (!originalTask) return;

    // Optimistic update
    setTasks(prevTasks => prevTasks.map(t => t.id === updatedTask.id ? updatedTask : t));
    setIsModalOpen(false);
    setSelectedTask(null);

    try {
      const response = await fetch(`/api/tasks/${updatedTask.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: updatedTask.title,
          description: updatedTask.description,
          priority: updatedTask.priority,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update task');
      }

      const data = await response.json();
      // Update with server response
      setTasks(prevTasks => prevTasks.map(t => t.id === data.task.id ? data.task : t));
    } catch (error) {
      console.error('Error updating task:', error);
      // Rollback: restore original task
      setTasks(prevTasks => prevTasks.map(t => t.id === originalTask.id ? originalTask : t));
      alert('Failed to update task. Please try again.');
    }
  }, [tasks]);

  // Task delete handler - show confirmation dialog
  const handleDeleteTask = useCallback((id: string) => {
    const taskToDelete = tasks.find(t => t.id === id);
    if (!taskToDelete) return;

    setDeleteConfirmation({
      isOpen: true,
      taskId: id,
      taskTitle: taskToDelete.title,
    });
  }, [tasks]);

  // Confirm delete - actually delete the task with optimistic updates
  const handleConfirmDelete = useCallback(async () => {
    const { taskId } = deleteConfirmation;
    
    // Store original task for rollback
    const taskToDelete = tasks.find(t => t.id === taskId);
    
    if (!taskToDelete) return;

    // Optimistic update: remove task immediately
    setTasks(prevTasks => prevTasks.filter(t => t.id !== taskId));
    setDeleteConfirmation({ isOpen: false, taskId: '', taskTitle: '' });

    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete task');
      }
    } catch (error) {
      console.error('Error deleting task:', error);
      // Rollback: restore deleted task
      setTasks(prevTasks => [...prevTasks, taskToDelete].sort((a, b) => {
        if (a.status !== b.status) return 0;
        return a.position - b.position;
      }));
      alert('Failed to delete task. Please try again.');
    }
  }, [deleteConfirmation, tasks]);

  // Cancel delete - close confirmation dialog
  const handleCancelDelete = useCallback(() => {
    setDeleteConfirmation({ isOpen: false, taskId: '', taskTitle: '' });
  }, []);

  // Task click handler - open modal
  const handleTaskClick = useCallback((task: Task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  }, []);

  // Modal close handler
  const handleModalClose = useCallback(() => {
    setIsModalOpen(false);
    setSelectedTask(null);
  }, []);

  // Drag start handler
  const handleDragStart = (_event: DragStartEvent) => {
    // Optional: Add visual feedback or state updates when drag starts
  };

  // Drag end handler - move/reorder tasks with optimistic updates
  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) return;

    const taskId = active.id as string;
    const task = tasks.find(t => t.id === taskId);
    
    if (!task) return;

    // Get the destination status from the droppable
    const newStatus = over.id as TaskStatus;

    // If status hasn't changed, no need to update
    if (task.status === newStatus) return;

    // Calculate new position (add to end of column)
    const tasksInNewStatus = tasks.filter(t => t.status === newStatus);
    const newPosition = tasksInNewStatus.length;

    // Store original state for rollback
    const originalTasks = [...tasks];

    // Optimistic update: move task immediately
    const updatedTask = { ...task, status: newStatus, position: newPosition };
    setTasks(prevTasks => prevTasks.map(t => t.id === taskId ? updatedTask : t));

    try {
      const response = await fetch(`/api/tasks/${taskId}/move`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: newStatus,
          position: newPosition,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to move task');
      }
      
      // Refresh tasks to get updated positions from server
      await fetchTasks();
    } catch (error) {
      console.error('Error moving task:', error);
      // Rollback: restore original task state
      setTasks(originalTasks);
      alert('Failed to move task. Please try again.');
    }
  }, [tasks, fetchTasks]);

  // Filter tasks by status - memoized for performance
  const todoTasks = useMemo(() => {
    return tasks
      .filter(t => t.status === 'todo')
      .sort((a, b) => a.position - b.position);
  }, [tasks]);

  const inProgressTasks = useMemo(() => {
    return tasks
      .filter(t => t.status === 'in-progress')
      .sort((a, b) => a.position - b.position);
  }, [tasks]);

  const doneTasks = useMemo(() => {
    return tasks
      .filter(t => t.status === 'done')
      .sort((a, b) => a.position - b.position);
  }, [tasks]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Background />
        <div className="glass-card rounded-xl p-8 flex flex-col items-center gap-4 animate-scaleIn">
          <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin" />
          <div className="text-white text-lg font-medium">Loading tasks...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <Background />
      
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        {/* Header */}
        <div className="mb-6 sm:mb-8 animate-slideUp">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-2">
                Kanban Board
              </h1>
              <p className="text-white/60 text-sm sm:text-base">
                Manage your tasks with drag and drop
              </p>
            </div>
            <Link
              href="/stats"
              className="glass-button px-4 py-2 rounded-lg text-white text-sm font-medium hover:scale-105 active:scale-95 transition-transform"
            >
              Stats
            </Link>
          </div>
        </div>

        {/* Columns Container */}
        <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 overflow-x-auto pb-4">
          <Column
            status="todo"
            tasks={todoTasks}
            onTaskClick={handleTaskClick}
            onTaskDelete={handleDeleteTask}
            onAddTask={handleAddTask}
          />
          <Column
            status="in-progress"
            tasks={inProgressTasks}
            onTaskClick={handleTaskClick}
            onTaskDelete={handleDeleteTask}
            onAddTask={handleAddTask}
          />
          <Column
            status="done"
            tasks={doneTasks}
            onTaskClick={handleTaskClick}
            onTaskDelete={handleDeleteTask}
            onAddTask={handleAddTask}
          />
        </div>
      </DndContext>

      {/* Task Modal */}
      <TaskModal
        task={selectedTask}
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSave={handleUpdateTask}
      />

      {/* Task Creation Modal */}
      <TaskCreationModal
        isOpen={isCreationModalOpen}
        onClose={() => setIsCreationModalOpen(false)}
        onCreate={handleCreateTask}
        defaultStatus={creationDefaultStatus}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        isOpen={deleteConfirmation.isOpen}
        taskTitle={deleteConfirmation.taskTitle}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  );
}
