import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { PwaRegister } from "@/components/PwaRegister";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#020617",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://anteroid.vercel.app"),
  title: {
    default: "Anteroid — Penjelajah Antariksa 3D & Data Real-Time NASA",
    template: "%s | Anteroid",
  },
  description:
    "Jelajahi Tata Surya 3D secara interaktif, pantau posisi ISS & satelit Indonesia (SATRIA-1, Merah Putih, LAPAN-A3), radar asteroid dekat Bumi, cuaca matahari, dan langit malam Indonesia secara real-time.",
  keywords: [
    "Anteroid",
    "Tata Surya 3D",
    "NASA Open API",
    "Pelacak ISS",
    "Satelit Indonesia",
    "SATRIA-1",
    "Radar Asteroid",
    "Astronomi Indonesia",
    "APOD NASA",
  ],
  applicationName: "Anteroid",
  appleWebApp: {
    capable: true,
    title: "Anteroid",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    title: "Anteroid — Penjelajah Antariksa 3D & Data Real-Time NASA",
    description:
      "Eksplorasi Tata Surya 3D interaktif, pelacak ISS & satelit Indonesia, radar asteroid dekat Bumi, cuaca matahari, dan APOD Cinema.",
    url: "https://anteroid.vercel.app",
    siteName: "Anteroid",
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Anteroid — Penjelajah Antariksa 3D & Data Real-Time NASA",
    description:
      "Jelajahi Tata Surya 3D, pelacak satelit Indonesia (SATRIA-1, Merah Putih), radar asteroid NASA NeoWs, dan langit malam Nusantara.",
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
        <PwaRegister />
      </body>
    </html>
  );
}
