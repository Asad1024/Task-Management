"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { toast } from 'react-toastify';
import { 
  PlusIcon, 
  UserCircleIcon, 
  ArrowRightOnRectangleIcon,
  CheckBadgeIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  Bars3Icon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { 
  CheckCircleIcon, 
  PlayCircleIcon, 
  PauseCircleIcon 
} from '@heroicons/react/24/solid';
import TaskCard from "@/components/TaskCard";
import Loader from "@/components/Loader";
import FullPageLoader from "@/components/FullPageLoader";
import DeleteModal from "@/components/DeleteModal";
import ThemeToggle from "@/components/ThemeToggle";
import { TaskService, Task } from "@/services/tasks";
import { AuthService } from "@/services/auth";

export default function DashboardPage() {
  const router = useRouter();
  const [tasks, setTasks] = React.useState<Task[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isLogoutLoading, setIsLogoutLoading] = React.useState(false);
  const [isCreating, setIsCreating] = React.useState(false);
  const [isEditing, setIsEditing] = React.useState(false);
  const [currentUser, setCurrentUser] = React.useState<{ id: number; email: string; name: string } | null>(null);
  const [error, setError] = React.useState<string>("");
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [deleteModal, setDeleteModal] = React.useState<{
    isOpen: boolean;
    taskId: number | null;
    taskTitle: string;
    isLoading: boolean;
  }>({ isOpen: false, taskId: null, taskTitle: '', isLoading: false });

  React.useEffect(() => {
    fetchTasks();
    // Load current user data
    const user = AuthService.getCurrentUser();
    setCurrentUser(user);
  }, []);

  const fetchTasks = async () => {
    try {
      const fetchedTasks = await TaskService.getTasks();
      setTasks(fetchedTasks);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string }; status?: number } };
      const msg = error.response?.data?.error || "Failed to load tasks";
      setError(msg);
      if (error.response?.status === 401) {
        router.push("/auth/login");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = (id: number) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    setDeleteModal({
      isOpen: true,
      taskId: id,
      taskTitle: task.title,
      isLoading: false
    });
  };

  const confirmDelete = async () => {
    if (!deleteModal.taskId) return;
    
    setDeleteModal(prev => ({ ...prev, isLoading: true }));
    
    try {
      await TaskService.deleteTask(deleteModal.taskId);
      setTasks(tasks.filter((task) => task.id !== deleteModal.taskId));
      toast.success('Task deleted successfully!');
      setDeleteModal({ isOpen: false, taskId: null, taskTitle: '', isLoading: false });
    } catch (err) {
      toast.error('Failed to delete task');
      setDeleteModal(prev => ({ ...prev, isLoading: false }));
    }
  };

  const cancelDelete = () => {
    setDeleteModal({ isOpen: false, taskId: null, taskTitle: '', isLoading: false });
  };

  const handleToggleComplete = async (id: number, completed: boolean) => {
    try {
      const task = tasks.find(t => t.id === id);
      if (!task) return;

      const updatedTask = await TaskService.updateTask(id, {
        title: task.title,
        description: task.description || "",
        dueDate: task.dueDate || new Date().toISOString().split('T')[0],
        completed,
        status: completed ? "completed" : "in-progress"
      });

      setTasks(
        tasks.map((task) => (task.id === id ? updatedTask : task))
      );
      
      toast.success(completed ? 'Task completed! 🎉' : 'Task marked as incomplete');
      
    } catch (err) {
      toast.error('Failed to update task');
    }
  };

  const handleStatusChange = async (id: number, status: "pending" | "in-progress" | "completed") => {
    try {
      const task = tasks.find(t => t.id === id);
      if (!task) return;

      const updatedTask = await TaskService.updateTask(id, {
        title: task.title,
        description: task.description || "",
        dueDate: task.dueDate || new Date().toISOString().split('T')[0],
        completed: status === "completed",
        status
      });

      setTasks(tasks.map((task) => (task.id === id ? updatedTask : task)));
      toast.success('Task status updated successfully!');
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleLogout = async () => {
    try {
      setIsLogoutLoading(true);
      await AuthService.logout();
      toast.success('Successfully logged out. See you soon!');
      router.push("/auth/login");
      router.refresh();
    } catch (err) {
      toast.error('Logout failed');
      // console.error(err);
    } finally {
      setIsLogoutLoading(false);
    }
  };

  const handleCreateNavigate = async () => {
    setIsCreating(true);
    router.push("/tasks/create");
  };
  const handleEdit = (taskId: number) => {
    setIsEditing(true);
    router.push(`/tasks/${taskId}`);
  };
  const getStats = () => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const inProgress = tasks.filter(t => t.status === 'in-progress').length;
    const pending = tasks.filter(t => t.status === 'pending').length;
    
    return { total, completed, inProgress, pending };
  };

  const stats = getStats();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800">
        <Loader />
      </div>
    );
  }

  return (
    <>
      {isCreating && <FullPageLoader />}
      {isEditing && <FullPageLoader />}
      <DeleteModal
        isOpen={deleteModal.isOpen}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        title="Delete Task"
        message={`Are you sure you want to delete "${deleteModal.taskTitle}"? This action cannot be undone.`}
        isLoading={deleteModal.isLoading}
      />
      
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <nav className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <div className="h-8 w-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center mr-3">
                  <CheckCircleIcon className="h-5 w-5 text-white" />
                </div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white hidden sm:block">
                  TaskFlow
                </h1>
              </div>

              <div className="hidden sm:flex items-center space-x-4">
                <ThemeToggle />
                <button
                  onClick={handleCreateNavigate}
                  disabled={isCreating}
                  className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-medium rounded-lg hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-all duration-200 transform hover:scale-105"
                >
                  <PlusIcon className="h-4 w-4 mr-2" />
                  {isCreating ? 'Opening...' : 'New Task'}
                </button>

                <div className="flex items-center space-x-3 bg-gray-50 dark:bg-gray-700 rounded-lg px-3 py-2">
                  <div className="h-8 w-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                    <UserCircleIcon className="h-5 w-5 text-white" />
                  </div>
                  <div className="hidden md:block">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{currentUser?.name || 'User'}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Welcome back!</p>
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  disabled={isLogoutLoading}
                  className="inline-flex items-center px-3 py-2 text-gray-700 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors duration-200"
                  title="Logout"
                >
                  <ArrowRightOnRectangleIcon className="h-5 w-5" />
                </button>
              </div>

              <div className="sm:hidden flex items-center space-x-2">
                <button
                  onClick={handleCreateNavigate}
                  disabled={isCreating}
                  className="p-2 rounded-md bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 transition-colors duration-200"
                  title="Create New Task"
                >
                  <PlusIcon className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                >
                  {mobileMenuOpen ? (
                    <XMarkIcon className="h-6 w-6" />
                  ) : (
                    <Bars3Icon className="h-6 w-6" />
                  )}
                </button>
              </div>
            </div>

            {mobileMenuOpen && (
              <div className="sm:hidden border-t border-gray-200 py-4">
                <div className="flex items-center space-x-3 mb-4 px-2">
                  <div className="h-10 w-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                    <UserCircleIcon className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{currentUser?.name || 'User'}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Welcome back!</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <button
                    onClick={handleCreateNavigate}
                    disabled={isCreating}
                    className="w-full flex items-center px-3 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-medium rounded-lg hover:from-blue-700 hover:to-purple-700"
                  >
                    <PlusIcon className="h-4 w-4 mr-2" />
                    {isCreating ? 'Opening...' : 'New Task'}
                  </button>
                  <button
                    onClick={handleLogout}
                    disabled={isLogoutLoading}
                    className="w-full flex items-center px-3 py-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                  >
                    <ArrowRightOnRectangleIcon className="h-4 w-4 mr-2" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </nav>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
              <div className="flex items-center">
                <div className="h-8 w-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                  <CheckCircleIcon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
              <div className="flex items-center">
                <div className="h-8 w-8 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                  <CheckCircleIcon className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Completed</p>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.completed}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
              <div className="flex items-center">
                <div className="h-8 w-8 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center">
                  <PlayCircleIcon className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Progress</p>
                  <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{stats.inProgress}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
              <div className="flex items-center">
                <div className="h-8 w-8 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                  <PauseCircleIcon className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Pending</p>
                  <p className="text-2xl font-bold text-gray-600 dark:text-gray-300">{stats.pending}</p>
                </div>
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-400 px-4 py-3 rounded-xl mb-6 flex items-center space-x-2">
              <ExclamationTriangleIcon className="h-5 w-5" />
              <span>{error}</span>
            </div>
          )}

          {tasks.length === 0 ? (
            <div className="text-center py-16">
              <div className="mx-auto h-24 w-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6">
                <ClockIcon className="h-12 w-12 text-gray-400 dark:text-gray-500" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No tasks yet</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-sm mx-auto">
                Create your first task to get started with your productivity journey.
              </p>
              <button
                onClick={handleCreateNavigate}
                disabled={isCreating}
                className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium rounded-lg hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-all duration-200 transform hover:scale-105"
              >
                <PlusIcon className="h-5 w-5 mr-2" />
                {isCreating ? 'Opening...' : 'Create your first task'}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Your Tasks</h2>
                <span className="text-sm text-gray-500 dark:text-gray-400">{tasks.length} total</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onDelete={handleDelete}
                    onToggleComplete={handleToggleComplete}
                    onStatusChange={handleStatusChange}
                    onEdit={handleEdit}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

