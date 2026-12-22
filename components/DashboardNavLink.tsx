"use client";

import Link from "next/link";
import {
  CURRENT_USER_STORAGE_KEY,
  SessionUser,
  normalizeUserRole,
  useLocalStorageState,
} from "@/lib/storage";

export default function DashboardNavLink() {
  const [currentUser] = useLocalStorageState<SessionUser | null>(
    CURRENT_USER_STORAGE_KEY,
    null
  );

  if (!currentUser) return null;

  const role = normalizeUserRole(currentUser.role);
  if (role !== "admin" && role !== "inventory_manager") return null;

  return (
    <Link href="/dashboard" className="hover:underline text-sm sm:text-base">
      Dashboard
    </Link>
  );
}
