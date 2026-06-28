/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Tabungan, Jamaah, Role } from '../types';
import { Plus, Edit, Trash2, Search, PiggyBank, ArrowUpRight, ArrowDownLeft, Check, AlertCircle, Bookmark, Compass, UserCheck } from 'lucide-react';

interface TabunganMenuProps {
  tabunganList: Tabungan[];
  jamaahList: Jamaah[];
  role: Role;
  onAddTabungan: (transaction: Tabungan) => void;
  onEditTabungan: (transaction: Tabungan) => void;
  onDeleteTabungan: (id: string) => void;
  addNotification: (tipe: 'donation' | 'savings' | 'info' | 'system', judul: string, pesan: string) => void;
}

export default function TabunganMenu({
  tabunganList,
  jamaahList,
  role,
  onAddTabungan,
  onEditTabungan,
  onDeleteTabungan,
  addNotification,
}: TabunganMenuProps) {
  const [subTab, setSubTab] = useState<'list' | 'add' | 'jamaah-passport'>('list');
  const [searchTerm, setSearchTerm] = useState('');

  // Selected Jamaah Passport filter (For Jamaah Role specifically)
  const [passportSearch, setPassportSearch] = useState('');
  const [selectedPassportJamaah, setSelectedPassportJamaah] = useState<string | null>(null);

  // Form states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [namaJamaah, setNamaJamaah] = useState('');
  const [hp, setHp] = useState('');
  const [tujuanWisata, setTujuanWisata] = useState('Umrah');
  const [tipe, setTipe] = useState<'Setoran' | 'Penarikan'>('Setoran');
  const [nominal, setNominal] = useState('');
  const [tanggal, setTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [catatan, setCatatan] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Deletion confirmation state
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; name: string; trxNo: string } | null>(null);

  const isJamaah = role === 'Jamaah';
  const isOperator = role === 'Operator';
  const isAdmin = role === 'Administrator';

  // Available pre-defined travel destinations
  const travelDestinations = [
    'Ziarah Wali',
    'Ziarah Ulama',
    'Umrah',
    'Santunan'
  ];

  // Helper to format currency
  const formatRupiah = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value);
  };

  // Auto transaction number generator
  const generateTrxNo = (dateStr: string) => {
    const cleanDate = dateStr.replace(/-/g, '');
    const count = tabunganList.filter(t => t.tanggal === dateStr).length + 1;
    const seq = String(count).padStart(3, '0');
    return `TX-TAB-${cleanDate}-${seq}`;
  };

  // Helper to calculate total balance of a specific jamaah or name
  const calculateBalanceOf = (name: string) => {
    const records = tabunganList.filter(t => t.namaJamaah.toLowerCase() === name.toLowerCase());
    const setoran = records.filter(r => r.tipe === 'Setoran').reduce((sum, r) => sum + r.nominal, 0);
    const penarikan = records.filter(r => r.tipe === 'Penarikan').reduce((sum, r) => sum + r.nominal, 0);
    return { balance: setoran - penarikan, setoran, penarikan };
  };

  // Selector pre-population
  const handleSelectJamaah = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value;
    const jam = jamaahList.find(j => j.id === selectedId);
    if (jam) {
      setNamaJamaah(jam.nama);
      setHp(jam.hp);
    } else {
      setNamaJamaah('');
      setHp('');
    }
  };

  // Form submit (create or update)
  const handleSubmitTabungan = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!namaJamaah.trim()) {
      setErrorMsg('Nama Jamaah wajib diisi.');
      return;
    }
    if (!hp.trim()) {
      setErrorMsg('Nomor HP wajib diisi.');
      return;
    }
    if (!nominal || parseFloat(nominal) <= 0) {
      setErrorMsg('Nominal transaksi harus lebih besar dari 0.');
      return;
    }

    const nominalNum = parseFloat(nominal);

    // Validate Penarikan against current balance
    if (tipe === 'Penarikan' && !editingId) {
      const currentStats = calculateBalanceOf(namaJamaah);
      if (nominalNum > currentStats.balance) {
        setErrorMsg(`Saldo tabungan tidak mencukupi untuk melakukan penarikan. Saldo saat ini: ${formatRupiah(currentStats.balance)}`);
        return;
      }
    }

    if (editingId) {
      const oldTrx = tabunganList.find(t => t.id === editingId);
      const updatedTrx: Tabungan = {
        id: editingId,
        trxNo: oldTrx?.trxNo || generateTrxNo(tanggal),
        namaJamaah,
        hp,
        tujuanWisata,
        tipe,
        nominal: nominalNum,
        tanggal,
        catatan,
      };
      onEditTabungan(updatedTrx);
      addNotification(
        'savings',
        'Tabungan Diubah',
        `Transaksi tabungan ${updatedTrx.trxNo} atas nama ${namaJamaah} telah diubah.`
      );
    } else {
      const newTrx: Tabungan = {
        id: `TAB-${Date.now()}`,
        trxNo: generateTrxNo(tanggal),
        namaJamaah,
        hp,
        tujuanWisata,
        tipe,
        nominal: nominalNum,
        tanggal,
        catatan,
      };
      onAddTabungan(newTrx);
      addNotification(
        'savings',
        tipe === 'Setoran' ? 'Setoran Tabungan' : 'Penarikan Tabungan',
        `${namaJamaah} telah melakukan ${tipe === 'Setoran' ? 'setoran' : 'penarikan'} tabungan sebesar ${formatRupiah(nominalNum)}.`
      );
    }

    resetForm();
    setSubTab('list');
  };

  const handleEditClick = (tab: Tabungan) => {
    setEditingId(tab.id);
    setNamaJamaah(tab.namaJamaah);
    setHp(tab.hp);
    setTujuanWisata(tab.tujuanWisata);
    setTipe(tab.tipe);
    setNominal(tab.nominal.toString());
    setTanggal(tab.tanggal);
    setCatatan(tab.catatan);
    setSubTab('add');
  };

  const handleDeleteClick = (id: string, name: string, trxNo: string) => {
    setDeleteConfirm({ id, name, trxNo });
  };

  const handleConfirmDelete = () => {
    if (deleteConfirm) {
      onDeleteTabungan(deleteConfirm.id);
      addNotification(
        'system',
        'Tabungan Dihapus',
        `Transaksi tabungan ${deleteConfirm.trxNo} oleh ${deleteConfirm.name} telah dihapus dari database.`
      );
      setDeleteConfirm(null);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setNamaJamaah('');
    setHp('');
    setTujuanWisata('Umrah');
    setTipe('Setoran');
    setNominal('');
    setTanggal(new Date().toISOString().split('T')[0]);
    setCatatan('');
    setErrorMsg('');
  };

  // Searching for passport matching
  const passportMatchedJamaah = jamaahList.filter(j => {
    const q = passportSearch.toLowerCase();
    return j.nama.toLowerCase().includes(q) || j.hp.includes(q);
  });

  // Filter main tabungan list
  const filteredTransactions = tabunganList.filter(t => {
    const search = searchTerm.toLowerCase();
    return (
      t.namaJamaah.toLowerCase().includes(search) ||
      t.trxNo.toLowerCase().includes(search) ||
      t.tujuanWisata.toLowerCase().includes(search) ||
      t.hp.includes(search)
    );
  });

  return (
    <div className="space-y-6">
      {/* Menu Sub Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 font-sans tracking-tight">Tabungan Wisata Religi</h2>
          <p className="text-slate-500 text-xs mt-0.5">Pantau setoran dan penarikan tabungan jamaah untuk pembiayaan ibadah Haji, Umroh, atau Ziarah.</p>
        </div>

        {/* Action tabs */}
        <div className="flex gap-2 self-start sm:self-auto">
          <button
            onClick={() => { setSubTab('list'); resetForm(); }}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              subTab === 'list'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            Semua Riwayat
          </button>
          
          <button
            onClick={() => setSubTab('jamaah-passport')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
              subTab === 'jamaah-passport'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            Cek Paspor Saldo
          </button>

          {!isJamaah && (
            <button
              onClick={() => { resetForm(); setSubTab('add'); }}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                subTab === 'add'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              {editingId ? 'Edit Tabungan' : 'Input Transaksi'}
            </button>
          )}
        </div>
      </div>

      {/* 1. MAIN TRANSACTIONS HISTORY LIST */}
      {subTab === 'list' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:max-w-xs">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Cari nama, nomor TRX, destinasi..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>
            <div className="text-xs text-slate-500 font-mono self-end sm:self-auto bg-slate-50 px-3 py-1 rounded-lg">
              Transaksi: <strong>{filteredTransactions.length}</strong> data terekam
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 text-[10px] uppercase font-mono tracking-wider border-b border-slate-100">
                    <th className="px-5 py-3">No. Transaksi</th>
                    <th className="px-5 py-3">Nama Jamaah</th>
                    <th className="px-5 py-3">Tujuan Wisata</th>
                    <th className="px-5 py-3">Jenis Transaksi</th>
                    <th className="px-5 py-3 text-right">Nominal</th>
                    <th className="px-5 py-3">Tanggal</th>
                    <th className="px-5 py-3">Catatan</th>
                    {!isJamaah && <th className="px-5 py-3 text-center">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredTransactions.map((tab) => (
                    <tr key={tab.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-5 py-4 font-mono font-medium text-slate-800">{tab.trxNo}</td>
                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-700">{tab.namaJamaah}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{tab.hp}</div>
                      </td>
                      <td className="px-5 py-4 font-medium text-slate-600">
                        <div className="flex items-center gap-1.5">
                          <Compass className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{tab.tujuanWisata}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 w-fit ${
                          tab.tipe === 'Setoran' 
                            ? 'bg-emerald-50 text-emerald-700' 
                            : 'bg-rose-50 text-rose-700'
                        }`}>
                          {tab.tipe === 'Setoran' ? <ArrowUpRight className="w-3 h-3 text-emerald-600" /> : <ArrowDownLeft className="w-3 h-3 text-rose-600" />}
                          {tab.tipe}
                        </span>
                      </td>
                      <td className={`px-5 py-4 text-right font-bold font-mono ${
                        tab.tipe === 'Setoran' ? 'text-emerald-600' : 'text-rose-600'
                      }`}>
                        {tab.tipe === 'Setoran' ? '+' : '-'}{formatRupiah(tab.nominal)}
                      </td>
                      <td className="px-5 py-4 text-slate-500 font-mono">{tab.tanggal}</td>
                      <td className="px-5 py-4 text-slate-500 max-w-[180px] truncate" title={tab.catatan}>{tab.catatan || '-'}</td>
                      {!isJamaah && (
                        <td className="px-5 py-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => handleEditClick(tab)}
                              title="Edit"
                              className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            {isAdmin && (
                              <button
                                onClick={() => handleDeleteClick(tab.id, tab.namaJamaah, tab.trxNo)}
                                title="Hapus"
                                className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}

                  {filteredTransactions.length === 0 && (
                    <tr>
                      <td colSpan={isJamaah ? 7 : 8} className="text-center py-12 text-slate-400">
                        Tidak ada transaksi tabungan yang cocok ditemukan.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. JAMAAH PASSPORT / INDIVIDUAL STATEMENT MODULE */}
      {subTab === 'jamaah-passport' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Passport Selector / Search side */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
            <h3 className="font-semibold text-slate-800 text-sm font-sans flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-emerald-600" />
              Pilih Paspor Jamaah
            </h3>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Cari nama atau HP..."
                value={passportSearch}
                onChange={(e) => setPassportSearch(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div className="space-y-2 max-h-[300px] overflow-y-auto divide-y divide-slate-50 pr-1">
              {passportMatchedJamaah.map(jam => {
                const stats = calculateBalanceOf(jam.nama);
                const isSelected = selectedPassportJamaah === jam.nama;

                return (
                  <div
                    key={jam.id}
                    onClick={() => setSelectedPassportJamaah(jam.nama)}
                    className={`py-2.5 px-3 rounded-xl cursor-pointer transition-all flex justify-between items-center ${
                      isSelected 
                        ? 'bg-emerald-50 border border-emerald-500/30' 
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="font-bold text-slate-700 text-xs">{jam.nama}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{jam.hp}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-slate-800 text-xs font-mono">{formatRupiah(stats.balance)}</div>
                      <div className="text-[9px] text-slate-400">Saldo Akhir</div>
                    </div>
                  </div>
                );
              })}

              {passportMatchedJamaah.length === 0 && (
                <div className="text-center py-8 text-slate-400 text-xs">
                  Tidak ada jamaah ditemukan.
                </div>
              )}
            </div>
          </div>

          {/* Balance Passport Card & Statement details */}
          <div className="md:col-span-2 space-y-5">
            {selectedPassportJamaah ? (
              (() => {
                const jam = jamaahList.find(j => j.nama.toLowerCase() === selectedPassportJamaah.toLowerCase());
                const stats = calculateBalanceOf(selectedPassportJamaah);
                const statementTrxs = tabunganList.filter(t => t.namaJamaah.toLowerCase() === selectedPassportJamaah.toLowerCase());

                return (
                  <div className="space-y-5">
                    
                    {/* The passport card banner */}
                    <div className="bg-gradient-to-br from-emerald-800 to-emerald-950 text-white rounded-2xl p-6 shadow-md relative overflow-hidden border border-amber-500/20">
                      <div className="absolute top-0 right-0 transform translate-x-12 -translate-y-6 w-48 h-48 bg-amber-500/10 rounded-full blur-xl"></div>
                      <div className="absolute -bottom-8 -left-8 w-40 h-40 bg-emerald-500/10 rounded-full blur-xl"></div>
                      
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <span className="text-[10px] font-mono font-bold tracking-widest text-amber-300 uppercase bg-amber-500/10 px-2 py-0.5 rounded">
                            PASPOR TABUNGAN HAJI & UMROH
                          </span>
                          <h4 className="text-xl font-bold font-sans tracking-tight pt-1.5">{selectedPassportJamaah}</h4>
                          <p className="text-xs text-emerald-100/80 font-mono">{jam?.hp || '-'}</p>
                        </div>
                        
                        <div className="p-2.5 bg-amber-500/20 text-amber-300 border border-amber-500/20 rounded-xl">
                          <PiggyBank className="w-6 h-6" />
                        </div>
                      </div>

                      <div className="mt-8 grid grid-cols-3 gap-4 pt-6 border-t border-white/10">
                        <div>
                          <p className="text-[10px] text-emerald-200 uppercase font-medium">Total Setoran</p>
                          <p className="text-sm font-bold font-mono mt-0.5">{formatRupiah(stats.setoran)}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-emerald-200 uppercase font-medium">Total Penarikan</p>
                          <p className="text-sm font-bold font-mono mt-0.5">{formatRupiah(stats.penarikan)}</p>
                        </div>
                        <div className="bg-amber-400/15 p-2 rounded-lg border border-amber-400/20">
                          <p className="text-[10px] text-amber-300 uppercase font-bold">SALDO AKHIR</p>
                          <p className="text-base font-extrabold font-mono text-amber-200">{formatRupiah(stats.balance)}</p>
                        </div>
                      </div>
                    </div>

                    {/* Statement transactions table */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-3">
                      <h5 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                        <Bookmark className="w-4 h-4 text-emerald-600" />
                        Rincian Mutasi Rekening Tabungan
                      </h5>

                      <div className="divide-y divide-slate-100">
                        {statementTrxs
                          .sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime())
                          .map(st => (
                            <div key={st.id} className="py-3 flex justify-between items-center text-xs">
                              <div className="space-y-1">
                                <div className="font-semibold text-slate-700 flex items-center gap-2">
                                  <span>{st.tujuanWisata}</span>
                                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold ${
                                    st.tipe === 'Setoran' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                                  }`}>{st.tipe}</span>
                                </div>
                                <div className="text-[10px] text-slate-400 font-mono">
                                  {st.trxNo} &bull; {st.tanggal}
                                </div>
                                {st.catatan && <p className="text-[10px] text-slate-400 italic font-sans">Catatan: {st.catatan}</p>}
                              </div>
                              <div className={`font-bold font-mono text-sm ${
                                st.tipe === 'Setoran' ? 'text-emerald-600' : 'text-rose-600'
                              }`}>
                                {st.tipe === 'Setoran' ? '+' : '-'}{formatRupiah(st.nominal)}
                              </div>
                            </div>
                          ))}

                        {statementTrxs.length === 0 && (
                          <div className="text-center py-10 text-slate-400 text-xs">
                            Belum ada riwayat mutasi tabungan terdaftar.
                          </div>
                        )}
                      </div>
                    </div>

                  </div>
                );
              })()
            ) : (
              <div className="bg-white border border-slate-100 rounded-2xl p-12 text-center text-slate-400 flex flex-col items-center justify-center gap-3">
                <PiggyBank className="w-12 h-12 text-slate-300" />
                <div className="space-y-1 max-w-sm">
                  <p className="font-bold text-slate-700">Silakan pilih salah satu nama Jamaah di panel kiri</p>
                  <p className="text-xs text-slate-500">Pilih nama jamaah untuk mencetak laporan rekening tabungan syariah digital mereka, melihat rincian setoran, dan sisa saldo tujuan.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. INPUT TRANSACTION FORM */}
      {subTab === 'add' && !isJamaah && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm max-w-2xl mx-auto overflow-hidden">
          <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
            <h3 className="font-semibold text-slate-800 font-sans text-sm md:text-base">
              {editingId ? 'Edit Transaksi Tabungan' : 'Formulir Setoran / Penarikan Tabungan'}
            </h3>
            {editingId && (
              <span className="text-xs font-mono bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full font-bold">
                EDIT MODE
              </span>
            )}
          </div>

          <form onSubmit={handleSubmitTabungan} className="p-6 space-y-4">
            {errorMsg && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-3 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Quick prefill selector */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">Pilih Jamaah Terdaftar</label>
              <select
                onChange={handleSelectJamaah}
                defaultValue=""
                className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              >
                <option value="">-- Cari Nama Jamaah --</option>
                {jamaahList.map(j => (
                  <option key={j.id} value={j.id}>
                    {j.nama} ({j.hp})
                  </option>
                ))}
              </select>
            </div>

            {/* Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Nama Jamaah *</label>
                <input
                  type="text"
                  required
                  placeholder="Ketik nama jamaah..."
                  value={namaJamaah}
                  onChange={(e) => setNamaJamaah(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Nomor HP / WhatsApp *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: 628123456789"
                  value={hp}
                  onChange={(e) => setHp(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Tujuan Wisata Religi *</label>
                <select
                  value={tujuanWisata}
                  onChange={(e) => setTujuanWisata(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                >
                  {travelDestinations.map(dest => (
                    <option key={dest} value={dest}>{dest}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Nominal Transaksi (Rp) *</label>
                <input
                  type="number"
                  required
                  placeholder="Contoh: 1000000"
                  value={nominal}
                  onChange={(e) => setNominal(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Tipe Transaksi *</label>
                <div className="grid grid-cols-2 gap-3">
                  {(['Setoran', 'Penarikan'] as const).map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTipe(t)}
                      className={`py-2 px-1 rounded-xl text-center text-xs font-semibold border transition-all ${
                        tipe === t
                          ? t === 'Setoran'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-500 font-bold'
                            : 'bg-rose-50 text-rose-800 border-rose-500 font-bold'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Tanggal Transaksi *</label>
                <input
                  type="date"
                  required
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">Catatan / Keterangan Tambahan</label>
              <textarea
                placeholder="Pembayaran cicilan ke-3 Umroh..."
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                rows={2}
                className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            {/* Buttons */}
            <div className="flex gap-2.5 pt-4 justify-end border-t border-slate-100">
              <button
                type="button"
                onClick={() => { resetForm(); setSubTab('list'); }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-semibold transition-all"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all flex items-center gap-1"
              >
                <Check className="w-4 h-4" />
                {editingId ? 'Simpan Transaksi' : 'Proses Transaksi'}
              </button>
            </div>

          </form>
        </div>
      )}

      {/* Deletion Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl border border-slate-100 animate-in fade-in zoom-in duration-200">
            <div className="text-center">
              <div className="w-12 h-12 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-6 h-6 text-rose-600" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Konfirmasi Hapus</h3>
              <p className="text-slate-500 text-xs mt-2 leading-relaxed">
                Apakah Anda yakin ingin menghapus transaksi tabungan <strong className="text-slate-800">{deleteConfirm.trxNo}</strong> oleh <strong className="text-slate-800">{deleteConfirm.name}</strong>?
              </p>
              <p className="text-[10px] text-rose-500 bg-rose-50/50 rounded-lg py-1 px-2 mt-3 italic font-medium">
                Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-semibold transition-all"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
