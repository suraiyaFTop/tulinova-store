"use client";
import { useState, useEffect } from "react";

interface Project {
  id: number;
  name: string;
  department: string;
  project: string;
}

export default function Dashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [project, setProject] = useState("");

  const fetchProjects = async () => {
    const res = await fetch("/api/projects");
    const data = await res.json();
    setProjects(data);
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !department || !project) return;

    await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, department, project }),
    });

    setName("");
    setDepartment("");
    setProject("");
    fetchProjects();
  };

  const handleEdit = async (item: Project) => {
    const updatedName = prompt("নতুন প্রজেক্টের নাম লিখুন:", item.project);
    if (!updatedName) return;

    await fetch("/api/projects", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, project: updatedName }),
    });
    fetchProjects();
  };

  const handleDelete = async (id: number) => {
    await fetch("/api/projects", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    fetchProjects();
  };

  return (
    <div className="max-w-4xl mx-auto mt-6">
      <h1 className="text-3xl font-bold mb-6">Project Dashboard</h1>

      {/* Project Creation Form */}
      <form onSubmit={handleAdd} className="bg-gray-100 p-4 rounded mb-8 grid grid-cols-1 md:grid-cols-4 gap-3">
        <input
          type="text"
          placeholder="Student Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border p-2 rounded bg-white"
        />
        <input
          type="text"
          placeholder="Department"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          className="border p-2 rounded bg-white"
        />
        <input
          type="text"
          placeholder="Project Name"
          value={project}
          onChange={(e) => setProject(e.target.value)}
          className="border p-2 rounded bg-white"
        />
        <button type="submit" className="bg-black text-white p-2 rounded font-semibold hover:bg-gray-800">
          Add Project
        </button>
      </form>

      {/* Display Projects in a Table (Day 5 Requirement) */}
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
          {projects.map((item) => (
            <tr key={item.id} className="border-b hover:bg-gray-50">
              <td className="p-3 border">{item.name}</td>
              <td className="p-3 border">{item.department}</td>
              <td className="p-3 border font-semibold">{item.project}</td>
              <td className="p-3 border space-x-2">
                <button
                  onClick={() => handleEdit(item)}
                  className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}