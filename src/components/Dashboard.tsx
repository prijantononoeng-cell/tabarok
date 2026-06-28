/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Donasi, Tabungan, Jamaah, KategoriDonasi } from '../types';
import { Wallet, PiggyBank, Users, Layers, TrendingUp, Calendar, AlertCircle } from 'lucide-react';

interface DashboardProps {
  donasiList: Donasi[];
  tabunganList: Tabungan[];
  jamaahList: Jamaah[];
  kategoriList: KategoriDonasi[];
  onNavigate: (tab: any) => void;
}

export default function Dashboard({
  donasiList,
  tabunganList,
  jamaahList,
  kategoriList,
  onNavigate,
}: DashboardProps) {
  const [hoveredBar, setHoveredBar] = useState<{ type: string; index: number; text: string } | null>(null);

  // Helper to format Indonesian Rupiah
  const formatRupiah = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value);
  };

  // 1. Calculate Summary Metrics
  const totalDonasi = donasiList.reduce((acc, curr) => acc + curr.nominal, 0);

  const totalSetoran = tabunganList.filter(t => t.tipe === 'Setoran').reduce((acc, curr) => acc + curr.nominal, 0);
  const totalPenarikan = tabunganList.filter(t => t.tipe === 'Penarikan').reduce((acc, curr) => acc + curr.nominal, 0);
  const totalTabungan = totalSetoran - totalPenarikan;

  const totalJamaah = jamaahList.filter(j => j.status === 'Aktif').length;
  const totalJenisDonasi = kategoriList.length;

  // Filter for Current Month (June 2026)
  const currentMonth = '2026-06';
  const donasiBulanIni = donasiList
    .filter(d => d.tanggal.startsWith(currentMonth))
    .reduce((acc, curr) => acc + curr.nominal, 0);

  const tabunganSetoranBulanIni = tabunganList
    .filter(t => t.tanggal.startsWith(currentMonth) && t.tipe === 'Setoran')
    .reduce((acc, curr) => acc + curr.nominal, 0);
  const tabunganPenarikanBulanIni = tabunganList
    .filter(t => t.tanggal.startsWith(currentMonth) && t.tipe === 'Penarikan')
    .reduce((acc, curr) => acc + curr.nominal, 0);
  const tabunganBulanIni = tabunganSetoranBulanIni - tabunganPenarikanBulanIni;

  // 2. Generate Monthly Chart Data
  // Months list to plot: Jan (01) to Jun (06) of 2026
  const months = [
    { label: 'Jan', code: '2026-01' },
    { label: 'Feb', code: '2026-02' },
    { label: 'Mar', code: '2026-03' },
    { label: 'Apr', code: '2026-04' },
    { label: 'Mei', code: '2026-05' },
    { label: 'Jun', code: '2026-06' },
  ];

  const monthlyDonasiSums = months.map(m => {
    const sum = donasiList
      .filter(d => d.tanggal.startsWith(m.code))
      .reduce((acc, curr) => acc + curr.nominal, 0);
    return sum;
  });

  const monthlySavingsSetoran = months.map(m => {
    return tabunganList
      .filter(t => t.tanggal.startsWith(m.code) && t.tipe === 'Setoran')
      .reduce((acc, curr) => acc + curr.nominal, 0);
  });

  const monthlySavingsPenarikan = months.map(m => {
    return tabunganList
      .filter(t => t.tanggal.startsWith(m.code) && t.tipe === 'Penarikan')
      .reduce((acc, curr) => acc + curr.nominal, 0);
  });

  // Calculate highest values for scaling the SVG heights
  const maxDonasi = Math.max(...monthlyDonasiSums, 1000000);
  const maxSavings = Math.max(...monthlySavingsSetoran, ...monthlySavingsPenarikan, 1000000);

  // 3. Category Donation distribution
  const categorySums = kategoriList.map(kat => {
    const sum = donasiList
      .filter(d => d.kategoriDonasi.toLowerCase() === kat.nama.toLowerCase())
      .reduce((acc, curr) => acc + curr.nominal, 0);
    return { name: kat.nama, sum };
  }).filter(c => c.sum > 0);

  const totalCategorySum = categorySums.reduce((acc, curr) => acc + curr.sum, 0) || 1;

  // Elegant colors for category breakdown bars
  const colors = [
    'bg-emerald-600',
    'bg-amber-500',
    'bg-teal-500',
    'bg-indigo-500',
    'bg-yellow-500',
    'bg-sky-500',
    'bg-rose-500',
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-emerald-900 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 transform translate-x-12 -translate-y-12 w-64 h-64 bg-emerald-500/15 rounded-full blur-2xl"></div>
        <div className="absolute bottom-0 left-1/3 transform translate-y-16 w-80 h-80 bg-amber-400/10 rounded-full blur-3xl"></div>
        <div className="relative z-10 space-y-2">
          <span className="bg-amber-400/20 text-amber-300 font-mono text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">
            Sistem Terintegrasi
          </span>
          <h1 className="text-2xl md:text-3xl font-bold font-sans tracking-tight">Assalamualaikum, Admin Jamaah Tabarok</h1>
          <p className="text-emerald-100 max-w-2xl text-sm md:text-base">
            Kelola data kontribusi jamaah, perkembangan donasi dakwah, pembangunan fasilitas masjid, dan dana investasi tabungan wisata religi dengan akurat, transparan, dan profesional.
          </p>
        </div>
      </div>

      {/* Statistics Recap Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        
        {/* Total Donasi */}
        <div 
          onClick={() => onNavigate('donasi')}
          className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs hover:shadow-md hover:border-emerald-500/20 transition-all cursor-pointer group relative overflow-hidden"
          id="stat-card-total-donasi"
        >
          <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-600"></div>
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">Total Donasi Terkumpul</p>
              <h3 className="text-2xl font-bold text-slate-800 font-sans tracking-tight transition-colors group-hover:text-emerald-600">
                {formatRupiah(totalDonasi)}
              </h3>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl group-hover:bg-emerald-600 group-hover:text-white transition-all">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xs text-slate-500 gap-1.5 border-t border-slate-50 pt-3">
            <TrendingUp className="w-4 h-4 text-emerald-500" />
            <span>Donasi Masuk: <strong className="text-slate-800 font-medium">{donasiList.length} Transaksi</strong></span>
          </div>
        </div>

        {/* Total Tabungan Wisata Religi */}
        <div 
          onClick={() => onNavigate('tabungan')}
          className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs hover:shadow-md hover:border-amber-500/20 transition-all cursor-pointer group relative overflow-hidden"
          id="stat-card-total-tabungan"
        >
          <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-500"></div>
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">Total Saldo Tabungan Wisata</p>
              <h3 className="text-2xl font-bold text-slate-800 font-sans tracking-tight transition-colors group-hover:text-amber-600">
                {formatRupiah(totalTabungan)}
              </h3>
            </div>
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl group-hover:bg-amber-500 group-hover:text-white transition-all">
              <PiggyBank className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xs text-slate-500 gap-1.5 border-t border-slate-50 pt-3">
            <span className="flex gap-2">
              <span>Setor: <strong className="text-emerald-600">{formatRupiah(totalSetoran)}</strong></span>
              <span className="text-slate-300">|</span>
              <span>Tarik: <strong className="text-rose-600">{formatRupiah(totalPenarikan)}</strong></span>
            </span>
          </div>
        </div>

        {/* Jumlah Jamaah Aktif */}
        <div 
          onClick={() => onNavigate('jamaah')}
          className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs hover:shadow-md hover:border-emerald-500/20 transition-all cursor-pointer group relative overflow-hidden"
          id="stat-card-jumlah-jamaah"
        >
          <div className="absolute top-0 left-0 w-1.5 h-full bg-teal-600"></div>
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">Jamaah Terdaftar</p>
              <h3 className="text-2xl font-bold text-slate-800 font-sans tracking-tight transition-colors group-hover:text-teal-600">
                {jamaahList.length} Orang
              </h3>
            </div>
            <div className="p-3 bg-teal-50 text-teal-600 rounded-xl group-hover:bg-teal-600 group-hover:text-white transition-all">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xs text-slate-500 gap-1.5 border-t border-slate-50 pt-3">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Jamaah Aktif: <strong className="text-slate-800 font-medium">{totalJamaah} Jamaah</strong></span>
          </div>
        </div>

        {/* Jenis Donasi / Kategori */}
        <div 
          onClick={() => onNavigate('donasi')}
          className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs hover:shadow-md hover:border-emerald-500/20 transition-all cursor-pointer group relative overflow-hidden"
          id="stat-card-jenis-donasi"
        >
          <div className="absolute top-0 left-0 w-1.5 h-full bg-sky-500"></div>
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">Kategori Program Donasi</p>
              <h3 className="text-2xl font-bold text-slate-800 font-sans tracking-tight transition-colors group-hover:text-sky-600">
                {totalJenisDonasi} Kategori
              </h3>
            </div>
            <div className="p-3 bg-sky-50 text-sky-600 rounded-xl group-hover:bg-sky-500 group-hover:text-white transition-all">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xs text-slate-500 gap-1.5 border-t border-slate-50 pt-3">
            <span>Admin bebas menambah kategori donasi dinamis kapan saja</span>
          </div>
        </div>

        {/* Donasi Bulan Ini */}
        <div 
          onClick={() => onNavigate('report-donasi')}
          className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs hover:shadow-md hover:border-emerald-500/20 transition-all cursor-pointer group relative overflow-hidden"
          id="stat-card-donasi-bulan-ini"
        >
          <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-500"></div>
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">Donasi Bulan Ini (Juni)</p>
              <h3 className="text-2xl font-bold text-slate-800 font-sans tracking-tight transition-colors group-hover:text-indigo-600">
                {formatRupiah(donasiBulanIni)}
              </h3>
            </div>
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl group-hover:bg-indigo-500 group-hover:text-white transition-all">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xs text-emerald-600 gap-1.5 border-t border-slate-50 pt-3 font-semibold">
            <span>Kontribusi bulan ini terpantau stabil</span>
          </div>
        </div>

        {/* Tabungan Bulan Ini */}
        <div 
          onClick={() => onNavigate('report-tabungan')}
          className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs hover:shadow-md hover:border-amber-500/20 transition-all cursor-pointer group relative overflow-hidden"
          id="stat-card-tabungan-bulan-ini"
        >
          <div className="absolute top-0 left-0 w-1.5 h-full bg-rose-500"></div>
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">Tabungan Bulan Ini (Juni)</p>
              <h3 className="text-2xl font-bold text-slate-800 font-sans tracking-tight transition-colors group-hover:text-rose-600">
                {formatRupiah(tabunganBulanIni)}
              </h3>
            </div>
            <div className="p-3 bg-rose-50 text-rose-600 rounded-xl group-hover:bg-rose-500 group-hover:text-white transition-all">
              <PiggyBank className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xs text-slate-500 gap-1.5 border-t border-slate-50 pt-3">
            <span>Setor: <strong className="text-emerald-600">{formatRupiah(tabunganSetoranBulanIni)}</strong> | Tarik: <strong className="text-rose-600">{formatRupiah(tabunganPenarikanBulanIni)}</strong></span>
          </div>
        </div>

      </div>

      {/* Interactive SVG Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* 1. Monthly Donation Chart */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-slate-800 font-sans text-sm md:text-base flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
              Grafik Perkembangan Donasi Bulanan (2026)
            </h3>
            <span className="text-xs font-mono font-medium bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full">
              IDR Rupiah
            </span>
          </div>
          
          <div className="relative h-64 w-full flex items-end justify-between pt-6 border-b border-slate-100 pb-2">
            {/* Y Axis Guide Lines */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[10px] text-slate-400 font-mono pb-8">
              <div className="border-b border-slate-50 w-full pb-1">{formatRupiah(maxDonasi)}</div>
              <div className="border-b border-slate-50 w-full pb-1">{formatRupiah(maxDonasi / 2)}</div>
              <div className="border-b border-slate-50 w-full pb-1">Rp 0</div>
            </div>

            {/* Bars */}
            <div className="relative z-10 w-full flex items-end justify-around h-full pt-10">
              {months.map((m, index) => {
                const val = monthlyDonasiSums[index];
                const heightPct = maxDonasi > 0 ? (val / maxDonasi) * 75 : 0; // max height is 75% to leave room for labels
                
                return (
                  <div 
                    key={m.code}
                    className="flex flex-col items-center flex-1 group"
                    onMouseEnter={() => setHoveredBar({ type: 'donasi', index, text: `Donasi ${m.label}: ${formatRupiah(val)}` })}
                    onMouseLeave={() => setHoveredBar(null)}
                  >
                    {/* Tooltip on top of bar */}
                    <div className="absolute bottom-[85%] bg-slate-800 text-white text-[10px] px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-md z-20 whitespace-nowrap">
                      {formatRupiah(val)}
                    </div>

                    {/* Actual Bar */}
                    <div 
                      style={{ height: `${heightPct}%` }}
                      className="w-8 md:w-12 bg-gradient-to-t from-emerald-600 to-emerald-400 rounded-t-lg transition-all duration-500 hover:scale-x-105 hover:from-amber-500 hover:to-amber-400 shadow-sm cursor-pointer relative"
                    >
                      {/* Active glow inside bar */}
                      <div className="absolute top-0 left-0 right-0 h-1 bg-white/20 rounded-t-lg"></div>
                    </div>
                    {/* Month Label */}
                    <span className="mt-2 text-xs font-medium text-slate-600">{m.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
          {hoveredBar && hoveredBar.type === 'donasi' && (
            <div className="bg-emerald-50/50 p-2.5 rounded-xl text-center text-xs text-emerald-800 font-medium">
              {hoveredBar.text}
            </div>
          )}
        </div>

        {/* 2. Monthly Savings Chart (Setoran vs Penarikan) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-slate-800 font-sans text-sm md:text-base flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
              Grafik Tabungan Wisata Religi (Setor vs Tarik)
            </h3>
            <div className="flex gap-3 text-xs">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-500"></span> Setor</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-rose-500"></span> Tarik</span>
            </div>
          </div>

          <div className="relative h-64 w-full flex items-end justify-between pt-6 border-b border-slate-100 pb-2">
            {/* Y Axis Guide Lines */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[10px] text-slate-400 font-mono pb-8">
              <div className="border-b border-slate-50 w-full pb-1">{formatRupiah(maxSavings)}</div>
              <div className="border-b border-slate-50 w-full pb-1">{formatRupiah(maxSavings / 2)}</div>
              <div className="border-b border-slate-50 w-full pb-1">Rp 0</div>
            </div>

            {/* Dual Bars */}
            <div className="relative z-10 w-full flex items-end justify-around h-full pt-10">
              {months.map((m, index) => {
                const setor = monthlySavingsSetoran[index];
                const tarik = monthlySavingsPenarikan[index];
                const heightSetor = maxSavings > 0 ? (setor / maxSavings) * 75 : 0;
                const heightTarik = maxSavings > 0 ? (tarik / maxSavings) * 75 : 0;

                return (
                  <div 
                    key={`sav-${m.code}`}
                    className="flex flex-col items-center flex-1 group"
                    onMouseEnter={() => setHoveredBar({ type: 'tabungan', index, text: `${m.label} -> Setoran: ${formatRupiah(setor)} | Penarikan: ${formatRupiah(tarik)}` })}
                    onMouseLeave={() => setHoveredBar(null)}
                  >
                    {/* Tooltip on top of bar */}
                    <div className="absolute bottom-[85%] bg-slate-800 text-white text-[10px] px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-md z-20 whitespace-nowrap">
                      S: {formatRupiah(setor)} / T: {formatRupiah(tarik)}
                    </div>

                    <div className="flex gap-1 items-end h-full w-full justify-center">
                      {/* Setoran Bar */}
                      <div 
                        style={{ height: `${heightSetor}%` }}
                        className="w-4 md:w-6 bg-emerald-500 rounded-t-sm transition-all duration-300 hover:bg-emerald-600 shadow-xs cursor-pointer"
                      ></div>
                      {/* Penarikan Bar */}
                      <div 
                        style={{ height: `${heightTarik}%` }}
                        className="w-4 md:w-6 bg-rose-500 rounded-t-sm transition-all duration-300 hover:bg-rose-600 shadow-xs cursor-pointer"
                      ></div>
                    </div>

                    {/* Month Label */}
                    <span className="mt-2 text-xs font-medium text-slate-600">{m.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
          {hoveredBar && hoveredBar.type === 'tabungan' && (
            <div className="bg-amber-50/50 p-2.5 rounded-xl text-center text-xs text-amber-800 font-medium">
              {hoveredBar.text}
            </div>
          )}
        </div>

      </div>

      {/* 3. Category Donation Breakdown List and Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Donation Category Distribution */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4 lg:col-span-1">
          <h3 className="font-semibold text-slate-800 font-sans text-sm md:text-base flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
            Proporsi Donasi per Program
          </h3>
          
          <div className="space-y-4 pt-2">
            {categorySums.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-xs">
                Belum ada data donasi masuk.
              </div>
            ) : (
              categorySums.map((cat, idx) => {
                const percentage = Math.round((cat.sum / totalCategorySum) * 100);
                const barColor = colors[idx % colors.length];
                
                return (
                  <div key={cat.name} className="space-y-1">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-700 truncate max-w-[150px]">{cat.name}</span>
                      <span className="text-slate-500">{percentage}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        style={{ width: `${percentage}%` }}
                        className={`h-full rounded-full ${barColor} transition-all duration-1000`}
                      ></div>
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono text-right">
                      {formatRupiah(cat.sum)}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Recent Transactions List combined */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4 lg:col-span-2">
          <h3 className="font-semibold text-slate-800 font-sans text-sm md:text-base flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
            Aktivitas Transaksi Terbaru (Donasi & Tabungan)
          </h3>

          <div className="divide-y divide-slate-100">
            {/* Merging the first few donasi and tabungan transactions for recent logs */}
            {[
              ...donasiList.map(d => ({ ...d, type: 'Donasi' as const })),
              ...tabunganList.map(t => ({ ...t, type: 'Tabungan' as const }))
            ]
              .sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime())
              .slice(0, 5)
              .map((trx, index) => {
                const isDonation = trx.type === 'Donasi';
                const isSetor = !isDonation && (trx as any).tipe === 'Setoran';
                const isTarik = !isDonation && (trx as any).tipe === 'Penarikan';

                return (
                  <div key={`${trx.id}-${index}`} className="py-3 flex justify-between items-center text-xs">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${
                        isDonation 
                          ? 'bg-emerald-50 text-emerald-600' 
                          : isSetor 
                            ? 'bg-amber-50 text-amber-600' 
                            : 'bg-rose-50 text-rose-600'
                      }`}>
                        {isDonation ? <Wallet className="w-4 h-4" /> : <PiggyBank className="w-4 h-4" />}
                      </div>
                      <div className="space-y-0.5">
                        <div className="font-semibold text-slate-800">{trx.namaJamaah}</div>
                        <div className="text-[10px] text-slate-400 flex items-center gap-2">
                          <span className="font-mono bg-slate-100 text-slate-600 px-1 rounded">{trx.trxNo}</span>
                          <span>&bull;</span>
                          <span>{trx.tanggal}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right space-y-0.5">
                      <span className={`font-bold font-mono text-xs ${
                        isDonation 
                          ? 'text-emerald-600' 
                          : isSetor 
                            ? 'text-amber-500' 
                            : 'text-rose-600'
                      }`}>
                        {isTarik ? '-' : '+'}{formatRupiah(trx.nominal)}
                      </span>
                      <div className="text-[10px] text-slate-500 font-medium">
                        {isDonation 
                          ? (trx as any).kategoriDonasi 
                          : `${(trx as any).tujuanWisata} (${(trx as any).tipe})`}
                      </div>
                    </div>
                  </div>
                );
              })}
            
            {donasiList.length === 0 && tabunganList.length === 0 && (
              <div className="text-center py-10 text-slate-400">
                Belum ada transaksi terekam.
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
