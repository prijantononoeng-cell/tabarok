/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Jamaah {
  id: string;
  nama: string;
  alamat: string;
  hp: string;
  email: string;
  status: 'Aktif' | 'Nonaktif';
  foto?: string;
  tanggalDaftar: string;
}

export interface KategoriDonasi {
  id: string;
  nama: string;
}

export interface Donasi {
  id: string;
  trxNo: string;
  namaJamaah: string;
  hp: string;
  kategoriDonasi: string; // Dynamic Category name
  nominal: number;
  metodePembayaran: 'Tunai' | 'Transfer' | 'QRIS';
  tanggal: string;
  keterangan: string;
  buktiTransfer?: string;
}

export interface Tabungan {
  id: string;
  trxNo: string;
  namaJamaah: string;
  hp: string;
  tujuanWisata: string;
  tipe: 'Setoran' | 'Penarikan';
  nominal: number;
  tanggal: string;
  catatan: string;
}

export interface Informasi {
  id: string;
  judul: string;
  isi: string;
  foto?: string;
  tanggalPublish: string;
  status: 'Aktif' | 'Tidak Aktif';
}

export interface Galeri {
  id: string;
  judul: string;
  deskripsi: string;
  foto: string;
  tanggal: string;
  videoUrl?: string;
}

export interface Notifikasi {
  id: string;
  tipe: 'donation' | 'savings' | 'info' | 'system';
  judul: string;
  pesan: string;
  tanggal: string;
  dibaca: boolean;
}

export interface Pengaturan {
  namaAplikasi: string;
  logo: string; // base64 or URL
  banner: string; // base64 or URL
  whatsapp: string;
  email: string;
  alamat: string;
  rekening: string;
  qrisUrl: string; // base64 or URL
  facebook: string;
  instagram: string;
  youtube: string;
}

export type Role = 'Administrator' | 'Operator' | 'Jamaah';

export type ActiveTab = 'dashboard' | 'donasi' | 'tabungan' | 'jamaah' | 'informasi' | 'galeri' | 'report-donasi' | 'report-tabungan' | 'pengaturan';
