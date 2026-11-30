import Link from "next/link";
import HomeSummaryCounters from "@/components/HomeSummaryCounters";

const NOTICES = [
  {
    id: 1,
    tag: "Important",
    date: "Nov 28, 2026",
    title: "CSE 3292 Project Showcase & Demo Submission",
    description:
      "Make sure your team project entry is listed on the Dashboard and all React Tasks are marked complete before evaluation.",
  },
  {
    id: 2,
    tag: "Registration",
    date: "Nov 25, 2026",
    title: "Student Portal Accounts Now Live",
    description:
      "Register your student ID, department, and email on the Register page, then sign in anytime via Login to view your profile.",
  },
  {
    id: 3,
    tag: "Tip",
    date: "Nov 22, 2026",
    title: "Offline-Safe Browser Persistence",
    description:
      "All registered accounts, tasks, projects, and your light/dark theme preference are stored in browser localStorage.",
  },
];

const QUICK_LINKS = [
  {
    href: "/dashboard",
    title: "Project Dashboard",
    description: "Add, edit, search, and filter student projects and registered students.",
  },
  {
    href: "/react-tasks",
    title: "React Tasks",
    description: "Create department-tagged tasks, filter them, and track completion.",
  },
  {
    href: "/register",
    title: "Student Registration",
    description: "Create a new student account with ID, Department, Email, and Password.",
  },
  {
    href: "/login",
    title: "Student Login",
    description: "Sign in with your saved credentials to view your student profile.",
  },
];

export default function Home() {
  return (
    <div className="max-w-5xl mx-auto mt-4 space-y-10">
      {/* Hero Banner */}
      <section className="rounded-xl bg-black text-white p-8 md:p-10 border border-gray-800 shadow-sm">
        <span className="inline-block rounded-full bg-gray-800 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gray-200">
          CSE 3292 Web Development Platform
        </span>
        <h1 className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight">
          Welcome to CampusConnect
        </h1>
        <p className="mt-3 max-w-2xl text-gray-300 text-base sm:text-lg leading-relaxed">
          Manage university projects, track React tasks by department, register student
          accounts, and stay updated with campus notices—all persisted in your browser.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/dashboard"
            className="rounded bg-white px-5 py-2.5 text-sm font-semibold text-black hover:bg-gray-200 transition-colors"
          >
            Open Dashboard
          </Link>
          <Link
            href="/register"
            className="rounded border border-gray-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-gray-900 transition-colors"
          >
            Register Student
          </Link>
          <Link
            href="/login"
            className="rounded border border-gray-700 px-5 py-2.5 text-sm font-semibold text-gray-200 hover:bg-gray-900 transition-colors"
          >
            Login
          </Link>
        </div>
      </section>

      {/* Live localStorage Summary Counters */}
      <HomeSummaryCounters />

      {/* Notice Board & Quick Navigation */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Notice Board */}
        <section className="lg:col-span-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-neutral-900 p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-xl font-bold">Campus Notice Board</h2>
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
              Latest Updates
            </span>
          </div>
          <div className="space-y-4">
            {NOTICES.map((notice) => (
              <article
                key={notice.id}
                className="rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-950 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-block rounded bg-black dark:bg-gray-800 px-2.5 py-0.5 text-xs font-semibold text-white">
                    {notice.tag}
                  </span>
                  <time className="text-xs text-gray-500 dark:text-gray-400">
                    {notice.date}
                  </time>
                </div>
                <h3 className="mt-2 font-semibold text-base">{notice.title}</h3>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                  {notice.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Quick Navigation Cards */}
        <section className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold">Quick Navigation</h2>
          <div className="grid grid-cols-1 gap-3">
            {QUICK_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-4 hover:border-black dark:hover:border-gray-500 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold group-hover:underline">
                    {item.title}
                  </h3>
                  <span className="text-sm text-gray-400 group-hover:text-black dark:group-hover:text-white">
                    &rarr;
                  </span>
                </div>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                  {item.description}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
