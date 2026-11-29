"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";

interface AdminPasswordModalProps {
  onAuthenticated: () => void;
  onCancel: () => void;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export const AdminPasswordModal: React.FC<AdminPasswordModalProps> = ({
  onAuthenticated,
  onCancel,
}) => {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const passwordInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    passwordInput.current?.focus();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        setError(
          isRecord(result) && typeof result.error === "string"
            ? result.error
            : `Sign-in failed (${response.status}).`
        );
        return;
      }

      setPassword("");
      onAuthenticated();
    } catch {
      setError("Could not reach the sign-in service. Check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      onKeyDown={(event) => {
        if (event.key === "Escape" && !isSubmitting) onCancel();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-password-title"
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-7"
      >
        <h2 id="admin-password-title" className="text-xl font-bold tracking-tight text-slate-900">
          Admin sign-in
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Enter the admin password to open assessment tools.
        </p>

        <form className="mt-5" onSubmit={handleSubmit}>
          <label htmlFor="admin-password" className="block text-sm font-medium text-slate-700">
            Password
          </label>
          <input
            ref={passwordInput}
            id="admin-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={isSubmitting}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 shadow-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20 disabled:bg-slate-100"
          />
          {error && (
            <p className="mt-2 text-sm text-rose-700" role="alert">
              {error}
            </p>
          )}
          <div className="mt-5 flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:opacity-50"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={isSubmitting || password.length === 0}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Checking..." : "Open Admin"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};
