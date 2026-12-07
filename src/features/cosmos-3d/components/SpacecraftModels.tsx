"use client";

import * as THREE from "three";

/** Model 3D ISS: truss pusat, modul bertekanan, dan 4 pasang sayap panel surya emas */
export function Iss3DModel({ scale = 1 }: { scale?: number }) {
  return (
    <group scale={scale}>
      {/* Truss utama */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <boxGeometry args={[0.022, 0.34, 0.022]} />
        <meshStandardMaterial color="#d4d4d8" metalness={0.7} roughness={0.35} />
      </mesh>
      {/* Modul bertekanan pusat */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.024, 0.024, 0.14, 12]} />
        <meshStandardMaterial color="#f4f4f5" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* 4 pasang panel surya */}
      {[-0.14, -0.095, 0.095, 0.14].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0, 0.085]}>
            <boxGeometry args={[0.028, 0.004, 0.12]} />
            <meshStandardMaterial
              color="#b47b34"
              metalness={0.65}
              roughness={0.28}
            />
          </mesh>
          <mesh position={[0, 0, -0.085]}>
            <boxGeometry args={[0.028, 0.004, 0.12]} />
            <meshStandardMaterial
              color="#b47b34"
              metalness={0.65}
              roughness={0.28}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Model 3D Teleskop Hubble: tabung perak reflektif + 2 sayap surya biru gelap */
export function Hubble3DModel({ scale = 1 }: { scale?: number }) {
  return (
    <group scale={scale}>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.032, 0.036, 0.16, 16]} />
        <meshStandardMaterial color="#d4d4d8" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[0.085, 0.015, 0]} rotation={[0, 0, -0.35]}>
        <boxGeometry args={[0.04, 0.005, 0.05]} />
        <meshStandardMaterial color="#a1a1aa" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.1]}>
        <boxGeometry args={[0.045, 0.004, 0.12]} />
        <meshStandardMaterial color="#1e3a5f" metalness={0.5} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, -0.1]}>
        <boxGeometry args={[0.045, 0.004, 0.12]} />
        <meshStandardMaterial color="#1e3a5f" metalness={0.5} roughness={0.3} />
      </mesh>
    </group>
  );
}

/** Model 3D Satelit Komunikasi (SATRIA-1, Merah Putih, BRIsat, LAPAN-A3, Tiangong) */
export function CommSat3DModel({ scale = 1 }: { scale?: number }) {
  return (
    <group scale={scale}>
      {/* Bus satelit berlapis foil emas MLI */}
      <mesh>
        <boxGeometry args={[0.048, 0.048, 0.056]} />
        <meshStandardMaterial color="#d4a038" metalness={0.82} roughness={0.3} />
      </mesh>
      {/* Antena parabola komunikasi */}
      <mesh position={[0, -0.04, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.034, 0.018, 16, 1, true]} />
        <meshStandardMaterial
          color="#e4e4e7"
          metalness={0.5}
          roughness={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Sayap surya kiri & kanan */}
      <mesh position={[0.12, 0, 0]}>
        <boxGeometry args={[0.16, 0.004, 0.055]} />
        <meshStandardMaterial color="#1d3557" metalness={0.6} roughness={0.28} />
      </mesh>
      <mesh position={[-0.12, 0, 0]}>
        <boxGeometry args={[0.16, 0.004, 0.055]} />
        <meshStandardMaterial color="#1d3557" metalness={0.6} roughness={0.28} />
      </mesh>
    </group>
  );
}

