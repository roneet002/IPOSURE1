import Link from "next/link";
import { poppins } from "@/lib/fonts";
import "./globals.css";

export default function GlobalNotFound() {
  return (
    <html lang="en" className={poppins.variable}>
      <body>
        <main style={{ fontFamily: "var(--font-poppins), system-ui, sans-serif", padding: "4rem 1.5rem", textAlign: "center" }}>
          <p style={{ color: "#D32F2F", fontWeight: 800, letterSpacing: "0.1em", fontSize: "12px" }}>
            404
          </p>
          <h1 style={{ fontSize: "clamp(1.8rem, 4vw, 2.6rem)", fontWeight: 900, lineHeight: 1.18, margin: "0.5rem 0" }}>
            Page not found
          </h1>
          <p style={{ color: "#555", marginBottom: "1.5rem" }}>
            The page you are looking for does not exist.
          </p>
          <Link
            href="/en"
            style={{
              display: "inline-block",
              background: "#D32F2F",
              color: "#fff",
              fontWeight: 700,
              padding: "0.6rem 1.4rem",
              borderRadius: "0.5rem",
              textDecoration: "none",
            }}
          >
            Go to MoneyNaama →
          </Link>
        </main>
      </body>
    </html>
  );
}
