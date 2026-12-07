import { ApiTelemetryPanel } from "@/features/nasa/components/ApiTelemetryPanel";

export default function Home() {
  return (
    <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-6 py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(34,211,238,0.14),transparent_55%),radial-gradient(ellipse_at_bottom,rgba(99,102,241,0.12),transparent_55%)]"
      />

      <div className="relative z-10 w-full max-w-4xl space-y-10 text-center">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-950/40 px-3.5 py-1 text-xs font-medium tracking-wider text-cyan-300 uppercase backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
            Step 1 &middot; NASA API Proxy &amp; Caching Online
          </div>

          <h1 className="bg-gradient-to-b from-white via-slate-100 to-slate-400 bg-clip-text text-5xl font-bold tracking-tight text-transparent sm:text-6xl">
            ANTEROID
          </h1>

          <p className="mx-auto max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Penjelajah Antariksa 3D interaktif berbasis data real-time{" "}
            <span className="font-medium text-cyan-300">NASA Open APIs</span>.
            Lapisan server proxy &amp; caching siap memasok mesin Tata Surya 3D
            di tahap berikutnya.
          </p>
        </div>

        <ApiTelemetryPanel />

        <footer className="text-xs text-slate-500">
          Target produksi:{" "}
          <span className="font-mono text-slate-300">anteroid.vercel.app</span>{" "}
          &middot; Branch aktif:{" "}
          <span className="font-mono text-cyan-300/80">feat/nasa-api</span>
        </footer>
      </div>
    </main>
  );
}
