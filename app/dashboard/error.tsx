"use client";

export default function DashboardError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <main className="error-shell">
      <div className="error-card">
        <h1>The dashboard could not load</h1>
        <p>{error.message}</p>
        <button type="button" className="primary-button" onClick={reset}>
          Try again
        </button>
      </div>
    </main>
  );
}
