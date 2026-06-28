/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Donasi, Tabungan, KategoriDonasi, Jamaah } from '../types';
import { Filter, FileText, Printer, FileDown, RefreshCw, Calendar, Users, Wallet, Compass, Landmark, X } from 'lucide-react';

interface ReportsMenuProps {
  donasiList: Donasi[];
  tabunganList: Tabungan[];
  kategoriList: KategoriDonasi[];
  jamaahList: Jamaah[];
}

export default function ReportsMenu({
  donasiList,
  tabunganList,
  kategoriList,
  jamaahList,
}: ReportsMenuProps) {
  // Navigation inside reports: 'donasi' | 'tabungan'
  const [reportType, setReportType] = useState<'donasi' | 'tabungan'>('donasi');

  // PRINT PREVIEW MODAL
  const [printPreviewData, setPrintPreviewData] = useState<{ title: string; rows: any[]; totalSum: number; headers: string[] } | null>(null);

  // --- FILTERS STATE FOR DONASI ---
  const [donDate, setDonDate] = useState('');
  const [donMonth, setDonMonth] = useState(''); // e.g., '06'
  const [donYear, setDonYear] = useState(''); // e.g., '2026'
  const [donNama, setDonNama] = useState('');
  const [donKategori, setDonKategori] = useState('');

  // --- FILTERS STATE FOR TABUNGAN ---
  const [tabNama, setTabNama] = useState('');
  const [tabDate, setTabDate] = useState('');
  const [tabMonth, setTabMonth] = useState('');
  const [tabYear, setTabYear] = useState('');
  const [tabWisata, setTabWisata] = useState('');

  // Helper format currency
  const formatRupiah = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value);
  };

  const monthsList = [
    { name: 'Januari', code: '01' },
    { name: 'Februari', code: '02' },
    { name: 'Maret', code: '03' },
    { name: 'April', code: '04' },
    { name: 'Mei', code: '05' },
    { name: 'Juni', code: '06' },
    { name: 'Juli', code: '07' },
    { name: 'Agustus', code: '08' },
    { name: 'September', code: '09' },
    { name: 'Oktober', code: '10' },
    { name: 'November', code: '11' },
    { name: 'Desember', code: '12' },
  ];

  const yearsList = ['2024', '2025', '2026', '2027'];

  // ==========================================
  // DONASI REPORT LOGIC & FILTERING
  // ==========================================
  const filteredDonations = donasiList.filter(d => {
    let match = true;

    if (donDate && d.tanggal !== donDate) match = false;
    
    if (donMonth) {
      const parts = d.tanggal.split('-'); // YYYY-MM-DD
      if (parts[1] !== donMonth) match = false;
    }

    if (donYear) {
      const parts = d.tanggal.split('-');
      if (parts[0] !== donYear) match = false;
    }

    if (donNama && d.namaJamaah.toLowerCase() !== donNama.toLowerCase()) match = false;

    if (donKategori && d.kategoriDonasi.toLowerCase() !== donKategori.toLowerCase()) match = false;

    return match;
  });

  const totalDonasiSum = filteredDonations.reduce((acc, curr) => acc + curr.nominal, 0);

  // Excel (CSV) exporter for Donations report
  const handleExportDonasiCSV = () => {
    const csvContent = [
      ['No. Transaksi', 'Nama Jamaah', 'Nomor HP', 'Kategori Donasi', 'Nominal', 'Metode Pembayaran', 'Tanggal', 'Keterangan'],
      ...filteredDonations.map(d => [d.trxNo, d.namaJamaah, d.hp, d.kategoriDonasi, d.nominal, d.metodePembayaran, d.tanggal, d.keterangan])
    ]
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `laporan_donasi_tabarok_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrintDonasi = () => {
    setPrintPreviewData({
      title: 'LAPORAN REKAPITULASI DONASI JAMAAH',
      headers: ['TRX No.', 'Nama Jamaah', 'Kategori', 'Nominal', 'Metode', 'Tanggal'],
      rows: filteredDonations.map(d => [d.trxNo, d.namaJamaah, d.kategoriDonasi, formatRupiah(d.nominal), d.metodePembayaran, d.tanggal]),
      totalSum: totalDonasiSum
    });
  };

  const handleResetDonasiFilters = () => {
    setDonDate('');
    setDonMonth('');
    setDonYear('');
    setDonNama('');
    setDonKategori('');
  };

  // ==========================================
  // TABUNGAN REPORT LOGIC & FILTERING
  // ==========================================
  const filteredTabungan = tabunganList.filter(t => {
    let match = true;

    if (tabDate && t.tanggal !== tabDate) match = false;

    if (tabMonth) {
      const parts = t.tanggal.split('-');
      if (parts[1] !== tabMonth) match = false;
    }

    if (tabYear) {
      const parts = t.tanggal.split('-');
      if (parts[0] !== tabYear) match = false;
    }

    if (tabNama && t.namaJamaah.toLowerCase() !== tabNama.toLowerCase()) match = false;

    if (tabWisata && t.tujuanWisata.toLowerCase() !== tabWisata.toLowerCase()) match = false;

    return match;
  });

  const totalSetoranSum = filteredTabungan.filter(t => t.tipe === 'Setoran').reduce((acc, curr) => acc + curr.nominal, 0);
  const totalPenarikanSum = filteredTabungan.filter(t => t.tipe === 'Penarikan').reduce((acc, curr) => acc + curr.nominal, 0);
  const saldoTabungan = totalSetoranSum - totalPenarikanSum;

  const handleExportTabunganCSV = () => {
    const csvContent = [
      ['No. Transaksi', 'Nama Jamaah', 'Nomor HP', 'Tujuan Wisata Religi', 'Tipe Transaksi', 'Nominal', 'Tanggal', 'Catatan'],
      ...filteredTabungan.map(t => [t.trxNo, t.namaJamaah, t.hp, t.tujuanWisata, t.tipe, t.nominal, t.tanggal, t.catatan])
    ]
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `laporan_tabungan_tabarok_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrintTabungan = () => {
    setPrintPreviewData({
      title: 'LAPORAN REKAPITULASI TABUNGAN WISATA RELIGI',
      headers: ['TRX No.', 'Nama Jamaah', 'Tujuan Wisata', 'Jenis', 'Nominal', 'Tanggal'],
      rows: filteredTabungan.map(t => [t.trxNo, t.namaJamaah, t.tujuanWisata, t.tipe, formatRupiah(t.nominal), t.tanggal]),
      totalSum: saldoTabungan // Custom presentation in footer
    });
  };

  const handleResetTabunganFilters = () => {
    setTabNama('');
    setTabDate('');
    setTabMonth('');
    setTabYear('');
    setTabWisata('');
  };

  return (
    <div className="space-y-6">
      {/* Menu Sub Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 font-sans tracking-tight">Laporan Keuangan Terpadu</h2>
          <p className="text-slate-500 text-xs mt-0.5 font-sans">Saring laporan donasi, setoran tabungan, mutasi penarikan, serta cetak bukti fisik secara profesional.</p>
        </div>

        {/* Tab switch for report consoles */}
        <div className="flex gap-2 bg-slate-100 p-1 rounded-xl self-start sm:self-auto">
          <button
            onClick={() => setReportType('donasi')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              reportType === 'donasi'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            Laporan Donasi
          </button>
          <button
            onClick={() => setReportType('tabungan')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              reportType === 'tabungan'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            Laporan Tabungan Wisata
          </button>
        </div>
      </div>

      {/* =======================================================
          DONASI REPORT CONSOLE
          ======================================================= */}
      {reportType === 'donasi' && (
        <div className="space-y-6">
          {/* Filters Console Card */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Filter className="w-4 h-4 text-emerald-600" />
              Saring Rekap Donasi
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
              {/* Filter By Name */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Nama Jamaah</label>
                <select
                  value={donNama}
                  onChange={(e) => setDonNama(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none"
                >
                  <option value="">-- Semua Jamaah --</option>
                  {jamaahList.map(j => (
                    <option key={j.id} value={j.nama}>{j.nama}</option>
                  ))}
                </select>
              </div>

              {/* Filter By Category */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Program / Jenis</label>
                <select
                  value={donKategori}
                  onChange={(e) => setDonKategori(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none"
                >
                  <option value="">-- Semua Program --</option>
                  {kategoriList.map(k => (
                    <option key={k.id} value={k.nama}>{k.nama}</option>
                  ))}
                </select>
              </div>

              {/* Filter By Date */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Tanggal Spesifik</label>
                <input
                  type="date"
                  value={donDate}
                  onChange={(e) => setDonDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none"
                />
              </div>

              {/* Filter By Month */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Saring Bulan</label>
                <select
                  value={donMonth}
                  onChange={(e) => setDonMonth(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none"
                >
                  <option value="">-- Semua Bulan --</option>
                  {monthsList.map(m => (
                    <option key={m.code} value={m.code}>{m.name}</option>
                  ))}
                </select>
              </div>

              {/* Filter By Year */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Saring Tahun</label>
                <select
                  value={donYear}
                  onChange={(e) => setDonYear(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none"
                >
                  <option value="">-- Semua Tahun --</option>
                  {yearsList.map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Print, Export & Reset controllers */}
            <div className="pt-3 border-t border-slate-50 flex flex-wrap justify-between items-center gap-3">
              <div className="text-xs text-slate-500">
                Terpilih: <strong className="text-slate-800">{filteredDonations.length}</strong> data transaksi donasi
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleResetDonasiFilters}
                  className="px-3.5 py-2 text-slate-500 hover:text-slate-700 font-semibold text-xs rounded-xl hover:bg-slate-50 transition-all flex items-center gap-1"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Reset Saringan
                </button>
                <button
                  onClick={handleExportDonasiCSV}
                  disabled={filteredDonations.length === 0}
                  className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5"
                >
                  <FileDown className="w-3.5 h-3.5" /> Ekspor Excel (CSV)
                </button>
                <button
                  onClick={handlePrintDonasi}
                  disabled={filteredDonations.length === 0}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" /> Cetak / PDF Preview
                </button>
              </div>
            </div>
          </div>

          {/* Results Summary Box */}
          <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 text-white rounded-2xl p-6 shadow-xs flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="space-y-1 text-center md:text-left">
              <p className="text-emerald-100 font-sans text-xs uppercase font-semibold tracking-wider">Total Penerimaan Terfilter</p>
              <h3 className="text-3xl font-extrabold font-sans tracking-tight">{formatRupiah(totalDonasiSum)}</h3>
            </div>
            <div className="p-4 bg-white/10 rounded-2xl border border-white/5 flex gap-4 text-xs">
              <div className="text-center">
                <span className="block text-[10px] text-emerald-200 font-bold uppercase">Metode Tunai</span>
                <span className="font-bold font-mono mt-0.5 block">
                  {formatRupiah(filteredDonations.filter(d => d.metodePembayaran === 'Tunai').reduce((sum, d) => sum + d.nominal, 0))}
                </span>
              </div>
              <div className="w-px bg-white/15"></div>
              <div className="text-center">
                <span className="block text-[10px] text-emerald-200 font-bold uppercase">Non-Tunai (Bank & QRIS)</span>
                <span className="font-bold font-mono mt-0.5 block">
                  {formatRupiah(filteredDonations.filter(d => d.metodePembayaran !== 'Tunai').reduce((sum, d) => sum + d.nominal, 0))}
                </span>
              </div>
            </div>
          </div>

          {/* Table list representation */}
          <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 text-[10px] uppercase font-mono border-b border-slate-100 tracking-wider">
                    <th className="px-5 py-3">No. TRX</th>
                    <th className="px-5 py-3">Nama Jamaah</th>
                    <th className="px-5 py-3">Program Donasi</th>
                    <th className="px-5 py-3 text-right">Nominal</th>
                    <th className="px-5 py-3">Metode</th>
                    <th className="px-5 py-3">Tanggal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredDonations.map(d => (
                    <tr key={d.id} className="hover:bg-slate-50/50 transition-all">
                      <td className="px-5 py-4 font-mono font-bold text-slate-800">{d.trxNo}</td>
                      <td className="px-5 py-4">
                        <div className="font-bold text-slate-700">{d.namaJamaah}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{d.hp}</div>
                      </td>
                      <td className="px-5 py-4 font-medium text-emerald-700">{d.kategoriDonasi}</td>
                      <td className="px-5 py-4 text-right font-bold font-mono text-slate-800">{formatRupiah(d.nominal)}</td>
                      <td className="px-5 py-4">
                        <span className="bg-slate-100 text-slate-700 font-bold font-mono px-2 py-0.5 rounded text-[10px]">
                          {d.metodePembayaran}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-slate-500 font-mono">{d.tanggal}</td>
                    </tr>
                  ))}

                  {filteredDonations.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-12 text-slate-400">
                        Tidak ada catatan donasi yang memenuhi kriteria filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =======================================================
          TABUNGAN WISATA REPORT CONSOLE
          ======================================================= */}
      {reportType === 'tabungan' && (
        <div className="space-y-6">
          {/* Filters Console Card */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Filter className="w-4 h-4 text-emerald-600" />
              Saring Rekap Tabungan Wisata Religi
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3.5">
              {/* Filter By Name */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Pencarian Nama Jamaah</label>
                <select
                  value={tabNama}
                  onChange={(e) => setTabNama(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none"
                >
                  <option value="">-- Semua Jamaah --</option>
                  {jamaahList.map(j => (
                    <option key={j.id} value={j.nama}>{j.nama}</option>
                  ))}
                </select>
              </div>

              {/* Filter By Wisata Religi */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Tujuan Wisata</label>
                <select
                  value={tabWisata}
                  onChange={(e) => setTabWisata(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none"
                >
                  <option value="">-- Semua Tujuan --</option>
                  <option value="Ziarah Wali">Ziarah Wali</option>
                  <option value="Ziarah Ulama">Ziarah Ulama</option>
                  <option value="Umrah">Umrah</option>
                  <option value="Santunan">Santunan</option>
                </select>
              </div>

              {/* Filter By Date */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Tanggal Setor/Tarik</label>
                <input
                  type="date"
                  value={tabDate}
                  onChange={(e) => setTabDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none"
                />
              </div>

              {/* Filter By Month */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Saring Bulan</label>
                <select
                  value={tabMonth}
                  onChange={(e) => setTabMonth(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none"
                >
                  <option value="">-- Semua Bulan --</option>
                  {monthsList.map(m => (
                    <option key={m.code} value={m.code}>{m.name}</option>
                  ))}
                </select>
              </div>

              {/* Filter By Year */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Saring Tahun</label>
                <select
                  value={tabYear}
                  onChange={(e) => setTabYear(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none"
                >
                  <option value="">-- Semua Tahun --</option>
                  {yearsList.map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Control buttons */}
            <div className="pt-3 border-t border-slate-50 flex flex-wrap justify-between items-center gap-3">
              <div className="text-xs text-slate-500">
                Terkumpul: <strong className="text-slate-800">{filteredTabungan.length}</strong> data mutasi tabungan
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleResetTabunganFilters}
                  className="px-3.5 py-2 text-slate-500 hover:text-slate-700 font-semibold text-xs rounded-xl hover:bg-slate-50 transition-all flex items-center gap-1"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Reset Saringan
                </button>
                <button
                  onClick={handleExportTabunganCSV}
                  disabled={filteredTabungan.length === 0}
                  className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5"
                >
                  <FileDown className="w-3.5 h-3.5" /> Ekspor Excel (CSV)
                </button>
                <button
                  onClick={handlePrintTabungan}
                  disabled={filteredTabungan.length === 0}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" /> Cetak / PDF Preview
                </button>
              </div>
            </div>
          </div>

          {/* Savings balance card summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5 flex items-center gap-4">
              <div className="p-3 bg-emerald-100 text-emerald-800 rounded-xl">
                <Wallet className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] text-emerald-700 uppercase font-bold tracking-wider">Total Setoran Kas</span>
                <h4 className="text-lg font-bold font-mono text-slate-800">{formatRupiah(totalSetoranSum)}</h4>
              </div>
            </div>

            <div className="bg-rose-50 border border-rose-100 rounded-2xl p-5 flex items-center gap-4">
              <div className="p-3 bg-rose-100 text-rose-800 rounded-xl">
                <Landmark className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] text-rose-700 uppercase font-bold tracking-wider">Total Penarikan Kas</span>
                <h4 className="text-lg font-bold font-mono text-slate-800">{formatRupiah(totalPenarikanSum)}</h4>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5 flex items-center gap-4 md:col-span-1">
              <div className="p-3 bg-amber-100 text-amber-800 rounded-xl">
                <Landmark className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] text-amber-700 uppercase font-bold tracking-wider">SALDO BERJALAN</span>
                <h4 className="text-xl font-extrabold font-mono text-amber-800">{formatRupiah(saldoTabungan)}</h4>
              </div>
            </div>
          </div>

          {/* Savings statements table */}
          <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 text-[10px] uppercase font-mono border-b border-slate-100 tracking-wider">
                    <th className="px-5 py-3">No. TRX</th>
                    <th className="px-5 py-3">Nama Jamaah</th>
                    <th className="px-5 py-3">Tujuan Wisata</th>
                    <th className="px-5 py-3">Jenis Mutasi</th>
                    <th className="px-5 py-3 text-right">Nominal</th>
                    <th className="px-5 py-3">Tanggal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredTabungan.map(t => (
                    <tr key={t.id} className="hover:bg-slate-50/50 transition-all">
                      <td className="px-5 py-4 font-mono font-bold text-slate-800">{t.trxNo}</td>
                      <td className="px-5 py-4">
                        <div className="font-bold text-slate-700">{t.namaJamaah}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{t.hp}</div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1">
                          <Compass className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{t.tujuanWisata}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          t.tipe === 'Setoran' ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'
                        }`}>
                          {t.tipe}
                        </span>
                      </td>
                      <td className={`px-5 py-4 text-right font-bold font-mono ${
                        t.tipe === 'Setoran' ? 'text-emerald-600' : 'text-rose-600'
                      }`}>{t.tipe === 'Setoran' ? '+' : '-'}{formatRupiah(t.nominal)}</td>
                      <td className="px-5 py-4 text-slate-500 font-mono">{t.tanggal}</td>
                    </tr>
                  ))}

                  {filteredTabungan.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-12 text-slate-400">
                        Tidak ada catatan tabungan religi terfilter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Elegant Formal Report Print Preview Modal */}
      {printPreviewData && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl border border-slate-100 flex flex-col max-h-[90vh]">
            
            {/* Header controls */}
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center shrink-0">
              <h4 className="font-bold text-slate-800 text-sm font-sans flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-emerald-600" />
                Bukti Cetak Dokumen Keuangan
              </h4>
              <button 
                onClick={() => setPrintPreviewData(null)}
                className="bg-slate-100 hover:bg-slate-200 rounded-full p-1 text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Document body (Designed as standard formal document layout) */}
            <div id="formal-print-sheet" className="p-10 overflow-y-auto space-y-6 flex-1 bg-white text-slate-900 font-sans text-xs">
              
              {/* Header Letterhead (Kop Surat) */}
              <div className="flex justify-between items-center border-b-2 border-slate-800 pb-5">
                <div className="space-y-1">
                  <h2 className="text-xl font-extrabold tracking-tight text-emerald-800 uppercase">JAMAAH TABAROK</h2>
                  <p className="text-[10px] text-slate-500 max-w-md">
                    Kompleks Islamic Center Utama, Jl. Masjid Agung No. 12, Jakarta Timur. <br />
                    Telp/WhatsApp: 0812-3456-7890 | Email: admin@jamaahtabarok.org
                  </p>
                </div>
                <div className="text-right text-[9px] font-mono space-y-0.5 text-slate-400">
                  <p>Tanggal Cetak: {new Date().toISOString().split('T')[0]}</p>
                  <p>Sistem: Tabarok v1.0.0-Cloud</p>
                </div>
              </div>

              {/* Title of Document */}
              <div className="text-center space-y-1 py-2">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                  {printPreviewData.title}
                </h3>
                <p className="text-[10px] text-slate-400 italic">
                  Dokumen fisik sah dicetak melalui dashboard administrasi terpadu Jamaah Tabarok
                </p>
              </div>

              {/* Table of items */}
              <table className="w-full text-left border-collapse border border-slate-200">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-bold text-[9px] uppercase font-mono">
                    {printPreviewData.headers.map(h => (
                      <th key={h} className="px-3 py-2 border border-slate-200">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {printPreviewData.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="border-b border-slate-100">
                      {row.map((cell: any, cIdx: number) => (
                        <td key={cIdx} className="px-3 py-2 border border-slate-200">{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Footer Recap total */}
              <div className="flex justify-between items-start pt-4">
                <div className="w-1/2 space-y-1">
                  <p className="font-bold text-slate-700 uppercase text-[9px]">Pernyataan Sah:</p>
                  <p className="text-[10px] text-slate-400 leading-relaxed italic">
                    Segala bentuk transaksi dan dana jamaah dikelola secara transparan dan berlandaskan akad amanah syariah untuk kemaslahatan umat.
                  </p>
                </div>
                
                <div className="w-1/3 bg-slate-50 border border-slate-200 p-4 rounded-xl text-right space-y-1 shrink-0">
                  <p className="text-[10px] text-slate-500 uppercase font-bold">REKAPITULASI TOTAL</p>
                  <p className="text-base font-extrabold text-emerald-800 font-mono">
                    {formatRupiah(printPreviewData.totalSum)}
                  </p>
                </div>
              </div>

              {/* Signatures */}
              <div className="pt-8 flex justify-end gap-16">
                <div className="text-center w-36 space-y-12">
                  <p className="text-[10px] text-slate-500">Petugas Keuangan,</p>
                  <div className="border-t border-slate-300 pt-1">
                    <p className="font-bold text-slate-700">Staff Tabarok</p>
                    <p className="text-[9px] text-slate-400">Admin Keuangan</p>
                  </div>
                </div>
              </div>

            </div>

            {/* Modal actions */}
            <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex justify-end gap-2.5 shrink-0">
              <button
                onClick={() => setPrintPreviewData(null)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-600 rounded-xl text-xs font-semibold"
              >
                Tutup Preview
              </button>
              <button
                onClick={() => {
                  window.print();
                }}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                Cetak Dokumen Sekarang
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
