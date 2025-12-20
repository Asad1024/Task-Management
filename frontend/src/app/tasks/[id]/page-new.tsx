"use client";

import React from "react";
import { useRouter, useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from 'react-toastify';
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
    if (watchedStatus === "completed" && !currentCompleted) {
      setValue("completed", true);
    } else if (watchedStatus !== "completed" && currentCompleted) {
      setValue("completed", false);
    }
  }, [watchedStatus, setValue, getValues]);

  const fetchTask = async () => {
    try {
      setIsFetching(true);
      setError("");
      const fetchedTask = await TaskService.getTask(parseInt(taskId));
      setTask(fetchedTask);
      
      reset({
        title: fetchedTask.title,
        description: fetchedTask.description || "",
        dueDate: fetchedTask.dueDate || new Date().toISOString().split('T')[0],
        completed: fetchedTask.completed,
        status: fetchedTask.status || "pending",
      });
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string }; status?: number } };
      const msg = error.response?.data?.error || "Failed to load task";
      setError(msg);
      console.error(err);
      if (error.response?.status === 401) {
        router.push("/auth/login");
      } else if (error.response?.status === 404) {
        router.push("/dashboard");
      }
    } finally {
      setIsFetching(false);
    }
  };

  const onSubmit = async (data: TaskData) => {
    try {
      setIsLoading(true);
      await TaskService.updateTask(parseInt(taskId), data);
      toast.success('Task updated successfully! 🎉');
      router.push("/dashboard");
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { error?: string } } }).response?.data?.error || "Failed to update task";
      toast.error(message);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    setDeleteModal(prev => ({ ...prev, isLoading: true }));
    
    try {
      await TaskService.deleteTask(parseInt(taskId));
      toast.success('Task deleted successfully!');
      setDeleteModal({ isOpen: false, isLoading: false });
      router.push("/dashboard");
    } catch (err) {
      toast.error('Failed to delete task');
      console.error(err);
      setDeleteModal(prev => ({ ...prev, isLoading: false }));
    }
  };

  const handleBack = () => {
    router.push("/dashboard");
  };

  if (isFetching) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
        <Loader />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full mx-4">
          <div className="text-center">
            <div className="h-16 w-16 bg-red-100 rounded-full mx-auto mb-4 flex items-center justify-center">
              <span className="text-red-600 text-2xl">⚠️</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Task</h3>
            <p className="text-gray-600 mb-6">{error}</p>
            <Button
              onClick={handleBack}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
            >
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircleIcon className="h-5 w-5" />;
      case "in-progress":
        return <PlayCircleIcon className="h-5 w-5" />;
      case "pending":
        return <PauseCircleIcon className="h-5 w-5" />;
      default:
        return <PauseCircleIcon className="h-5 w-5" />;
    }
  };

  return (
    <>
      {isLoading && <FullPageLoader />}
      <DeleteModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, isLoading: false })}
        onConfirm={handleDelete}
        title="Delete Task"
        message={`Are you sure you want to delete "${task?.title}"? This action cannot be undone.`}
        isLoading={deleteModal.isLoading}
      />
      
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        {/* Header */}
        <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-40">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <button
                onClick={handleBack}
                className="flex items-center text-gray-600 hover:text-gray-900 transition-colors duration-200"
              >
                <ArrowLeftIcon className="h-5 w-5 mr-2" />
                <span className="font-medium">Back to Dashboard</span>
              </button>
              
              <div className="flex items-center">
                <div className="h-8 w-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center mr-3">
                  <PencilIcon className="h-5 w-5 text-white" />
                </div>
                <h1 className="text-xl font-bold text-gray-900">
                  Edit Task
                </h1>
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
            {/* Form Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="h-12 w-12 bg-white/20 rounded-xl flex items-center justify-center mr-4">
                    <DocumentTextIcon className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">Edit Task</h2>
                    <p className="text-blue-100 mt-1">Update your task details</p>
                  </div>
                </div>
                <button
                  onClick={() => setDeleteModal({ isOpen: true, isLoading: false })}
                  className="p-2 bg-red-500 hover:bg-red-600 rounded-xl transition-colors duration-200"
                  title="Delete Task"
                >
                  <TrashIcon className="h-5 w-5 text-white" />
                </button>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-6">
              {/* Task Title */}
              <div>
                <label htmlFor="title" className="block text-sm font-semibold text-gray-900 mb-3">
                  Task Title *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <DocumentTextIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <Input
                    id="title"
                    {...register("title")}
                    placeholder="Enter task title"
                    className="pl-10 bg-gray-50 border-gray-200 focus:bg-white focus:border-blue-500 focus:ring-blue-500 rounded-xl"
                    error={errors.title?.message}
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label htmlFor="description" className="block text-sm font-semibold text-gray-900 mb-3">
                  Description *
                </label>
                <Textarea
                  id="description"
                  {...register("description")}
                  placeholder="Describe your task in detail..."
                  rows={4}
                  className="bg-gray-50 border-gray-200 focus:bg-white focus:border-blue-500 focus:ring-blue-500 rounded-xl resize-none"
                  error={errors.description?.message}
                />
              </div>

              {/* Due Date */}
              <div>
                <label htmlFor="dueDate" className="block text-sm font-semibold text-gray-900 mb-3">
                  Due Date *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <CalendarIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <Input
                    id="dueDate"
                    type="date"
                    {...register("dueDate")}
                    className="pl-10 bg-gray-50 border-gray-200 focus:bg-white focus:border-blue-500 focus:ring-blue-500 rounded-xl"
                    error={errors.dueDate?.message}
                  />
                </div>
              </div>

              {/* Status */}
              <div>
                <label htmlFor="status" className="block text-sm font-semibold text-gray-900 mb-3">
                  Status
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    {getStatusIcon(watchedStatus || "pending")}
                  </div>
                  <select
                    id="status"
                    {...register("status")}
                    className="w-full pl-10 pr-10 py-3 text-base border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="pending">📋 Pending</option>
                    <option value="in-progress">⚡ In Progress</option>
                    <option value="completed">✅ Completed</option>
                  </select>
                </div>
              </div>

              {/* Completion Checkbox */}
              <div className="flex items-center p-4 bg-gray-50 rounded-xl">
                <input
                  id="completed"
                  type="checkbox"
                  {...register("completed")}
                  className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="completed" className="ml-3 text-sm font-medium text-gray-900">
                  Mark as completed
                </label>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleBack}
                  className="px-6 py-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors duration-200"
                >
                  Cancel
                </button>
                
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105"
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
                      <PencilIcon className="h-5 w-5 mr-2" />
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
              💡 Tip: Status changes automatically update completion state
            </p>
          </div>
        </div>
      </div>
    </>
  );
}