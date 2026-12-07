import { ImageResponse } from "next/og";

export const alt = "Anteroid — Penjelajah Antariksa 3D & Data Real-Time NASA";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "radial-gradient(circle at 82% 28%, rgba(34,211,238,0.24) 0%, rgba(15,23,42,0.5) 36%, #020617 74%)",
          color: "#f8fafc",
          position: "relative",
        }}
      >
        {/* Decorative Ringed Planet Emblem on Right */}
        <div
          style={{
            position: "absolute",
            right: 96,
            top: 155,
            width: 280,
            height: 280,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: 340,
              height: 108,
              borderRadius: "50%",
              border: "8px solid rgba(34, 211, 238, 0.7)",
              transform: "rotate(-22deg)",
              position: "absolute",
            }}
          />
          <div
            style={{
              width: 186,
              height: 186,
              borderRadius: "50%",
              background:
                "radial-gradient(circle at 30% 30%, #67e8f9 0%, #0284c7 48%, #0f172a 100%)",
              boxShadow: "0 0 80px rgba(34,211,238,0.45)",
            }}
          />
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: "50%",
              background: "#fbbf24",
              position: "absolute",
              top: 28,
              right: 22,
            }}
          />
        </div>

        {/* Top Badge */}
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              background: "#22d3ee",
            }}
          />
          <span
            style={{
              fontSize: 20,
              letterSpacing: "0.24em",
              color: "#67e8f9",
              textTransform: "uppercase",
              fontWeight: 700,
            }}
          >
            3D SOLAR SYSTEM · NASA OPEN APIS
          </span>
        </div>

        {/* Main Title & Tagline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            maxWidth: 720,
            gap: 18,
          }}
        >
          <span
            style={{
              fontSize: 82,
              fontWeight: 800,
              letterSpacing: "0.14em",
              lineHeight: 1.05,
              color: "#ffffff",
            }}
          >
            ANTEROID
          </span>
          <span
            style={{
              fontSize: 28,
              lineHeight: 1.4,
              color: "#cbd5e1",
            }}
          >
            Penjelajah Tata Surya 3D Interaktif, Pelacak ISS &amp; Satelit
            Indonesia, Radar Asteroid, dan Langit Malam Nusantara.
          </span>
        </div>

        {/* Bottom Feature Pills & URL */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", gap: 12 }}>
            {[
              "Tata Surya 3D",
              "Satelit Indonesia",
              "Radar NeoWs",
              "APOD Cinema",
              "Free-Fly",
            ].map((pill) => (
              <span
                key={pill}
                style={{
                  padding: "8px 18px",
                  borderRadius: 999,
                  border: "1px solid rgba(148, 163, 184, 0.3)",
                  background: "rgba(15, 23, 42, 0.8)",
                  fontSize: 18,
                  color: "#e2e8f0",
                }}
              >
                {pill}
              </span>
            ))}
          </div>

          <span
            style={{
              fontSize: 22,
              color: "#38bdf8",
              fontWeight: 600,
            }}
          >
            anteroid.vercel.app
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
