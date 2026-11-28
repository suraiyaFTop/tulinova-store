"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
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
          className="bg-gray-100 text-gray-900 p-4 rounded mb-8 grid grid-cols-1 md:grid-cols-4 gap-3"
        >
          <input
            type="text"
            placeholder="Student Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border border-gray-300 p-2 rounded bg-white text-gray-900"
          />
          <input
            type="text"
            placeholder="Department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="border border-gray-300 p-2 rounded bg-white text-gray-900"
          />
          <input
            type="text"
            placeholder="Project Name"
            value={project}
            onChange={(e) => setProject(e.target.value)}
            className="border border-gray-300 p-2 rounded bg-white text-gray-900"
          />
          <button
            type="submit"
            className="bg-black text-white p-2 rounded font-semibold hover:bg-gray-800 cursor-pointer"
          >
            Add Project
          </button>
        </form>

        {/* Display Projects in a Table */}
        <table className="w-full border-collapse border border-gray-300 text-left">
          <thead>
            <tr className="bg-black text-white">
              <th className="p-3 border">Student Name</th>
              <th className="p-3 border">Department</th>
              <th className="p-3 border">Project Name</th>
              <th className="p-3 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-4 text-center text-gray-500 border">
                  No project entries yet. Add one above!
                </td>
              </tr>
            ) : (
              projects.map((item) => (
                <tr key={item.id} className="border-b hover:bg-gray-50">
                  <td className="p-3 border">{item.name}</td>
                  <td className="p-3 border">{item.department}</td>
                  <td className="p-3 border font-semibold">{item.project}</td>
                  <td className="p-3 border space-x-2">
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
      </section>

      <section>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-2xl font-bold">Registered Students</h2>
          <Link
            href="/register"
            className="bg-black text-white px-4 py-2 rounded text-sm font-semibold hover:bg-gray-800"
          >
            + Register Student
          </Link>
        </div>

        <table className="w-full border-collapse border border-gray-300 text-left">
          <thead>
            <tr className="bg-black text-white">
              <th className="p-3 border">ID</th>
              <th className="p-3 border">Name</th>
              <th className="p-3 border">Department</th>
              <th className="p-3 border">Email</th>
              <th className="p-3 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-4 text-center text-gray-500 border">
                  No registered students yet.{" "}
                  <Link href="/register" className="underline font-medium">
                    Register a student
                  </Link>
                  .
                </td>
              </tr>
            ) : (
              students.map((student) => (
                <tr key={student.id} className="border-b hover:bg-gray-50">
                  <td className="p-3 border font-mono text-sm">
                    {student.studentId}
                  </td>
                  <td className="p-3 border font-semibold">{student.name}</td>
                  <td className="p-3 border">{student.department}</td>
                  <td className="p-3 border">{student.email}</td>
                  <td className="p-3 border">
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
      </section>
    </div>
  );
}