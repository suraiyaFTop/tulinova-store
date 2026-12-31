"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  SUPPORT_APPLICATIONS_STORAGE_KEY,
  type SupportProgram,
} from "@/lib/storage";

export type { SupportProgram };

interface ProgramOption {
  value: SupportProgram;
  label: string;
  badge: string;
  summary: string;
  idLabel: string;
  idPlaceholder: string;
  docHint: string;
}

const PROGRAM_OPTIONS: ProgramOption[] = [
  {
    value: "student-discount",
    label: "Student Discount",
    badge: "Special Student Rate",
    summary:
      "Discounted pricing on paints, brushes, sketchbooks, and canvases for school, college, and university students.",
    idLabel: "Student ID / Enrollment Number",
    idPlaceholder: "e.g. 221-15-1234",
    docHint: "School/university ID card photo or enrollment slip (optional for demo).",
  },
  {
    value: "autistic-child-support",
    label: "Autistic Child Support",
    badge: "Inclusive Art Care",
    summary:
      "Subsidized, sensory-friendly art supplies and guided creative kits designed to support neurodivergent children.",
    idLabel: "Guardian / Therapy Center Reference",
    idPlaceholder: "e.g. Center name or guardian note",
    docHint: "Specialist letter, center referral, or parent confirmation note.",
  },
  {
    value: "orphanage-underprivileged",
    label: "Orphanage & Underprivileged Support (10% payment)",
    badge: "Pay Only 10%",
    summary:
      "Eligible orphanages, shelters, and underprivileged learners pay only 10% of the regular price — TuliNova covers the remaining 90%.",
    idLabel: "Organization / Welfare Registration ID",
    idPlaceholder: "e.g. NGO / Orphanage reg. number or community reference",
    docHint: "Registration document, letterhead, or local school/community verification.",
  },
];

const KIT_OPTIONS = [
  "Beginner Painting Kit",
  "Watercolor & Sketch Set",
  "Acrylic Canvas Pack",
  "Sensory-Friendly Craft Kit",
  "Classroom / Group Art Supplies",
  "Other (describe in notes)",
];

const STORAGE_KEY = SUPPORT_APPLICATIONS_STORAGE_KEY;

interface SubmittedApplication {
  referenceId: string;
  program: SupportProgram;
  programLabel: string;
  applicantName: string;
  email: string;
  phone: string;
  organization: string;
  verificationId: string;
  kitType: string;
  quantity: number;
  notes: string;
  attachmentName: string | null;
  submittedAt: string;
}

