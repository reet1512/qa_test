"use client";

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body>
        <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#0B1020", color: "#F3F4F6", padding: 24 }}>
          <section style={{ maxWidth: 520, border: "1px solid #1F2937", borderRadius: 12, background: "#111827", padding: 24 }}>
            <h1 style={{ margin: 0, fontSize: 20 }}>Agentic QA recovered from a frontend error</h1>
            <p style={{ color: "#9CA3AF", lineHeight: 1.6 }}>{error.message || "Unexpected rendering error."}</p>
            <button
              onClick={reset}
              style={{ border: "1px solid #3B82F6", borderRadius: 10, background: "#3B82F6", color: "white", padding: "10px 14px", cursor: "pointer" }}
            >
              Retry
            </button>
          </section>
        </main>
      </body>
    </html>
  );
}
