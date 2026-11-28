"use client";

import Link from "next/link";
import { useState } from "react";
import {
  RegisteredUser,
  USERS_STORAGE_KEY,
  useLocalStorageState,
} from "@/lib/storage";

const EMPTY_USERS: RegisteredUser[] = [];

export default function RegisterPage() {
  const [users, setUsers] = useLocalStorageState<RegisteredUser[]>(
    USERS_STORAGE_KEY,
    EMPTY_USERS
  );

  const [name, setName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [department, setDepartment] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const trimmedName = name.trim();
    const trimmedId = studentId.trim();
    const trimmedDepartment = department.trim();
    const trimmedEmail = email.trim();

    if (
      !trimmedName ||
      !trimmedId ||
      !trimmedDepartment ||
      !trimmedEmail ||
      !password
    ) {
      setError("Please fill in all fields.");
      return;
    }

    const duplicate = users.some(
      (u) =>
        u.studentId.toLowerCase() === trimmedId.toLowerCase() ||
        u.email.toLowerCase() === trimmedEmail.toLowerCase()
    );
    if (duplicate) {
      setError("A student with this ID or Email is already registered.");
      return;
    }

    const newUser: RegisteredUser = {
      id: Date.now(),
      name: trimmedName,
      studentId: trimmedId,
      department: trimmedDepartment,
      email: trimmedEmail,
      password,
      createdAt: new Date().toISOString(),
    };

    setUsers((prev) => [...prev, newUser]);
    setName("");
    setStudentId("");
    setDepartment("");
    setEmail("");
    setPassword("");
    setSuccess(`Registration successful for ${trimmedName} (${trimmedId}).`);
  };

  return (
    <div className="max-w-xl mx-auto mt-6">
      <h1 className="text-3xl font-bold mb-2">Student Registration</h1>
      <p className="text-gray-600 mb-6">
        Register a student account to save your profile in CampusConnect.
      </p>

      {error && (
        <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 p-3 rounded">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 text-sm text-green-800 bg-green-50 border border-green-200 p-3 rounded flex flex-wrap items-center justify-between gap-2">
          <span>{success}</span>
          <Link href="/dashboard" className="font-semibold underline">
            View on Dashboard
          </Link>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-gray-100 text-gray-900 p-6 rounded space-y-4 border border-gray-200"
      >
        <div>
          <label htmlFor="name" className="block text-sm font-semibold mb-1">
            Name
          </label>
          <input
            id="name"
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full border border-gray-300 p-2 rounded bg-white text-gray-900"
          />
        </div>

        <div>
          <label htmlFor="studentId" className="block text-sm font-semibold mb-1">
            ID
          </label>
          <input
            id="studentId"
            type="text"
            placeholder="Student ID (e.g. 221-15-1234)"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            required
            className="w-full border border-gray-300 p-2 rounded bg-white text-gray-900"
          />
        </div>

        <div>
          <label htmlFor="department" className="block text-sm font-semibold mb-1">
            Department
          </label>
          <input
            id="department"
            type="text"
            placeholder="Department (e.g. CSE)"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            required
            className="w-full border border-gray-300 p-2 rounded bg-white text-gray-900"
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-semibold mb-1">
            Email
          </label>
          <input
            id="email"
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full border border-gray-300 p-2 rounded bg-white text-gray-900"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-semibold mb-1">
            Password
          </label>
          <input
            id="password"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full border border-gray-300 p-2 rounded bg-white text-gray-900"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-black text-white p-2.5 rounded font-semibold hover:bg-gray-800 cursor-pointer"
        >
          Register
        </button>
      </form>
    </div>
  );
}
