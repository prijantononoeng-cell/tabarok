/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Jamaah, KategoriDonasi, Donasi, Tabungan, Informasi, Galeri, Pengaturan, Notifikasi } from '../types';

// SVGs represented as Base64/DataURIs for seamless rendering without external dependencies
export const svgAssets = {
  logo: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><circle cx="50" cy="50" r="45" fill="%230F9D58"/><path d="M50 15 L80 45 L50 75 L20 45 Z" fill="%23D4AF37" opacity="0.8"/><circle cx="50" cy="45" r="15" fill="%23FFFFFF"/><path d="M50 35 L50 55 M40 45 L60 45" stroke="%230F9D58" stroke-width="4" stroke-linecap="round"/><path d="M35 75 Q50 85 65 75" fill="none" stroke="%23D4AF37" stroke-width="4" stroke-linecap="round"/></svg>`,
  banner: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 400" width="100%25" height="100%25"><rect width="1200" height="400" fill="%230F9D58"/><path d="M0 250 Q300 150 600 300 T1200 200 L1200 400 L0 400 Z" fill="%230d864b"/><path d="M0 300 Q400 200 800 350 T1200 280 L1200 400 L0 400 Z" fill="%230b703e"/><path d="M100 100 Q150 50 200 100 T300 100" fill="none" stroke="%23D4AF37" stroke-width="4" opacity="0.4"/><circle cx="1000" cy="120" r="60" fill="%23D4AF37" opacity="0.3"/><circle cx="1000" cy="120" r="45" fill="%23D4AF37" opacity="0.2"/></svg>`,
  qris: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"><rect width="200" height="200" fill="%23FFFFFF" stroke="%230F9D58" stroke-width="6"/><rect x="20" y="20" width="160" height="160" fill="none" stroke="%23000000" stroke-width="2"/><text x="100" y="35" font-family="sans-serif" font-weight="bold" font-size="14" fill="%230F9D58" text-anchor="middle">QRIS TABAROK</text><rect x="40" y="55" width="30" height="30" fill="%23000000"/><rect x="130" y="55" width="30" height="30" fill="%23000000"/><rect x="40" y="130" width="30" height="30" fill="%23000000"/><rect x="50" y="65" width="10" height="10" fill="%23FFFFFF"/><rect x="140" y="65" width="10" height="10" fill="%23FFFFFF"/><rect x="50" y="140" width="10" height="10" fill="%23FFFFFF"/><rect x="90" y="90" width="20" height="20" fill="%230F9D58"/><rect x="120" y="110" width="15" height="15" fill="%23000000"/><rect x="75" y="130" width="25" height="15" fill="%23000000"/><rect x="130" y="130" width="20" height="20" fill="%23D4AF37"/><text x="100" y="180" font-family="monospace" font-size="8" fill="%23666666" text-anchor="middle">NMID: ID1029485761</text></svg>`,
  avatarM: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><circle cx="50" cy="50" r="48" fill="%23E2E8F0" stroke="%230F9D58" stroke-width="2"/><path d="M50 25 A15 15 0 1 0 50 55 A15 15 0 1 0 50 25 Z" fill="%234A5568"/><path d="M20 85 C20 70 30 62 50 62 C70 62 80 70 80 85 Z" fill="%234A5568"/><path d="M30 25 L50 10 L70 25 Z" fill="%23D4AF37" opacity="0.9"/></svg>`,
  avatarF: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><circle cx="50" cy="50" r="48" fill="%23FEEBC8" stroke="%23D4AF37" stroke-width="2"/><path d="M50 20 C35 20 28 35 28 50 C28 65 35 70 50 70 C65 70 72 65 72 50 C72 35 65 20 50 20 Z" fill="%230F9D58"/><circle cx="50" cy="45" r="12" fill="%23EDF2F7"/><path d="M30 85 C30 75 38 72 50 72 C62 72 70 75 70 85 Z" fill="%23EDF2F7"/></svg>`,
  galleryMosque: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250" width="400" height="250"><rect width="400" height="250" fill="%23E2F4EC"/><path d="M50 200 L350 200 M60 200 L60 140 A20 20 0 0 1 100 140 L100 200" stroke="%230b703e" stroke-width="4" fill="none"/><path d="M300 200 L300 140 A20 20 0 0 1 340 140 L340 200" stroke="%230b703e" stroke-width="4" fill="none"/><path d="M140 200 L140 120 Q200 60 260 120 L260 200 Z" fill="%230F9D58"/><path d="M200 60 L200 20 M190 30 L210 30" stroke="%23D4AF37" stroke-width="3"/><path d="M120 120 Q200 40 280 120 Z" fill="none" stroke="%23D4AF37" stroke-width="4"/><path d="M180 200 L180 160 A20 20 0 0 1 220 160 L220 200 Z" fill="%23D4AF37"/><circle cx="200" cy="110" r="15" fill="%23FFFFFF" opacity="0.8"/></svg>`,
  galleryStudy: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250" width="400" height="250"><rect width="400" height="250" fill="%23FFFDF5"/><rect x="100" y="180" width="200" height="20" rx="5" fill="%23D4AF37"/><rect x="120" y="130" width="160" height="50" rx="3" fill="%230F9D58"/><path d="M150 140 L180 170 L250 140" stroke="%23FFFFFF" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="200" cy="70" r="30" fill="%23E2F4EC"/><path d="M185 75 L200 60 L215 75" stroke="%230F9D58" stroke-width="4" fill="none"/></svg>`,
  galleryTrip: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250" width="400" height="250"><rect width="400" height="250" fill="%23FFF5F5"/><rect x="80" y="100" width="240" height="100" rx="10" fill="%23D4AF37"/><circle cx="120" cy="200" r="20" fill="%23333333"/><circle cx="280" cy="200" r="20" fill="%23333333"/><rect x="100" y="110" width="200" height="40" fill="%23FFFFFF"/><text x="200" y="135" font-family="sans-serif" font-weight="bold" font-size="16" fill="%230F9D58" text-anchor="middle">Ziarah Wali Songo</text></svg>`,
};

