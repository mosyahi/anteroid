# Anteroid

**Anteroid** (`anteroid.vercel.app`) adalah aplikasi web penjelajahan antariksa 3D interaktif berbasis data real-time **NASA Open APIs**, dirancang dengan tampilan *HUD Mission Control* futuristik untuk eksplorasi Tata Surya, pelacakan satelit & ISS, radar asteroid dekat Bumi, serta cuaca antariksa langsung dari browser.

## Fitur Utama (Roadmap)

- **Tata Surya 3D Interaktif & Real-Time**: Matahari berpendar, 8 planet & Bulan bertekstur resolusi tinggi, sabuk asteroid (`InstancedMesh`), serta perhitungan orbit sesuai waktu nyata + *Time Warp*.
- **HUD Mission Control & Ensiklopedia**: Navigasi *fly-to* sinematik antar planet, fakta ilmiah Bahasa Indonesia, simulator berat badan & umur di planet lain, serta galeri arsip NASA.
- **Orbit Bumi 3D**: Pelacak real-time **ISS** dan satelit Indonesia (SATRIA-1, Telkom Merah Putih) + visualisasi **Radar Asteroid (NASA NeoWs)**.
- **Live Data NASA**: **APOD Cinema** (Astronomy Picture of the Day), pantauan **Cuaca Matahari (DONKI)**, **Bumi Hari Ini (EPIC & EONET)**, dan mode jelajah bebas (*Free-Fly*).

## Tech Stack

- **Framework**: Next.js 16 (App Router + Turbopack) + TypeScript
- **Styling**: Tailwind CSS 4
- **3D & Astronomi** *(Step 2+)*: Three.js, React Three Fiber, Drei, Postprocessing, `astronomy-engine`, `satellite.js`, Zustand
- **Data API**: NASA Open APIs (`api.nasa.gov`, `images-api.nasa.gov`), `api.wheretheiss.at`, CelesTrak
- **Deployment**: Vercel (`anteroid.vercel.app`)

## Struktur Folder Modular

```text
public/
└── textures/              # Tekstur planet & objek 3D resolusi tinggi (terkompresi)
src/
├── app/
│   └── api/nasa/          # Server-side proxy & caching untuk NASA Open APIs
├── components/            # Komponen UI reusable lintas modul
├── features/
│   ├── cosmos-3d/         # Scene 3D Tata Surya, planet, orbit, kamera & shader
│   ├── hud/               # Antarmuka Mission Control, navigator, time warp & panel info
│   └── nasa/              # Integrasi data NASA (APOD, NeoWs, DONKI, EPIC, EONET, Media)
├── lib/                   # Utilitas umum, formatter & helper astronomi
└── types/                 # Definisi tipe TypeScript bersama
```

## Menjalankan Secara Lokal

1. Instal dependensi:

   ```bash
   npm install
   ```

2. Salin `.env.example` menjadi `.env.local` dan isi `NASA_API_KEY` milikmu dari [api.nasa.gov](https://api.nasa.gov/):

   ```bash
   cp .env.example .env.local
   ```

3. Jalankan server pengembangan:

   ```bash
   npm run dev
   ```

Buka [http://localhost:3000](http://localhost:3000) di browser.

## Deployment di Vercel

1. Import repository `mosyahi/anteroid` ke Vercel dengan nama project `anteroid`.
2. Tambahkan `NASA_API_KEY` di **Vercel → Settings → Environment Variables** (untuk *Production*, *Preview*, dan *Development*).
3. Deploy — setiap push ke `main` dan Pull Request akan otomatis ter-build.

## Tahapan Pengembangan

- **Step 0 (`main`)**: Inisialisasi Next.js, struktur modular, `.env.example`, GitHub & koneksi Vercel.
- **Step 1 (`feat/nasa-api`)**: Proxy aman NASA API + caching server-side.
- **Step 2 (`feat/solar-system-3d`)**: Mesin 3D Tata Surya, tekstur planet, dan kontrol kamera.
- **Step 3 (`feat/mission-hud`)**: HUD Mission Control, Time Warp & ensiklopedia planet.
- **Step 4 (`feat/earth-orbit-radar`)**: Pelacak ISS, satelit Indonesia & Radar Asteroid 3D.
- **Step 5 (`feat/deep-space-explore`)**: APOD Cinema, Cuaca Matahari (DONKI) & mode Free-Fly.
- **Step 6 (`chore/perf-pwa`)**: Optimasi performa, loading spacecraft boot, SEO & PWA.
