"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="error-shell">
      <div className="error-card">
        <h1>Something went wrong</h1>
        <p>{error.message || "An unexpected error occurred while loading ContentFlow."}</p>
        <button type="button" className="primary-button" onClick={reset}>
          Try again
        </button>
      </div>
    </main>
  );
}
