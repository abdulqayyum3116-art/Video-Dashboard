"use client";

export default function DashboardError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
      <div style={{ textAlign: "center", maxWidth: 480 }}>
        <h1 style={{ fontFamily: "var(--font-display)", marginBottom: 8 }}>The dashboard could not load</h1>
        <p style={{ color: "#667085", lineHeight: 1.6 }}>{error.message}</p>
        <button className="primary-button" onClick={reset}>Try again</button>
      </div>
    </main>
  );
}