/** Model 3D James Webb Space Telescope (JWST): perisai berlian 5 lapis + cermin emas heksagonal */
export function Jwst3DModel({ scale = 1 }: { scale?: number }) {
  return (
    <group scale={scale}>
      {/* 3 lapisan visual perisai panas berlian Kapton */}
      {[0, 0.018, 0.036].map((y, idx) => (
        <mesh
          key={y}
          position={[0, -y, 0]}
          scale={[1 - idx * 0.04, 1, 0.56 - idx * 0.02]}
          rotation={[0, Math.PI / 4, 0]}
        >
          <cylinderGeometry args={[0.42, 0.42, 0.006, 4]} />
          <meshStandardMaterial
            color={idx === 0 ? "#cbd5e1" : "#94a3b8"}
            metalness={0.82}
            roughness={0.26}
          />
        </mesh>
      ))}
      {/* Cermin utama berlapis emas heksagonal */}
      <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 0.022, 6]} />
        <meshStandardMaterial
          color="#eab308"
          emissive="#854d0e"
          emissiveIntensity={0.25}
          metalness={0.92}
          roughness={0.18}
        />
      </mesh>
      {/* Penyangga cermin sekunder */}
      <mesh position={[0, 0.18, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.028, 0.028, 0.014, 12]} />
        <meshStandardMaterial color="#27272a" metalness={0.7} roughness={0.4} />
      </mesh>
    </group>
  );
}

/** Model 3D Voyager 1 & 2: antena parabola putih besar + bus oktagonal + boom magnetometer & RTG */
export function Voyager3DModel({ scale = 1 }: { scale?: number }) {
  return (
    <group scale={scale}>
      {/* Antena parabola High-Gain */}
      <mesh position={[0, 0.08, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.26, 0.09, 24, 1, true]} />
        <meshStandardMaterial
          color="#f4f4f5"
          metalness={0.35}
          roughness={0.45}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Bus utama oktagonal */}
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 0.08, 8]} />
        <meshStandardMaterial color="#3f3f46" metalness={0.7} roughness={0.4} />
      </mesh>
      {/* Boom magnetometer panjang */}
      <mesh position={[0.38, -0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.008, 0.008, 0.65, 6]} />
        <meshStandardMaterial color="#a1a1aa" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Lengan RTG nuklir */}
      <mesh position={[-0.22, -0.08, 0.06]} rotation={[0, 0, -1.2]}>
        <cylinderGeometry args={[0.022, 0.022, 0.3, 8]} />
        <meshStandardMaterial color="#27272a" metalness={0.6} roughness={0.5} />
      </mesh>
    </group>
  );
}

/** Model 3D Parker Solar Probe: perisai karbon heksagonal tahan 1.400°C */
export function Parker3DModel({ scale = 1 }: { scale?: number }) {
  return (
    <group scale={scale}>
      {/* Perisai panas karbon TPS */}
      <mesh position={[0, 0, 0.08]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.024, 6]} />
        <meshStandardMaterial color="#e4e4e7" metalness={0.3} roughness={0.6} />
      </mesh>
      {/* Bus instrumen di balik perisai */}
      <mesh position={[0, 0, -0.06]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.09, 0.11, 0.22, 8]} />
        <meshStandardMaterial color="#52525b" metalness={0.75} roughness={0.35} />
      </mesh>
      {/* Sayap surya kecil */}
      <mesh position={[0.16, 0, -0.08]} rotation={[0, 0.3, 0]}>
        <boxGeometry args={[0.16, 0.006, 0.06]} />
        <meshStandardMaterial color="#1e3a5f" metalness={0.65} roughness={0.3} />
      </mesh>
      <mesh position={[-0.16, 0, -0.08]} rotation={[0, -0.3, 0]}>
        <boxGeometry args={[0.16, 0.006, 0.06]} />
        <meshStandardMaterial color="#1e3a5f" metalness={0.65} roughness={0.3} />
      </mesh>
    </group>
  );
}

/** Model 3D Juno: 3 sayap surya raksasa simetris 120° */
export function Juno3DModel({ scale = 1 }: { scale?: number }) {
  return (
    <group scale={scale}>
      <mesh>
        <cylinderGeometry args={[0.09, 0.09, 0.07, 6]} />
        <meshStandardMaterial color="#d4a038" metalness={0.8} roughness={0.3} />
      </mesh>
      {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle) => (
        <group key={angle} rotation={[0, angle, 0]}>
          <mesh position={[0.28, 0, 0]}>
            <boxGeometry args={[0.42, 0.006, 0.09]} />
            <meshStandardMaterial
              color="#1e3a5f"
              metalness={0.6}
              roughness={0.28}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
