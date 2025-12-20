"use client";

import React from "react";
import { Task } from "@/services/tasks";
import { 
  PencilIcon, 
  TrashIcon, 
  CheckCircleIcon, 
  ClockIcon,
  PlayCircleIcon,
  PauseCircleIcon,
  CalendarIcon
} from '@heroicons/react/24/outline';

interface TaskCardProps {
  task: Task;
  onDelete: (id: number) => void;
  onToggleComplete: (id: number, completed: boolean) => void;
  onStatusChange: (id: number, status: "pending" | "in-progress" | "completed") => void;
  onEdit: (id: number) => void;
}

export default function TaskCard({
  task,
  onDelete,
  onToggleComplete,
  onStatusChange,
  onEdit,
}: TaskCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400 border-green-200 dark:border-green-700";
      case "in-progress":
        return "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400 border-yellow-200 dark:border-yellow-700";
      case "pending":
        return "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-600";
      default:
        return "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-600";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircleIcon className="h-4 w-4" />;
      case "in-progress":
        return <PlayCircleIcon className="h-4 w-4" />;
      case "pending":
        return <PauseCircleIcon className="h-4 w-4" />;
      default:
        return <ClockIcon className="h-4 w-4" />;
    }
  };

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return "No due date";
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const isOverdue = (dateString: string | null | undefined) => {
    if (!dateString || task.completed) return false;
    const dueDate = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dueDate.setHours(0, 0, 0, 0);
    return dueDate < today;
  };

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-xl border-2 p-6 shadow-sm hover:shadow-md transition-all duration-200 transform hover:scale-[1.02] ${task.completed ? 'border-green-200 dark:border-green-700' : 'border-gray-200 dark:border-gray-700'} ${task.completed ? 'opacity-90' : ''}`}>
      {/* Header with title and completion checkbox */}
      <div className="flex items-start justify-between mb-3">
        <h3 className={`text-lg font-semibold flex-grow mr-3 leading-tight ${task.completed ? 'line-through text-gray-500 dark:text-gray-500' : 'text-gray-900 dark:text-white'}`}>
          {task.title}
        </h3>
        <div className="flex-shrink-0">
          <button
            onClick={() => onToggleComplete(task.id, !task.completed)}
            className={`p-1 rounded-full transition-colors duration-200 ${
              task.completed 
                ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50' 
                : 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600 hover:text-gray-600 dark:hover:text-gray-400'
            }`}
            title={task.completed ? 'Mark as incomplete' : 'Mark as completed'}
          >
            <CheckCircleIcon className="h-6 w-6" />
          </button>
        </div>
      </div>

      {/* Description */}
      {task.description && (
        <p className={`text-sm mb-4 leading-relaxed ${task.completed ? 'text-gray-400 dark:text-gray-500' : 'text-gray-600 dark:text-gray-300'}`}>
          {task.description}
        </p>
      )}

      {/* Status Badge */}
      <div className="flex items-center justify-between mb-4">
        <span
          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(task.status)}`}
        >
          {getStatusIcon(task.status)}
          <span className="ml-1.5 capitalize">{task.status.replace('-', ' ')}</span>
        </span>
        
        {/* Due Date */}
        <div className={`flex items-center text-xs ${
          isOverdue(task.dueDate) 
            ? 'text-red-600 dark:text-red-400' 
            : task.completed 
              ? 'text-gray-400 dark:text-gray-500' 
              : 'text-gray-500 dark:text-gray-400'
        }`}>
          <CalendarIcon className="h-3 w-3 mr-1" />
          <span>{formatDate(task.dueDate)}</span>
          {isOverdue(task.dueDate) && (
            <span className="ml-1 text-red-500 dark:text-red-400 font-medium">• Overdue</span>
          )}
        </div>
      </div>

      {/* Status Selector */}
      <div className="mb-4">
        <select
          value={task.status}
          onChange={(e) =>
            onStatusChange(
              task.id,
              e.target.value as "pending" | "in-progress" | "completed"
            )
          }
          className="w-full text-sm border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 dark:text-white"
        >
          <option value="pending">📋 Pending</option>
          <option value="in-progress">⚡ In Progress</option>
          <option value="completed">✅ Completed</option>
        </select>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end space-x-2">
        <button
          onClick={() => onEdit(task.id)}
          className="inline-flex items-center px-3 py-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors duration-200"
        >
          <PencilIcon className="h-4 w-4 mr-1" />
          Edit
        </button>
        <button
          onClick={() => onDelete(task.id)}
          className="inline-flex items-center px-3 py-2 text-sm font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors duration-200"
        >
          <TrashIcon className="h-4 w-4 mr-1" />
          Delete
        </button>
      </div>
    </div>
  );
}