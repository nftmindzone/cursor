import Link from "next/link";

export default function HomePage() {
  return (
    <div className="atmosphere min-h-screen">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <p className="brand text-2xl text-[var(--ink)] md:text-3xl">TideNote</p>
        <nav className="flex items-center gap-3 text-sm font-medium text-[var(--muted)]">
          <Link href="/login" className="rounded-md px-3 py-2 transition hover:text-[var(--ink)]">
            Log in
          </Link>
          <Link
            href="/signup"
            className="rounded-md bg-[var(--ink)] px-4 py-2 text-[var(--surface)] transition hover:bg-[var(--accent)]"
          >
            Get started
          </Link>
        </nav>
      </header>

      <main className="mx-auto flex min-h-[calc(100vh-5.5rem)] w-full max-w-6xl flex-col justify-center px-6 pb-20 pt-10">
        <div className="fade-in max-w-3xl">
          <h1 className="brand text-5xl leading-[1.05] tracking-[-0.04em] text-[var(--ink)] md:text-7xl">
            TideNote
          </h1>
          <p className="mt-6 max-w-xl text-lg text-[var(--muted)] md:text-xl">
            Write in a quiet coastal studio — markdown notes, notebooks, and tags that stay out of
            your way.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Link
              href="/signup"
              className="rounded-md bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110"
            >
              Start writing
            </Link>
            <Link
              href="/login"
              className="rounded-md border border-[var(--line)] bg-[var(--surface)] px-5 py-3 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--accent)]"
            >
              I already have an account
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
