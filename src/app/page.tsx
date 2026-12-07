const MODULES = [
  {
    step: "Step 1",
    name: "NASA API Proxy",
    path: "src/app/api/nasa",
    desc: "APOD, NeoWs Asteroid Radar, DONKI Space Weather, EPIC/EONET & ISS.",
  },
  {
    step: "Step 2",
    name: "Cosmos 3D Engine",
    path: "src/features/cosmos-3d",
    desc: "Tata Surya 3D interaktif real-time, tekstur NASA & sabuk asteroid.",
  },
  {
    step: "Step 3",
    name: "Mission Control HUD",
    path: "src/features/hud",
    desc: "Navigator cepat, Time Warp, ensiklopedia & inspeksi planet.",
  },
  {
    step: "Step 4+",
    name: "Orbit Bumi & Deep Space",
    path: "src/features/nasa",
    desc: "Pelacak ISS & satelit Indonesia, APOD Cinema & mode Free-Fly.",
  },
];

export default function Home() {
  return (
    <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-6 py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(34,211,238,0.14),transparent_55%),radial-gradient(ellipse_at_bottom,rgba(99,102,241,0.12),transparent_55%)]"
      />

      <div className="relative z-10 w-full max-w-3xl space-y-10 text-center">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-950/40 px-3.5 py-1 text-xs font-medium tracking-wider text-cyan-300 uppercase backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
            Step 0 &middot; Mission Control Initialized
          </div>

          <h1 className="bg-gradient-to-b from-white via-slate-100 to-slate-400 bg-clip-text text-5xl font-bold tracking-tight text-transparent sm:text-6xl">
            ANTEROID
          </h1>

          <p className="mx-auto max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Penjelajah Antariksa 3D interaktif berbasis data real-time{" "}
            <span className="font-medium text-cyan-300">NASA Open APIs</span>.
            Fondasi modular siap dikembangkan bertahap dan terhubung ke Vercel.
          </p>
        </div>

        <section
          aria-label="Struktur Modul Anteroid"
          className="grid gap-3 text-left sm:grid-cols-2"
        >
          {MODULES.map((mod) => (
            <div
              key={mod.name}
              className="rounded-xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-100">
                  {mod.name}
                </span>
                <span className="rounded bg-white/5 px-2 py-0.5 font-mono text-[11px] text-cyan-300">
                  {mod.step}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {mod.desc}
              </p>
              <p className="mt-2 font-mono text-[11px] text-slate-500">
                {mod.path}
              </p>
            </div>
          ))}
        </section>

        <footer className="text-xs text-slate-500">
          Target produksi:{" "}
          <span className="font-mono text-slate-300">anteroid.vercel.app</span>
        </footer>
      </div>
    </main>
  );
}
