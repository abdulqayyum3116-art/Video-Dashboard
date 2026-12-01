import Link from "next/link";

export default function NotFound() {
  return (
    <main className="error-shell">
      <div className="error-card">
        <h1>Page not found</h1>
        <p>The page you requested does not exist in ContentFlow.</p>
        <Link href="/dashboard" className="primary-button" style={{ textDecoration: "none" }}>
          Back to dashboard
        </Link>
      </div>
    </main>
  );
}
