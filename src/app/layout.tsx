import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://anteroid.vercel.app"),
  title: {
    default: "Anteroid — Penjelajah Antariksa 3D & Data Real-Time NASA",
    template: "%s | Anteroid",
  },
  description:
    "Jelajahi Tata Surya 3D secara interaktif, pantau posisi ISS & satelit Indonesia, radar asteroid dekat Bumi, cuaca matahari, dan arsip resmi NASA secara real-time.",
  openGraph: {
    title: "Anteroid — Penjelajah Antariksa 3D & Data Real-Time NASA",
    description:
      "Eksplorasi Tata Surya 3D interaktif, radar asteroid dekat Bumi, pelacak ISS, dan data live NASA Open APIs.",
    url: "https://anteroid.vercel.app",
    siteName: "Anteroid",
    locale: "id_ID",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans selection:bg-cyan-500/30 selection:text-cyan-100">
        {children}
      </body>
    </html>
  );
}
