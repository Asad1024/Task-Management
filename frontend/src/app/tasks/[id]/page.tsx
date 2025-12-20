"use client";

import React from "react";
import { useRouter, useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from 'react-toastify';
import Link from "next/link";
import { 
  PencilIcon, 
  DocumentTextIcon,
  CalendarIcon,
  ArrowLeftIcon,
  TrashIcon,
  CheckCircleIcon,
  PlayCircleIcon,
  PauseCircleIcon
} from '@heroicons/react/24/outline';
import { taskSchema, TaskData } from "@/lib/validations";
import { TaskService, Task } from "@/services/tasks";
import Input from "@/components/Input";
import Textarea from "@/components/Textarea";
import Button from "@/components/Button";
import FullPageLoader from "@/components/FullPageLoader";
import DeleteModal from "@/components/DeleteModal";
import Loader from "@/components/Loader";
import ThemeToggle from "@/components/ThemeToggle";

export default function EditTaskPage() {
  const router = useRouter();
  const params = useParams();
  const taskId = params.id as string;

  const [task, setTask] = React.useState<Task | null>(null);
  const [error, setError] = React.useState<string>("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [isFetching, setIsFetching] = React.useState(true);
  const [deleteModal, setDeleteModal] = React.useState<{
    isOpen: boolean;
    isLoading: boolean;
  }>({ isOpen: false, isLoading: false });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
    getValues,
  } = useForm<TaskData>({
    resolver: zodResolver(taskSchema),
  });

  React.useEffect(() => {
    fetchTask();
  }, [taskId]);

  const watchedStatus = watch("status");
  React.useEffect(() => {
    const currentCompleted = getValues().completed;
    if (watchedStatus === "completed") {
      if (currentCompleted !== true) setValue("completed", true);
    } else if (watchedStatus === "pending" || watchedStatus === "in-progress") {
      if (currentCompleted !== false) setValue("completed", false);
    }
  }, [watchedStatus, setValue, getValues]);

  // Keep `status` in sync when `completed` checkbox is toggled by the user
  React.useEffect(() => {
    const subscription = watch((value) => {
      const completedVal = value.completed;
      const currentStatus = getValues().status;
      if (completedVal === true) {
        if (currentStatus !== "completed") setValue("status", "completed");
      } else if (completedVal === false) {
        if (currentStatus !== "pending") setValue("status", "pending");
      }
    });

    return () => subscription.unsubscribe();
  }, [watch, setValue]);
  const watchedCompleted = watch("completed");
  React.useEffect(() => {
    const currentStatus = getValues().status;
    if (watchedCompleted === true) {
      if (currentStatus !== "completed") setValue("status", "completed");
    } else if (watchedCompleted === false) {
      if (currentStatus !== "pending") setValue("status", "pending");
    }
  }, [watchedCompleted, setValue, getValues]);

  // toast removed

  const fetchTask = async () => {
    try {
      const taskData = await TaskService.getTask(parseInt(taskId));
      setTask(taskData);
      reset({
        title: taskData.title,
        description: taskData.description || "",
        completed: taskData.completed,
        status: taskData.status ?? (taskData.completed ? "completed" : "pending"),
        dueDate: taskData.dueDate ? new Date(taskData.dueDate).toISOString().slice(0,10) : undefined,
      });
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string }; status?: number } };
      const msg = error.response?.data?.error || "Failed to load task";
      toast.error(msg);
      setError(msg);
      
      // Redirect to login if unauthorized
      if (err.response?.status === 401) {
        router.push("/auth/login");
      } else if (err.response?.status === 404) {
        toast.error("Task not found");
        setError("Task not found");
      }
    } finally {
      setIsFetching(false);
    }
  };

  const onSubmit = async (data: TaskData) => {
    setIsLoading(true);
    setError("");

    try {
      const updatedTask = await TaskService.updateTask(parseInt(taskId), data);
      setTask(updatedTask);
      toast.success('Task updated successfully!');
      router.push("/dashboard");
      router.refresh();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string }; status?: number } };
      const msg = error.response?.data?.error || "Failed to update task";
      toast.error(msg);
      setError(msg);
      
      // Redirect to login if unauthorized
      if (error.response?.status === 401) {
        router.push("/auth/login");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = () => {
    setDeleteModal({ isOpen: true, isLoading: false });
  };

  const confirmDelete = async () => {
    setDeleteModal(prev => ({ ...prev, isLoading: true }));
    
    try {
      await TaskService.deleteTask(parseInt(taskId));
      toast.success('Task deleted successfully!');
      router.push("/dashboard");
    } catch (err) {
      toast.error('Failed to delete task');
      setDeleteModal(prev => ({ ...prev, isLoading: false }));
    }
  };

  const cancelDelete = () => {
    setDeleteModal({ isOpen: false, isLoading: false });
  };

  if (isFetching) {
    return <FullPageLoader />;
  }

  if (!task) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Task not found</p>
          <Link href="/dashboard">
            <Button>Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      {isLoading && <FullPageLoader />}
      <DeleteModal
        isOpen={deleteModal.isOpen}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        title="Delete Task"
        message={`Are you sure you want to delete "${task?.title}"? This action cannot be undone.`}
        isLoading={deleteModal.isLoading}
      />
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        {/* Header */}
        <nav className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <button
                onClick={() => router.push("/dashboard")}
                className="flex items-center text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors duration-200"
              >
                <ArrowLeftIcon className="h-5 w-5 mr-2" />
                <span className="font-medium">Back to Dashboard</span>
              </button>
              
              <div className="flex items-center">
                <ThemeToggle />
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            {/* Form Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-6">
              <div className="flex items-center">
                <div className="h-12 w-12 bg-white/20 rounded-xl flex items-center justify-center mr-4">
                  <PencilIcon className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Edit Task</h2>
                  <p className="text-blue-100 mt-1">Update your task to stay organized and productive</p>
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-400 dark:border-red-600 p-4 mx-8 mt-6">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400 dark:text-red-500" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-6">
              {/* Task Title */}
              <div>
                <label htmlFor="title" className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">
                  Task Title *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <DocumentTextIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                  </div>
                  <Input
                    id="title"
                    {...register("title")}
                    placeholder="Enter task title"
                    className="pl-10 bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 focus:bg-white dark:focus:bg-gray-600 focus:border-blue-500 focus:ring-blue-500 rounded-xl dark:text-white dark:placeholder-gray-400"
                    error={errors.title?.message}
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label htmlFor="description" className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">
                  Description
                </label>
                <Textarea
                  id="description"
                  {...register("description")}
                  placeholder="Describe your task in detail..."
                  rows={4}
                  className="bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 focus:bg-white dark:focus:bg-gray-600 focus:border-blue-500 focus:ring-blue-500 rounded-xl resize-none dark:text-white dark:placeholder-gray-400"
                  error={errors.description?.message}
                />
              </div>

              {/* Status and Completed */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">
                    Status
                  </label>
                  <div className="relative">
                    <select
                      {...register("status")}
                      className="w-full bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 focus:bg-white dark:focus:bg-gray-600 focus:border-blue-500 focus:ring-blue-500 rounded-xl px-3 py-3 text-sm appearance-none dark:text-white"
                    >
                      <option value="pending">📋 Pending</option>
                      <option value="in-progress">⏳ In Progress</option>
                      <option value="completed">✅ Completed</option>
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                      <svg className="h-5 w-5 text-gray-400 dark:text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">
                    Completion
                  </label>
                  <div className="flex items-center h-12 px-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
                    <input
                      type="checkbox"
                      id="completed"
                      {...register("completed")}
                      className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 focus:ring-2"
                    />
                    <label htmlFor="completed" className="ml-3 text-sm font-medium text-gray-700 dark:text-gray-300">
                      Mark as completed
                    </label>
                  </div>
                </div>
              </div>

              {/* Due Date */}
              <div>
                <label htmlFor="dueDate" className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">
                  Due Date
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <CalendarIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                  </div>
                  <input
                    id="dueDate"
                    type="date"
                    {...register("dueDate")}
                    className="w-full pl-10 bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 focus:bg-white dark:focus:bg-gray-600 focus:border-blue-500 focus:ring-blue-500 rounded-xl px-3 py-3 text-sm dark:text-white"
                  />
                  {errors.dueDate && (
                    <p className="text-sm text-red-600 dark:text-red-400 mt-1">{errors.dueDate.message}</p>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-6 border-t border-gray-100 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => router.push("/dashboard")}
                  className="w-full sm:w-auto px-6 py-3 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-600 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors duration-200"
                >
                  Cancel
                </button>
                
                <button
                  type="button"
                  onClick={handleDelete}
                  className="w-full sm:w-auto px-6 py-3 text-sm font-medium text-red-700 dark:text-red-400 bg-white dark:bg-gray-700 border border-red-300 dark:border-red-600 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 hover:border-red-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors duration-200 flex items-center justify-center"
                >
                  <TrashIcon className="h-4 w-4 mr-2" />
                  Delete
                </button>

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105"
                >
                  {isLoading ? (
                    <div className="flex items-center">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Updating...
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <CheckCircleIcon className="h-5 w-5 mr-2" />
                      Update Task
                    </div>
                  )}
                </Button>
              </div>
            </form>
          </div>

          {/* Help Text */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              💡 Tip: Keep your tasks updated to stay on track with your goals
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

