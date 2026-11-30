"use client";

import Link from "next/link";
import { useState, useEffect, useMemo } from "react";
import {
  ProjectEntry,
  PROJECTS_STORAGE_KEY,
  RegisteredUser,
  USERS_STORAGE_KEY,
  hasStorageKey,
  useLocalStorageState,
} from "@/lib/storage";

const EMPTY_PROJECTS: ProjectEntry[] = [];
const EMPTY_USERS: RegisteredUser[] = [];

export default function Dashboard() {
  const [projects, setProjects] = useLocalStorageState<ProjectEntry[]>(
    PROJECTS_STORAGE_KEY,
    EMPTY_PROJECTS
  );
  const [students, setStudents] = useLocalStorageState<RegisteredUser[]>(
    USERS_STORAGE_KEY,
    EMPTY_USERS
  );
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [project, setProject] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("ALL");

  useEffect(() => {
    if (hasStorageKey(PROJECTS_STORAGE_KEY)) return;

    let cancelled = false;
    fetch("/api/projects")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (
          !cancelled &&
          Array.isArray(data) &&
          !hasStorageKey(PROJECTS_STORAGE_KEY)
        ) {
          setProjects(data);
        }
      })
      .catch(() => {
        // Ignore network errors; localStorage remains the persistent store.
      });

    return () => {
      cancelled = true;
    };
  }, [setProjects]);

  const departments = useMemo(() => {
    const map = new Map<string, string>();
    [...projects, ...students].forEach((entry) => {
      const dept = entry.department.trim();
      if (dept && !map.has(dept.toLowerCase())) {
        map.set(dept.toLowerCase(), dept);
      }
    });
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [projects, students]);

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredProjects = useMemo(() => {
    return projects.filter((item) => {
      const matchesDepartment =
        selectedDepartment === "ALL" ||
        item.department.trim().toLowerCase() === selectedDepartment.toLowerCase();
      const matchesSearch =
        !normalizedSearch ||
        item.name.toLowerCase().includes(normalizedSearch) ||
        item.department.toLowerCase().includes(normalizedSearch) ||
        item.project.toLowerCase().includes(normalizedSearch);
      return matchesDepartment && matchesSearch;
    });
  }, [projects, selectedDepartment, normalizedSearch]);

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const matchesDepartment =
        selectedDepartment === "ALL" ||
        student.department.trim().toLowerCase() ===
          selectedDepartment.toLowerCase();
      const matchesSearch =
        !normalizedSearch ||
        student.name.toLowerCase().includes(normalizedSearch) ||
        student.studentId.toLowerCase().includes(normalizedSearch) ||
        student.department.toLowerCase().includes(normalizedSearch) ||
        student.email.toLowerCase().includes(normalizedSearch);
      return matchesDepartment && matchesSearch;
    });
  }, [students, selectedDepartment, normalizedSearch]);

  const hasActiveFilters =
    normalizedSearch.length > 0 || selectedDepartment !== "ALL";

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedDepartment = department.trim();
    const trimmedProject = project.trim();
    if (!trimmedName || !trimmedDepartment || !trimmedProject) return;

    const newProject: ProjectEntry = {
      id: Date.now(),
      name: trimmedName,
      department: trimmedDepartment,
      project: trimmedProject,
    };

    setProjects((prev) => [...prev, newProject]);
    setName("");
    setDepartment("");
    setProject("");

    fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newProject),
    }).catch(() => {});
  };

  const handleEdit = async (item: ProjectEntry) => {
    const updatedName = prompt("নতুন প্রজেক্টের নাম লিখুন:", item.project);
    if (!updatedName || !updatedName.trim()) return;

    const trimmedProject = updatedName.trim();
    setProjects((prev) =>
      prev.map((entry) =>
        entry.id === item.id ? { ...entry, project: trimmedProject } : entry
      )
    );

    fetch("/api/projects", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, project: trimmedProject }),
    }).catch(() => {});
  };

  const handleDelete = async (id: number) => {
    setProjects((prev) => prev.filter((item) => item.id !== id));

    fetch("/api/projects", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    }).catch(() => {});
  };

  const handleDeleteStudent = (id: number) => {
    setStudents((prev) => prev.filter((student) => student.id !== id));
  };

  return (
    <div className="max-w-4xl mx-auto mt-6 space-y-10">
      <section>
        <h1 className="text-3xl font-bold mb-6">Project Dashboard</h1>

        {/* Project Creation Form */}
        <form
          onSubmit={handleAdd}
          className="bg-gray-100 dark:bg-neutral-900 border border-gray-200 dark:border-gray-800 p-4 rounded mb-6 grid grid-cols-1 md:grid-cols-4 gap-3"
        >
          <input
            type="text"
            placeholder="Student Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100"
          />
          <input
            type="text"
            placeholder="Department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100"
          />
          <input
            type="text"
            placeholder="Project Name"
            value={project}
            onChange={(e) => setProject(e.target.value)}
            className="border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100"
          />
          <button
            type="submit"
            className="bg-black dark:bg-white text-white dark:text-black p-2 rounded font-semibold hover:bg-gray-800 dark:hover:bg-gray-200 cursor-pointer"
          >
            Add Project
          </button>
        </form>

        {/* Search & Department Filter Bar */}
        <div className="mb-6 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-gray-50 dark:bg-neutral-900 border border-gray-200 dark:border-gray-800 p-3 rounded">
          <input
            type="search"
            placeholder="Search projects or students..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search dashboard"
            className="border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100 flex-grow"
          />
          <div className="flex items-center gap-2">
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              aria-label="Filter by department"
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

        {/* Display Projects in a Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300 dark:border-gray-700 text-left">
            <thead>
              <tr className="bg-black text-white">
                <th className="p-3 border border-gray-700">Student Name</th>
                <th className="p-3 border border-gray-700">Department</th>
                <th className="p-3 border border-gray-700">Project Name</th>
                <th className="p-3 border border-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProjects.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="p-4 text-center text-gray-500 dark:text-gray-400 border border-gray-300 dark:border-gray-700"
                  >
                    {projects.length === 0
                      ? "No project entries yet. Add one above!"
                      : "No projects match your search or department filter."}
                  </td>
                </tr>
              ) : (
                filteredProjects.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-neutral-900"
                  >
                    <td className="p-3 border border-gray-300 dark:border-gray-700">
                      {item.name}
                    </td>
                    <td className="p-3 border border-gray-300 dark:border-gray-700">
                      {item.department}
                    </td>
                    <td className="p-3 border border-gray-300 dark:border-gray-700 font-semibold">
                      {item.project}
                    </td>
                    <td className="p-3 border border-gray-300 dark:border-gray-700 space-x-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-2xl font-bold">
            Registered Students ({filteredStudents.length})
          </h2>
          <Link
            href="/register"
            className="bg-black dark:bg-white text-white dark:text-black px-4 py-2 rounded text-sm font-semibold hover:bg-gray-800 dark:hover:bg-gray-200"
          >
            + Register Student
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300 dark:border-gray-700 text-left">
            <thead>
              <tr className="bg-black text-white">
                <th className="p-3 border border-gray-700">ID</th>
                <th className="p-3 border border-gray-700">Name</th>
                <th className="p-3 border border-gray-700">Department</th>
                <th className="p-3 border border-gray-700">Email</th>
                <th className="p-3 border border-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="p-4 text-center text-gray-500 dark:text-gray-400 border border-gray-300 dark:border-gray-700"
                  >
                    {students.length === 0 ? (
                      <>
                        No registered students yet.{" "}
                        <Link href="/register" className="underline font-medium">
                          Register a student
                        </Link>
                        .
                      </>
                    ) : (
                      "No registered students match your search or department filter."
                    )}
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr
                    key={student.id}
                    className="border-b border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-neutral-900"
                  >
                    <td className="p-3 border border-gray-300 dark:border-gray-700 font-mono text-sm">
                      {student.studentId}
                    </td>
                    <td className="p-3 border border-gray-300 dark:border-gray-700 font-semibold">
                      {student.name}
                    </td>
                    <td className="p-3 border border-gray-300 dark:border-gray-700">
                      {student.department}
                    </td>
                    <td className="p-3 border border-gray-300 dark:border-gray-700">
                      {student.email}
                    </td>
                    <td className="p-3 border border-gray-300 dark:border-gray-700">
                      <button
                        onClick={() => handleDeleteStudent(student.id)}
                        className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