export const initialJamaah: Jamaah[] = [];

export const initialKategori: KategoriDonasi[] = [
  { id: "CAT-001", nama: "Pembangunan Masjid" },
  { id: "CAT-002", nama: "Santunan Anak Yatim" },
  { id: "CAT-003", nama: "Operasional Masjid" },
  { id: "CAT-004", nama: "Wakaf Al-Qur'an" },
  { id: "CAT-005", nama: "Infaq Jumat" },
  { id: "CAT-006", nama: "Sedekah" },
  { id: "CAT-007", nama: "Donasi Ramadhan" },
  { id: "CAT-008", nama: "Ziarah Wali" },
  { id: "CAT-009", nama: "Ziarah Ulama" }
];

export const initialDonasi: Donasi[] = [];

export const initialTabungan: Tabungan[] = [];

export const initialInformasi: Informasi[] = [];

export const initialGaleri: Galeri[] = [];

export const initialPengaturan: Pengaturan = {
  namaAplikasi: "Jamaah Tabarok",
  logo: svgAssets.logo,
  banner: svgAssets.banner,
  whatsapp: "6281234567890",
  email: "info@jamaahtabarok.org",
  alamat: "Jl. Masjid Agung No. 12, Kompleks Islamic Center, Jakarta Timur, 13410",
  rekening: "BSI (Bank Syariah Indonesia) - 777-888-999-5 a/n Jamaah Tabarok",
  qrisUrl: svgAssets.qris,
  facebook: "https://facebook.com/jamaah.tabarok",
  instagram: "https://instagram.com/jamaah.tabarok",
  youtube: "https://youtube.com/c/JamaahTabarokOfficial"
};

export const initialNotifikasi: Notifikasi[] = [];
