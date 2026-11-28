"use client";

import { useState } from "react";
import {
  ReactTask,
  TASKS_STORAGE_KEY,
  useLocalStorageState,
} from "@/lib/storage";

const EMPTY_TASKS: ReactTask[] = [];

export default function ReactTasksPage() {
  const [tasks, setTasks] = useLocalStorageState<ReactTask[]>(
    TASKS_STORAGE_KEY,
    EMPTY_TASKS
  );
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError("Please enter a task title.");
      return;
    }

    const newTask: ReactTask = {
      id: Date.now(),
      title: trimmed,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setTasks((prev) => [newTask, ...prev]);
    setTitle("");
    setError("");
  };

  const handleToggleTask = (id: number) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const handleDeleteTask = (id: number) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const completedCount = tasks.filter((task) => task.completed).length;

  return (
    <div className="max-w-3xl mx-auto mt-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
        <h1 className="text-3xl font-bold">React Tasks</h1>
        <p className="text-sm text-gray-600">
          {completedCount} of {tasks.length} completed
        </p>
      </div>

      <form
        onSubmit={handleAddTask}
        className="bg-gray-100 text-gray-900 p-4 rounded mb-6 flex flex-col sm:flex-row gap-3"
      >
        <input
          type="text"
          placeholder="Enter a new task..."
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (error) setError("");
          }}
          aria-label="Task title"
          className="border border-gray-300 p-2 rounded bg-white text-gray-900 flex-grow"
        />
        <button
          type="submit"
          className="bg-black text-white px-5 py-2 rounded font-semibold hover:bg-gray-800 cursor-pointer"
        >
          Add Task
        </button>
      </form>

      {error && (
        <p className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 p-3 rounded">
          {error}
        </p>
      )}

      {tasks.length === 0 ? (
        <div className="border border-gray-300 rounded p-6 text-center text-gray-500">
          No tasks yet. Add your first task above!
        </div>
      ) : (
        <ul className="space-y-3">
          {tasks.map((task) => (
            <li
              key={task.id}
              className="border border-gray-300 rounded p-4 bg-white text-gray-900 flex items-center justify-between gap-4 hover:bg-gray-50"
            >
              <label className="flex items-center gap-3 flex-grow cursor-pointer">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => handleToggleTask(task.id)}
                  className="h-4 w-4 accent-black cursor-pointer"
                />
                <span
                  className={
                    task.completed
                      ? "line-through text-gray-400"
                      : "font-medium text-gray-900"
                  }
                >
                  {task.title}
                </span>
              </label>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleTask(task.id)}
                  className={`px-3 py-1 rounded text-sm text-white cursor-pointer ${
                    task.completed
                      ? "bg-gray-600 hover:bg-gray-700"
                      : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  {task.completed ? "Undo" : "Complete"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteTask(task.id)}
                  className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
