import type { Metadata } from "next";
import Link from "next/link";
import SupportApplicationForm from "@/components/SupportApplicationForm";

export const metadata: Metadata = {
  title: "TuliNova Support" — Community Support | TuliNova",
  description:
    "Explore TuliNova's TuliNova Support community programs: Student Discount, Autistic Child Support, and Orphanage & Underprivileged Support (10% payment).",
};

const SUPPORT_PROGRAMS = [
  {
    id: "student-discount",
    badge: "Student Access",
    title: "Student Discount",
    highlight: "Affordable studio essentials",
    description:
      "Making quality paints, canvases, brushes, and sketchbooks accessible for students building portfolios, coursework, and lifelong creativity.",
    points: [
      "Open to school, college, and university students",
      "Applies to individual art supplies and starter kits",
      "Simple student ID or enrollment verification",
    ],
    cta: "Apply as a Student",
  },
  {
    id: "autistic-child-support",
    badge: "Inclusive Art Care",
    title: "Autistic Child Support",
    highlight: "Sensory-friendly creative kits",
    description:
      "Thoughtfully curated, non-toxic, low-odor art materials that encourage calm expression, tactile exploration, and creative confidence for autistic children.",
    points: [
      "Gentle, sensory-friendly brush and pigment options",
      "Available for families, educators, and therapy centers",
      "Tailored kit recommendations based on comfort needs",
    ],
    cta: "Request Inclusive Support",
  },
  {
    id: "orphanage-underprivileged",
    badge: "10% Payment Only",
    title: "Orphanage & Underprivileged Support",
    highlight: "Pay only 10% — 90% covered by TuliNova",
    description:
      "Orphanages, shelters, community learning centers, and underprivileged young artists receive complete art kits by contributing just 10% of the regular price.",
    points: [
      "90% community subsidy funded by TuliNova",
      "Supports both individual learners and group workshops",
      "Bulk classroom and creative kit requests welcome",
    ],
    cta: "Apply for 10% Support",
  },
];

export default function CommunitySupportPage() {
  return (
    <div className="max-w-6xl mx-auto space-y-12 py-4">
      {/* Hero Banner */}
      <section className="rounded-2xl border border-pink-200 dark:border-[#EC4899]/30 bg-gradient-to-br from-pink-50 via-white to-rose-50 dark:from-neutral-900 dark:via-neutral-950 dark:to-[#EC4899]/10 p-8 sm:p-10 text-center space-y-4">
        <span className="inline-flex items-center rounded-full border border-[#F472B6]/60 bg-[#EC4899]/10 dark:bg-[#F472B6]/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#EC4899] dark:text-[#F472B6]">
          TiliNova Support
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white">
          Community Support Programs
        </h1>
        <p className="max-w-2xl mx-auto text-sm sm:text-base text-gray-700 dark:text-gray-300 leading-relaxed">
          Creativity belongs to everyone. Through TuliNova&apos;s{" "}
          <span className="font-semibold text-[#EC4899] dark:text-[#F472B6]">
            TuliNova Support
          </span>{" "}
          initiative, we help students, neurodivergent children, orphanages, and
          underprivileged communities access quality painting and art supplies.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <a
            href="#apply"
            className="rounded-xl bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:opacity-95 transition-opacity"
          >
            Apply for Support
          </a>
          <Link
            href="/shop"
            className="rounded-xl border border-pink-300 dark:border-gray-700 bg-white dark:bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-gray-800 dark:text-gray-100 hover:bg-pink-50 dark:hover:bg-neutral-800 transition-colors"
          >
            Explore Art Catalog
          </Link>
        </div>
      </section>

      {/* 3 Support Program Cards */}
      <section aria-labelledby="programs-heading" className="space-y-6">
        <div className="text-center space-y-1.5">
          <h2
            id="programs-heading"
            className="text-2xl font-bold text-gray-900 dark:text-white"
          >
            How We Support Our Community
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Choose the program that best fits your needs and submit the
            application form below.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SUPPORT_PROGRAMS.map((program) => {
            const isTenPercent = program.id === "orphanage-underprivileged";
            return (
              <article
                key={program.id}
                className={`flex flex-col rounded-2xl border p-6 shadow-sm transition-shadow hover:shadow-md ${
                  isTenPercent
                    ? "border-[#EC4899] bg-pink-50/70 dark:bg-[#EC4899]/10 ring-1 ring-[#F472B6]/40"
                    : "border-pink-200 dark:border-gray-800 bg-white dark:bg-neutral-900"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span
                    className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${
                      isTenPercent
                        ? "bg-[#EC4899] text-white"
                        : "bg-[#F472B6]/15 text-[#DB2777] dark:text-[#F472B6]"
                    }`}
                  >
                    {program.badge}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  {program.title}
                </h3>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#EC4899] dark:text-[#F472B6] mt-1">
                  {program.highlight}
                </p>

                <p className="mt-3 text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                  {program.description}
                </p>

                <ul className="mt-4 space-y-2 text-sm text-gray-700 dark:text-gray-300 flex-grow">
                  {program.points.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#F472B6]"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <a
                  href="#apply"
                  className={`mt-6 inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                    isTenPercent
                      ? "bg-gradient-to-r from-[#EC4899] to-[#F472B6] text-white hover:opacity-95"
                      : "border border-[#EC4899] text-[#EC4899] dark:text-[#F472B6] hover:bg-pink-50 dark:hover:bg-[#EC4899]/15"
                  }`}
                >
                  {program.cta}
                </a>
              </article>
            );
          })}
        </div>
      </section>

      {/* Application Form Section */}
      <section id="apply" aria-labelledby="apply-heading" className="space-y-4 scroll-mt-8">
        <div className="space-y-1">
          <h2
            id="apply-heading"
            className="text-2xl font-bold text-gray-900 dark:text-white"
          >
            Support Application Form
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Tell us about yourself or your organization and which art supplies
            would make the biggest difference.
          </p>
        </div>

        <SupportApplicationForm />
      </section>
    </div>
  );
}
