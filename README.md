# Anteroid

**Anteroid** ([anteroid.vercel.app](https://anteroid.vercel.app)) adalah aplikasi web **PWA Penjelajahan Antariksa 3D Interaktif** berbasis data real-time **NASA Open APIs** dan **CelesTrak**, dirancang dengan antarmuka *HUD Mission Control* futuristik untuk eksplorasi Tata Surya, pelacakan ISS & satelit Indonesia, radar asteroid dekat Bumi, cuaca Matahari, dan pemandu langit malam Indonesia.

## Fitur Utama

- **Tata Surya 3D Real-Time**: Matahari berpendar (*Fresnel corona shader* + Bloom), 8 planet & Bulan bertekstur 2K berbasis data NASA, shader siang-malam Bumi (lampu kota malam & awan dinamis), cincin Saturnus ber-UV radial, serta Sabuk Asteroid Utama (`InstancedMesh`).
- **Mission Control HUD & Ensiklopedia**: Navigasi *fly-to* sinematik, *Command Palette* pencarian cepat (`/`), **Time Warp** & **Mesin Waktu** (cek posisi planet saat tanggal lahir/momen sejarah), **Simulator Berat Badan & Umur di Planet**, serta **Galeri Foto Asli NASA** dengan *lightbox*.
- **Orbit Bumi 3D (ISS, Satelit Indonesia & Radar Asteroid)**: Pelacak real-time via `satellite.js` (SGP4) untuk **ISS** dan 5 satelit Indonesia (**SATRIA-1**, **Telkom-4 Merah Putih**, **Merah Putih 2**, **LAPAN-A3/BRIN**, **BRIsat**) + visualisasi 3D **Radar Asteroid NASA (NeoWs)** lengkap dengan perbandingan ukuran lokal Indonesia.
- **Deep Space & Langit Malam Indonesia**: **APOD Cinema** + **Mata Bumi (DSCOVR EPIC & EONET)**, **Monitor Badai Matahari (DONKI)** di Matahari 3D, **Mode Pesawat Bebas (*Free-Fly* 6-DOF + Touch Joystick)**, **Ambient Space Audio (Web Audio API)**, dan **Pemandu Langit Malam Indonesia** (Fase Bulan, Gerhana, & Kalender Hujan Meteor).
- **Performa & PWA**: *Spacecraft Boot Loading Screen*, deteksi otomatis mode grafis Hemat di HP, Service Worker caching tekstur 2K, OpenGraph share preview, dan dukungan *Install App (PWA)*.

## Tech Stack

- **Framework**: Next.js 16 (App Router + Turbopack + `cacheComponents`) + React 19 + TypeScript
- **3D & Astronomi**: Three.js, React Three Fiber v9, Drei v10, Postprocessing, `astronomy-engine`, `satellite.js` v6
- **UI & State**: Tailwind CSS 4, Zustand, Lucide Icons, Web Audio API
- **Data API (Server-Side Cached Proxy)**: NASA Open APIs (`APOD` + fallback `science.nasa.gov`, `NeoWs`, `DONKI`, `EPIC`, `EONET`, `NASA Image Library`), `wheretheiss.at` + fallback `open-notify.org`, dan CelesTrak TLE
- **Deployment**: Vercel (`anteroid.vercel.app`)

## Pintasan Keyboard

| Tombol | Fungsi |
|---|---|
| `/` atau `Ctrl+K` | Buka pencarian cepat objek |
| `Space` | Putar / jeda simulasi orbit |
| `←` / `→` | Pindah antar objek langit |
| `F` | Toggle Mode Pesawat Bebas (*Free-Fly* WASD + Q/E) |
| `H` | Mode Sinematik (sembunyikan / tampilkan HUD) |
| `Esc` | Tutup modal atau kembali ke Overview Tata Surya |

## Menjalankan Secara Lokal

```bash
npm install
cp .env.example .env.local   # Isi NASA_API_KEY dari https://api.nasa.gov/
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

## Atribusi

- Data ilmiah & citra misi: **NASA Open APIs** & **NASA Science**.
- Data elemen orbit satelit (TLE): **CelesTrak**.
- Tekstur planet 2K: **Solar System Scope** (CC BY 4.0) berbasis data elevasi & citra NASA — lihat `public/textures/ATTRIBUTION.md`.