export default function SupportApplicationForm() {
  const [program, setProgram] = useState<SupportProgram>("student-discount");
  const [applicantName, setApplicantName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [organization, setOrganization] = useState("");
  const [verificationId, setVerificationId] = useState("");
  const [kitType, setKitType] = useState(KIT_OPTIONS[0]);
  const [quantity, setQuantity] = useState("1");
  const [notes, setNotes] = useState("");
  const [attachmentName, setAttachmentName] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState<SubmittedApplication | null>(null);

  const activeProgram =
    PROGRAM_OPTIONS.find((opt) => opt.value === program) ?? PROGRAM_OPTIONS[0];

  const handleReset = () => {
    setApplicantName("");
    setEmail("");
    setPhone("");
    setOrganization("");
    setVerificationId("");
    setKitType(KIT_OPTIONS[0]);
    setQuantity("1");
    setNotes("");
    setAttachmentName(null);
    setConfirmed(false);
    setError("");
    setSubmitted(null);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const trimmedName = applicantName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedOrg = organization.trim();
    const trimmedId = verificationId.trim();
    const trimmedNotes = notes.trim();
    const parsedQty = Number.parseInt(quantity, 10);

    if (!trimmedName || !trimmedEmail || !trimmedPhone || !trimmedOrg) {
      setError("Please complete all required contact and institution fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    const normalizedPhone = trimmedPhone.replace(/[\s-]+/g, "");
    if (!/^(?:\+8801\d{9}|01\d{9})$/.test(normalizedPhone)) {
      setError(
        "Please enter a valid Bangladeshi phone number (e.g., 017XX-XXXXXX or +880 1XXX-XXXXXX)."
      );
      return;
    }

    if (Number.isNaN(parsedQty) || parsedQty < 1 || parsedQty > 200) {
      setError("Please enter a valid quantity between 1 and 200.");
      return;
    }

    if (!confirmed) {
      setError(
        "Please confirm that the information provided in your application is accurate."
      );
      return;
    }

    const referenceId = `TN-SUP-${Date.now().toString().slice(-6)}`;
    const record: SubmittedApplication = {
      referenceId,
      program,
      programLabel: activeProgram.label,
      applicantName: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      organization: trimmedOrg,
      verificationId: trimmedId,
      kitType,
      quantity: parsedQty,
      notes: trimmedNotes,
      attachmentName,
      submittedAt: new Date().toISOString(),
    };

    try {
      const existingRaw = window.localStorage.getItem(STORAGE_KEY);
      const parsed: unknown = existingRaw ? JSON.parse(existingRaw) : [];
      const list = Array.isArray(parsed) ? parsed : [];
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...list, record]));
    } catch {
      // Ignore storage quota or private browsing errors so confirmation still renders.
    }

    setSubmitted(record);
  };

  if (submitted) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-[#F472B6]/60 bg-pink-50/80 dark:bg-[#EC4899]/10 p-6 sm:p-8 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EC4899] px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
              Application Received
            </span>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white pt-1">
              Thank you, {submitted.applicantName}!
            </h3>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Your request for{" "}
              <span className="font-semibold text-[#DB2777] dark:text-[#F472B6]">
                {submitted.programLabel}
              </span>{" "}
              has been saved locally for review.
            </p>
          </div>
          <div className="rounded-xl border border-pink-200 dark:border-[#EC4899]/40 bg-white dark:bg-neutral-900 px-4 py-2.5 text-left sm:text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Reference ID
            </p>
            <p className="font-mono text-base font-bold text-[#EC4899]">
              {submitted.referenceId}
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-pink-200/80 dark:border-gray-800 bg-white dark:bg-neutral-900 p-4 text-sm">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
              Institution / Organization
            </dt>
            <dd className="font-medium text-gray-900 dark:text-gray-100 mt-0.5">
              {submitted.organization}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
              Requested Kit
            </dt>
            <dd className="font-medium text-gray-900 dark:text-gray-100 mt-0.5">
              {submitted.kitType} (×{submitted.quantity})
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
              Contact
            </dt>
            <dd className="font-medium text-gray-900 dark:text-gray-100 mt-0.5">
              {submitted.email} · {submitted.phone}
            </dd>
          </div>
          {submitted.attachmentName && (
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Selected Document
              </dt>
              <dd className="font-medium text-gray-900 dark:text-gray-100 mt-0.5 truncate">
                {submitted.attachmentName}
              </dd>
            </div>
          )}
        </dl>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
          >
            Submit Another Application
          </button>
          <Link
            href="/shop"
            className="rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors"
          >
            Browse Art Supplies
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-pink-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-6 sm:p-8 shadow-sm space-y-6"
    >
      {/* Program Selector */}
      <fieldset className="space-y-3">
        <legend className="text-sm font-bold text-gray-900 dark:text-white">
          Select Support Program <span className="text-[#EC4899]">*</span>
        </legend>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {PROGRAM_OPTIONS.map((opt) => {
            const isSelected = program === opt.value;
            return (
              <label
                key={opt.value}
                className={`relative flex cursor-pointer flex-col gap-1.5 rounded-xl border p-4 transition-all ${
                  isSelected
                    ? "border-[#EC4899] bg-pink-50 dark:bg-[#EC4899]/15 ring-2 ring-[#F472B6]/40"
                    : "border-gray-200 dark:border-gray-800 bg-gray-50/70 dark:bg-neutral-950/60 hover:border-[#F472B6]"
                }`}
              >
                <input
                  type="radio"
                  name="supportProgram"
                  value={opt.value}
                  checked={isSelected}
                  onChange={() => setProgram(opt.value)}
                  className="sr-only"
                />
                <span className="inline-flex w-fit items-center rounded-full bg-[#EC4899]/10 dark:bg-[#F472B6]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#DB2777] dark:text-[#F9A8D4]">
                  {opt.badge}
                </span>
                <span className="text-sm font-bold text-gray-900 dark:text-white">
                  {opt.label}
                </span>
              </label>
            );
          })}
        </div>
        <p className="rounded-lg border border-pink-100 dark:border-[#EC4899]/30 bg-pink-50/60 dark:bg-[#EC4899]/10 px-4 py-2.5 text-xs sm:text-sm text-gray-700 dark:text-gray-300">
          {activeProgram.summary}
        </p>
      </fieldset>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/50 px-4 py-3 text-sm text-red-700 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {/* Contact & Organization Details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="support-name"
            className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1"
          >
            Applicant / Contact Name <span className="text-[#EC4899]">*</span>
          </label>
          <input
            id="support-name"
            type="text"
            required
            placeholder="Full name of applicant or guardian"
            value={applicantName}
            onChange={(e) => setApplicantName(e.target.value)}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-neutral-950 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:border-[#EC4899] focus:outline-none focus:ring-2 focus:ring-[#F472B6]/40"
          />
        </div>

        <div>
          <label
            htmlFor="support-email"
            className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1"
          >
            Email Address <span className="text-[#EC4899]">*</span>
          </label>
          <input
            id="support-email"
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-neutral-950 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:border-[#EC4899] focus:outline-none focus:ring-2 focus:ring-[#F472B6]/40"
          />
        </div>

        <div>
          <label
            htmlFor="support-phone"
            className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1"
          >
            Phone Number <span className="text-[#EC4899]">*</span>
          </label>
          <input
            id="support-phone"
            type="tel"
            required
            placeholder="e.g. +880 1XXX-XXXXXX"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-neutral-950 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:border-[#EC4899] focus:outline-none focus:ring-2 focus:ring-[#F472B6]/40"
          />
        </div>

        <div>
          <label
            htmlFor="support-organization"
            className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1"
          >
            School / Center / Organization{" "}
            <span className="text-[#EC4899]">*</span>
          </label>
          <input
            id="support-organization"
            type="text"
            required
            placeholder="Name of institution, shelter, or school"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-neutral-950 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:border-[#EC4899] focus:outline-none focus:ring-2 focus:ring-[#F472B6]/40"
          />
        </div>
      </div>

      {/* Program Verification & Supply Selection */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="sm:col-span-1">
          <label
            htmlFor="support-verification-id"
            className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1"
          >
            {activeProgram.idLabel}
          </label>
          <input
            id="support-verification-id"
            type="text"
            placeholder={activeProgram.idPlaceholder}
            value={verificationId}
            onChange={(e) => setVerificationId(e.target.value)}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-neutral-950 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:border-[#EC4899] focus:outline-none focus:ring-2 focus:ring-[#F472B6]/40"
          />
        </div>

        <div className="sm:col-span-1">
          <label
            htmlFor="support-kit-type"
            className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1"
          >
            Requested Art Kit
          </label>
          <select
            id="support-kit-type"
            value={kitType}
            onChange={(e) => setKitType(e.target.value)}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-neutral-950 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:border-[#EC4899] focus:outline-none focus:ring-2 focus:ring-[#F472B6]/40"
          >
            {KIT_OPTIONS.map((kit) => (
              <option key={kit} value={kit}>
                {kit}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-1">
          <label
            htmlFor="support-quantity"
            className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1"
          >
            Number of Kits
          </label>
          <input
            id="support-quantity"
            type="number"
            min={1}
            max={200}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-neutral-950 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:border-[#EC4899] focus:outline-none focus:ring-2 focus:ring-[#F472B6]/40"
          />
        </div>
      </div>

      {/* Supporting Document */}
      <div>
        <label
          htmlFor="support-document"
          className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1"
        >
          Supporting Document (optional)
        </label>
        <input
          id="support-document"
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={(e) => {
            const file = e.target.files?.[0];
            setAttachmentName(file ? file.name : null);
          }}
          className="block w-full text-sm text-gray-600 dark:text-gray-300 file:mr-4 file:rounded-lg file:border-0 file:bg-pink-100 dark:file:bg-[#EC4899]/20 file:px-4 file:py-2 file:text-xs file:font-bold file:text-[#DB2777] dark:file:text-[#F9A8D4] hover:file:bg-pink-200 dark:hover:file:bg-[#EC4899]/30 file:cursor-pointer"
        />
        <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
          {activeProgram.docHint} Saved as a filename reference only in this demo.
        </p>
      </div>

      {/* Notes */}
      <div>
        <label
          htmlFor="support-notes"
          className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1"
        >
          How Will These Supplies Help?
        </label>
        <textarea
          id="support-notes"
          rows={4}
          placeholder="Share any sensory preferences, age group details, or specific art supplies needed..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-neutral-950 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:border-[#EC4899] focus:outline-none focus:ring-2 focus:ring-[#F472B6]/40"
        />
      </div>

      {/* Confirmation Checkbox */}
      <label className="flex items-start gap-2.5 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
        <input
          type="checkbox"
          checked={confirmed}
          onChange={(e) => setConfirmed(e.target.checked)}
          className="mt-1 h-4 w-4 rounded border-gray-300 accent-[#EC4899]"
        />
        <span>
          I confirm that the details above are accurate and understand that
          TuliNova&apos;s community support team may follow up to verify
          eligibility.
        </span>
      </label>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Demo mode: applications are stored in your browser&apos;s localStorage.
        </p>
        <button
          type="submit"
          className="rounded-xl bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-6 py-3 text-sm font-bold text-white shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
        >
          Submit Support Application
        </button>
      </div>
    </form>
  );
}
