import { Suspense } from "react";
import AdminDashboard from "@/components/AdminDashboard";

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto mt-6 text-gray-500 dark:text-gray-400">
          Loading dashboard...
        </div>
      }
    >
      <AdminDashboard />
    </Suspense>
  );
}
