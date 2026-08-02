"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { signIn, signUp } from "@/lib/actions";

type Mode = "login" | "signup";

export function AuthForm({ mode }: { mode: Mode }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const isLogin = mode === "login";

  return (
    <div className="atmosphere flex min-h-screen items-center justify-center px-6 py-16">
      <div className="page-enter w-full max-w-md rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-8 shadow-[var(--shadow)]">
        <p className="brand text-3xl text-[var(--ink)]">TideNote</p>
        <h1 className="mt-3 text-xl font-semibold text-[var(--ink)]">
          {isLogin ? "Welcome back" : "Create your studio"}
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          {isLogin
            ? "Log in with your email to open your notebooks."
            : "Email and password — your notes stay private behind Supabase RLS."}
        </p>

        <form
          className="mt-8 space-y-4"
          action={(formData) => {
            setError(null);
            startTransition(async () => {
              const result = isLogin ? await signIn(formData) : await signUp(formData);
              if (result?.error) {
                setError(result.error);
              }
            });
          }}
        >
          <label className="block text-sm font-medium text-[var(--ink)]">
            Email
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              className="mt-1.5 w-full rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-[var(--ink)] outline-none transition focus:border-[var(--accent)]"
            />
          </label>
          <label className="block text-sm font-medium text-[var(--ink)]">
            Password
            <input
              name="password"
              type="password"
              required
              minLength={6}
              autoComplete={isLogin ? "current-password" : "new-password"}
              className="mt-1.5 w-full rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-[var(--ink)] outline-none transition focus:border-[var(--accent)]"
            />
          </label>

          {error ? (
            <p className="status-fade text-sm text-[var(--warn)]" role="alert">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-md bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
          >
            {pending ? "Working…" : isLogin ? "Log in" : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-sm text-[var(--muted)]">
          {isLogin ? (
            <>
              New here?{" "}
              <Link href="/signup" className="font-medium text-[var(--accent)]">
                Create an account
              </Link>
            </>
          ) : (
            <>
              Already writing?{" "}
              <Link href="/login" className="font-medium text-[var(--accent)]">
                Log in
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
