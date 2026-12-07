import { ImageResponse } from "next/og";

export const size = {
  width: 512,
  height: 512,
};
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background:
            "radial-gradient(circle at 30% 25%, #0e7490 0%, #020617 68%)",
          borderRadius: 96,
          position: "relative",
        }}
      >
        {/* Outer orbital ring */}
        <div
          style={{
            width: 356,
            height: 120,
            borderRadius: "50%",
            border: "14px solid rgba(34, 211, 238, 0.85)",
            transform: "rotate(-24deg)",
            position: "absolute",
          }}
        />
        {/* Core planet sphere */}
        <div
          style={{
            width: 210,
            height: 210,
            borderRadius: "50%",
            background:
              "radial-gradient(circle at 32% 30%, #67e8f9 0%, #0284c7 48%, #0f172a 100%)",
            boxShadow: "0 0 60px rgba(34, 211, 238, 0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        />
        {/* Orbiting satellite dot */}
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: "50%",
            background: "#fbbf24",
            boxShadow: "0 0 24px #fbbf24",
            position: "absolute",
            top: 96,
            right: 98,
          }}
        />
      </div>
    ),
    { ...size }
  );
}
