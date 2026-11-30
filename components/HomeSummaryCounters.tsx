"use client";

import Link from "next/link";
import {
  ProjectEntry,
  PROJECTS_STORAGE_KEY,
  ReactTask,
  RegisteredUser,
  TASKS_STORAGE_KEY,
  USERS_STORAGE_KEY,
  useLocalStorageState,
} from "@/lib/storage";

const EMPTY_USERS: RegisteredUser[] = [];
const EMPTY_TASKS: ReactTask[] = [];
const EMPTY_PROJECTS: ProjectEntry[] = [];

export default function HomeSummaryCounters() {
  const [users] = useLocalStorageState<RegisteredUser[]>(
    USERS_STORAGE_KEY,
    EMPTY_USERS
  );
  const [tasks] = useLocalStorageState<ReactTask[]>(
    TASKS_STORAGE_KEY,
    EMPTY_TASKS
  );
  const [projects] = useLocalStorageState<ProjectEntry[]>(
    PROJECTS_STORAGE_KEY,
    EMPTY_PROJECTS
  );

  const completedTasks = tasks.filter((task) => task.completed).length;

  return (
    <section aria-label="Live summary counters" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <Link
        href="/dashboard"
        className="rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-5 shadow-sm hover:border-black dark:hover:border-gray-500 transition-colors"
      >
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          Registered Users
        </p>
        <p className="mt-2 text-3xl font-bold">{users.length}</p>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Saved in localStorage
        </p>
      </Link>

      <Link
        href="/react-tasks"
        className="rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-5 shadow-sm hover:border-black dark:hover:border-gray-500 transition-colors"
      >
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          Total Tasks
        </p>
        <p className="mt-2 text-3xl font-bold">{tasks.length}</p>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          {completedTasks} completed
        </p>
      </Link>

      <Link
        href="/dashboard"
        className="rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-5 shadow-sm hover:border-black dark:hover:border-gray-500 transition-colors"
      >
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          Saved Projects
        </p>
        <p className="mt-2 text-3xl font-bold">{projects.length}</p>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Synced on Dashboard
        </p>
      </Link>
    </section>
  );
}
