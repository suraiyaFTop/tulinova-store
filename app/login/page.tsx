"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CURRENT_USER_STORAGE_KEY,
  DEFAULT_DEMO_USERS,
  ROLE_LABELS,
  RegisteredUser,
  SessionUser,
  USERS_STORAGE_KEY,
  ensureDemoUsersSeeded,
  getRoleBadgeClass,
  normalizeUserRole,
  useLocalStorageState,
} from "@/lib/storage";

export default function LoginPage() {
  const [users] = useLocalStorageState<RegisteredUser[]>(
    USERS_STORAGE_KEY,
    DEFAULT_DEMO_USERS
  );
  const [currentUser, setCurrentUser] = useLocalStorageState<SessionUser | null>(
    CURRENT_USER_STORAGE_KEY,
    null
  );

  useEffect(() => {
    ensureDemoUsersSeeded();
  }, []);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const trimmedIdentifier = email.trim().toLowerCase();
    if (!trimmedIdentifier || !password) {
      setError("Please enter both your email or student ID and password.");
      return;
    }

    const matchedUser = users.find(
      (user) =>
        (user.email.trim().toLowerCase() === trimmedIdentifier ||
          user.studentId.trim().toLowerCase() === trimmedIdentifier) &&
        user.password === password
    );

    if (!matchedUser) {
      setError(
        "Invalid email, student ID, or password. Make sure you have registered first."
      );
      return;
    }

    const sessionUser: SessionUser = {
      id: matchedUser.id,
      name: matchedUser.name,
      studentId: matchedUser.studentId,
      department: matchedUser.department,
      email: matchedUser.email,
      role: normalizeUserRole(matchedUser.role),
      createdAt: matchedUser.createdAt,
    };

    setCurrentUser(sessionUser);
    setEmail("");
    setPassword("");
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setError("");
  };

  if (currentUser) {
    const role = normalizeUserRole(currentUser.role);
    const isStaff = role === "admin" || role === "inventory_manager";
    const initials = currentUser.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("");

    return (
      <div className="max-w-xl mx-auto mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
          <h1 className="text-3xl font-bold">Account Profile</h1>
          <span
            data-testid="profile-role-badge"
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${getRoleBadgeClass(
              role
            )}`}
          >
            {ROLE_LABELS[role]}
          </span>
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-6 shadow-sm space-y-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-black dark:bg-white text-white dark:text-black text-xl font-bold">
              {initials || "S"}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-bold">{currentUser.name}</h2>
                <span
                  className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getRoleBadgeClass(
                    role
                  )}`}
                >
                  {ROLE_LABELS[role]}
                </span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {currentUser.department} &bull; ID: {currentUser.studentId}
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-b border-gray-200 dark:border-gray-800 py-4 text-sm">
            <div>
              <dt className="text-gray-500 dark:text-gray-400 font-medium">
                Full Name
              </dt>
              <dd className="mt-1 font-semibold">{currentUser.name}</dd>
            </div>
            <div>
              <dt className="text-gray-500 dark:text-gray-400 font-medium">
                Account Role
              </dt>
              <dd className="mt-1 font-semibold">{ROLE_LABELS[role]}</dd>
            </div>
            <div>
              <dt className="text-gray-500 dark:text-gray-400 font-medium">
                ID
              </dt>
              <dd className="mt-1 font-mono font-semibold">
                {currentUser.studentId}
              </dd>
            </div>
            <div>
              <dt className="text-gray-500 dark:text-gray-400 font-medium">
                Department
              </dt>
              <dd className="mt-1 font-semibold">{currentUser.department}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-gray-500 dark:text-gray-400 font-medium">
                Email Address
              </dt>
              <dd className="mt-1 font-semibold break-all">
                {currentUser.email}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <Link
                href="/shop"
                className="bg-black dark:bg-white text-white dark:text-black px-4 py-2 rounded text-sm font-semibold hover:bg-gray-800 dark:hover:bg-gray-200"
              >
                Shop Art Supplies
              </Link>
              <Link
                href="/orders"
                className="border border-gray-300 dark:border-gray-700 px-4 py-2 rounded text-sm font-semibold hover:bg-gray-100 dark:hover:bg-neutral-800"
              >
                {isStaff ? "Manage Orders & Requests" : "My Orders & Requests"}
              </Link>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="bg-red-600 text-white px-4 py-2 rounded text-sm font-semibold hover:bg-red-700 cursor-pointer"
            >
              Log Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto mt-6">
      <h1 className="text-3xl font-bold mb-2">TuliNova Login</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-6">
        Sign in with the Email or Student ID and Password you saved during
        registration.
      </p>

      {error && (
        <div className="mb-4 text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 p-3 rounded">
          {error}
        </div>
      )}

      <form
        onSubmit={handleLogin}
        className="bg-pink-50/40 dark:bg-neutral-900 p-6 rounded-xl space-y-4 border border-[#F472B6]/40 dark:border-[#EC4899]/35"
      >
        <div>
          <label htmlFor="login-email" className="block text-sm font-semibold mb-1">
            Email or Student ID
          </label>
          <input
            id="login-email"
            type="text"
            placeholder="Email Address or Student ID"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded-lg bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#F472B6]/50"
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-sm font-semibold mb-1"
          >
            Password
          </label>
          <input
            id="login-password"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded-lg bg-white dark:bg-neutral-950 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#F472B6]/50"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-black dark:bg-white text-white dark:text-black p-2.5 rounded font-semibold hover:bg-gray-800 dark:hover:bg-gray-200 cursor-pointer"
        >
          Log In
        </button>

        <p className="text-center text-sm text-gray-600 dark:text-gray-400">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-semibold underline">
            Register here
          </Link>
        </p>
      </form>

      <div className="mt-6 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-neutral-900/60 p-4 text-xs text-gray-700 dark:text-gray-300 space-y-2">
        <p className="font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          Demo Accounts for Testing
        </p>
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-block rounded-full border px-2 py-0.5 font-semibold ${getRoleBadgeClass(
                "admin"
              )}`}
            >
              {ROLE_LABELS.admin}
            </span>
            <span className="font-mono">admin@tulinova.com / admin123</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-block rounded-full border px-2 py-0.5 font-semibold ${getRoleBadgeClass(
                "inventory_manager"
              )}`}
            >
              {ROLE_LABELS.inventory_manager}
            </span>
            <span className="font-mono">manager@tulinova.com / manager123</span>
          </div>
        </div>
      </div>
    </div>
  );
}
