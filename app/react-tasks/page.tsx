"use client";

import { useMemo, useState } from "react";
import {
  ReactTask,
  TASKS_STORAGE_KEY,
  useLocalStorageState,
} from "@/lib/storage";

const EMPTY_TASKS: ReactTask[] = [];
const SUGGESTED_DEPARTMENTS = ["CSE", "EEE", "SWE", "BBA", "English", "General"];

export default function ReactTasksPage() {
  const [tasks, setTasks] = useLocalStorageState<ReactTask[]>(
    TASKS_STORAGE_KEY,
    EMPTY_TASKS
  );
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("ALL");
  const [error, setError] = useState("");

  const departments = useMemo(() => {
    const map = new Map<string, string>();
    tasks.forEach((task) => {
      const dept = (task.department || "General").trim();
      if (dept && !map.has(dept.toLowerCase())) {
        map.set(dept.toLowerCase(), dept);
      }
    });
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [tasks]);

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const taskDept = (task.department || "General").trim();
      const matchesDepartment =
        selectedDepartment === "ALL" ||
        taskDept.toLowerCase() === selectedDepartment.toLowerCase();
      const matchesSearch =
        !normalizedSearch ||
        task.title.toLowerCase().includes(normalizedSearch) ||
        taskDept.toLowerCase().includes(normalizedSearch);
      return matchesDepartment && matchesSearch;
    });
  }, [tasks, selectedDepartment, normalizedSearch]);

  const hasActiveFilters =
    normalizedSearch.length > 0 || selectedDepartment !== "ALL";

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError("Please enter a task title.");
      return;
    }

    const trimmedDepartment = department.trim() || "General";

    const newTask: ReactTask = {
      id: Date.now(),
      title: trimmed,
      department: trimmedDepartment,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setTasks((prev) => [newTask, ...prev]);
    setTitle("");
    setDepartment("");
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
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {completedCount} of {tasks.length} completed
        </p>
      </div>

      {/* Add Task Form */}
      <form
        onSubmit={handleAddTask}
        className="bg-gray-100 dark:bg-neutral-900 border border-gray-200 dark:border-gray-800 p-4 rounded mb-4 grid grid-cols-1 sm:grid-cols-12 gap-3"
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
          className="sm:col-span-6 border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100"
        />
        <input
          type="text"
          list="task-department-options"
          placeholder="Department (e.g. CSE)"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          aria-label="Task department"
          className="sm:col-span-3 border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100"
        />
        <datalist id="task-department-options">
          {SUGGESTED_DEPARTMENTS.map((dept) => (
            <option key={dept} value={dept} />
          ))}
        </datalist>
        <button
          type="submit"
          className="sm:col-span-3 bg-black dark:bg-white text-white dark:text-black px-5 py-2 rounded font-semibold hover:bg-gray-800 dark:hover:bg-gray-200 cursor-pointer"
        >
          Add Task
        </button>
      </form>

      {/* Search & Department Filter Bar */}
      <div className="mb-6 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-gray-50 dark:bg-neutral-900 border border-gray-200 dark:border-gray-800 p-3 rounded">
        <input
          type="search"
          placeholder="Search tasks..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Search tasks"
          className="border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100 flex-grow"
        />
        <div className="flex items-center gap-2">
          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            aria-label="Filter tasks by department"
            className="border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100"
          >
            <option value="ALL">All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedDepartment("ALL");
              }}
              className="border border-gray-300 dark:border-gray-700 px-3 py-2 rounded text-sm hover:bg-gray-200 dark:hover:bg-neutral-800 cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {error && (
        <p className="mb-4 text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 p-3 rounded">
          {error}
        </p>
      )}

      {filteredTasks.length === 0 ? (
        <div className="border border-gray-300 dark:border-gray-700 rounded p-6 text-center text-gray-500 dark:text-gray-400">
          {tasks.length === 0
            ? "No tasks yet. Add your first task above!"
            : "No tasks match your search or department filter."}
        </div>
      ) : (
        <ul className="space-y-3">
          {filteredTasks.map((task) => {
            const deptLabel = task.department || "General";
            return (
              <li
                key={task.id}
                className="border border-gray-300 dark:border-gray-700 rounded p-4 bg-white dark:bg-neutral-900 flex flex-wrap items-center justify-between gap-4 hover:bg-gray-50 dark:hover:bg-neutral-800/70"
              >
                <label className="flex items-center gap-3 flex-grow cursor-pointer">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => handleToggleTask(task.id)}
                    className="h-4 w-4 accent-black dark:accent-white cursor-pointer"
                  />
                  <span
                    className={
                      task.completed
                        ? "line-through text-gray-400 dark:text-gray-500"
                        : "font-medium text-gray-900 dark:text-gray-100"
                    }
                  >
                    {task.title}
                  </span>
                  <span className="inline-block rounded bg-gray-100 dark:bg-neutral-800 border border-gray-200 dark:border-gray-700 px-2 py-0.5 text-xs font-medium text-gray-700 dark:text-gray-300">
                    {deptLabel}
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
            );
          })}
        </ul>
      )}
    </div>
  );
}
