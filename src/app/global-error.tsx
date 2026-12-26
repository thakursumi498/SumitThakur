"use client";

import { useState } from "react";
import Link from "next/link";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

const MAX_RETRIES = 2;

/**
 * Self-contained root Global Error Boundary (Phase 10.1 Section 23).
 *
 * Renders valid HTML with zero external context dependencies when the root layout fails,
 * preventing blank crashes, infinite reset loops, or technical stack-trace leakage.
 */
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  const [retries, setRetries] = useState(0);
  const canRetry = retries < MAX_RETRIES;

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "2rem",
          backgroundColor: "#1C1D20",
          color: "#FFFFFF",
          fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        }}
      >
        <main style={{ maxWidth: "36rem", width: "100%" }}>
          <p
            style={{
              margin: 0,
              fontSize: "0.75rem",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#B5B7BA",
            }}
          >
            Unexpected Error
          </p>
          <h1
            style={{
              marginTop: "0.85rem",
              marginBottom: "0.75rem",
              fontSize: "clamp(1.75rem, 4vw, 2.5rem)",
              fontWeight: 500,
              lineHeight: 1.15,
              letterSpacing: "-0.02em",
            }}
          >
            Something interrupted this page.
          </h1>
          <p style={{ margin: 0, fontSize: "1rem", lineHeight: 1.6, color: "#B5B7BA" }}>
            No personal data was exposed. You can retry loading or return to the homepage.
          </p>
          {error.digest ? (
            <p
              style={{
                marginTop: "0.75rem",
                fontSize: "0.8rem",
                fontFamily: "monospace",
                color: "#999D9E",
              }}
            >
              Reference: {error.digest}
            </p>
          ) : null}
          <div style={{ marginTop: "1.75rem", display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
            {canRetry ? (
              <button
                type="button"
                onClick={() => {
                  setRetries((n) => n + 1);
                  reset();
                }}
                style={{
                  cursor: "pointer",
                  border: "none",
                  borderRadius: "9999px",
                  padding: "0.75rem 1.5rem",
                  backgroundColor: "#455CE9",
                  color: "#FFFFFF",
                  fontSize: "0.9rem",
                  fontWeight: 500,
                }}
              >
                Try again
              </button>
            ) : null}
            <Link
              href="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                borderRadius: "9999px",
                border: "1px solid rgba(255, 255, 255, 0.25)",
                padding: "0.75rem 1.5rem",
                color: "#FFFFFF",
                textDecoration: "none",
                fontSize: "0.9rem",
                fontWeight: 500,
              }}
            >
              Return home
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
