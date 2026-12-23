"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  DEFAULT_DEMO_USERS,
  RegisteredUser,
  USERS_STORAGE_KEY,
  ensureDemoUsersSeeded,
  useLocalStorageState,
} from "@/lib/storage";

export default function RegisterPage() {
  const [users, setUsers] = useLocalStorageState<RegisteredUser[]>(
    USERS_STORAGE_KEY,
    DEFAULT_DEMO_USERS
  );

  useEffect(() => {
    ensureDemoUsersSeeded();
  }, []);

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
      role: "customer",
      createdAt: new Date().toISOString(),
    };

    setUsers((prev) => [...prev, newUser]);
    setName("");
    setStudentId("");
    setDepartment("");
    setEmail("");
    setPassword("");
    setSuccess(
      `Registration successful for ${trimmedName} (${trimmedId}) as Customer.`
    );
  };

  return (
    <div className="max-w-xl mx-auto mt-6">
      <h1 className="text-3xl font-bold mb-2">Create a TuliNova Account</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-6">
        Register your profile to save orders, custom art requests, and quick checkout details.
      </p>

      {error && (
        <div className="mb-4 text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 p-3 rounded">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 text-sm text-green-800 dark:text-green-200 bg-green-50 dark:bg-green-950/50 border border-green-200 dark:border-green-800 p-3 rounded flex flex-wrap items-center justify-between gap-2">
          <span>{success}</span>
          <div className="flex items-center gap-3">
            <Link href="/login" className="font-semibold underline">
              Log In
            </Link>
            <Link href="/shop" className="font-semibold underline">
              Shop Catalog
            </Link>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-gray-100 dark:bg-neutral-900 p-6 rounded space-y-4 border border-gray-200 dark:border-gray-800"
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
            className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100"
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
            className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100"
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
            className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100"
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
            className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100"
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
            className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-black dark:bg-white text-white dark:text-black p-2.5 rounded font-semibold hover:bg-gray-800 dark:hover:bg-gray-200 cursor-pointer"
        >
          Register
        </button>

        <p className="text-center text-sm text-gray-600 dark:text-gray-400">
          Already registered?{" "}
          <Link href="/login" className="font-semibold underline">
            Log in here
          </Link>
        </p>
      </form>
    </div>
  );
}
