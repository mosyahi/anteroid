import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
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
            "radial-gradient(circle at 30% 25%, #0e7490 0%, #020617 70%)",
          position: "relative",
        }}
      >
        <div
          style={{
            width: 132,
            height: 44,
            borderRadius: "50%",
            border: "6px solid rgba(34, 211, 238, 0.85)",
            transform: "rotate(-24deg)",
            position: "absolute",
          }}
        />
        <div
          style={{
            width: 78,
            height: 78,
            borderRadius: "50%",
            background:
              "radial-gradient(circle at 32% 30%, #67e8f9 0%, #0284c7 48%, #0f172a 100%)",
          }}
        />
        <div
          style={{
            width: 14,
            height: 14,
            borderRadius: "50%",
            background: "#fbbf24",
            position: "absolute",
            top: 34,
            right: 34,
          }}
        />
      </div>
    ),
    { ...size }
  );
}
