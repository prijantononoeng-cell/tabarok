/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Donasi, KategoriDonasi, Jamaah, Role } from '../types';
import { Plus, Edit, Trash2, Search, FileText, Check, AlertCircle, Upload, Eye, X, Layers } from 'lucide-react';
import { svgAssets } from '../data/initialData';

interface DonasiMenuProps {
  donasiList: Donasi[];
  kategoriList: KategoriDonasi[];
  jamaahList: Jamaah[];
  role: Role;
  onAddDonasi: (donasi: Donasi) => void;
  onEditDonasi: (donasi: Donasi) => void;
  onDeleteDonasi: (id: string) => void;
  onAddKategori: (nama: string) => void;
  onEditKategori: (id: string, nama: string) => void;
  onDeleteKategori: (id: string) => void;
  addNotification: (tipe: 'donation' | 'savings' | 'info' | 'system', judul: string, pesan: string) => void;
}

export default function DonasiMenu({
  donasiList,
  kategoriList,
  jamaahList,
  role,
  onAddDonasi,
  onEditDonasi,
  onDeleteDonasi,
  onAddKategori,
  onEditKategori,
  onDeleteKategori,
  addNotification,
}: DonasiMenuProps) {
  // Navigation inside Donasi: 'list' | 'add' | 'categories'
  const [subTab, setSubTab] = useState<'list' | 'add' | 'categories'>('list');
  const [searchTerm, setSearchTerm] = useState('');

  // Form states for adding/editing donation
  const [editingId, setEditingId] = useState<string | null>(null);
  const [namaJamaah, setNamaJamaah] = useState('');
  const [hp, setHp] = useState('');
  const [selectedKategori, setSelectedKategori] = useState('');
  const [nominal, setNominal] = useState('');
  const [metode, setMetode] = useState<'Tunai' | 'Transfer' | 'QRIS'>('Transfer');
  const [tanggal, setTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [keterangan, setKeterangan] = useState('');
  const [buktiTransfer, setBuktiTransfer] = useState<string>('');
  
  // Category CRUD state
  const [newKatName, setNewKatName] = useState('');
  const [editingKatId, setEditingKatId] = useState<string | null>(null);
  const [editingKatName, setEditingKatName] = useState('');

  // UI state
  const [dragActive, setDragActive] = useState(false);
  const [activeReceiptPreview, setActiveReceiptPreview] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isJamaah = role === 'Jamaah';
  const isOperator = role === 'Operator';
  const isAdmin = role === 'Administrator';

  // Format IDR helper
  const formatRupiah = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value);
  };

  // Autonumber generator: TX-DON-[YYYYMMDD]-xxxx
  const generateTrxNo = (dateStr: string) => {
    const cleanDate = dateStr.replace(/-/g, '');
    const count = donasiList.filter(d => d.tanggal === dateStr).length + 1;
    const seq = String(count).padStart(3, '0');
    return `TX-DON-${cleanDate}-${seq}`;
  };

  // Select an existing Jamaah to prefill form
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

  // Drag-and-drop receipt upload triggers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  // Emulate file processing by converting to a local Mock Base64 or reading as DataURL
  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      if (uploadEvent.target?.result) {
        setBuktiTransfer(uploadEvent.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  // Create or Update donation submit
  const handleSubmitDonasi = (e: React.FormEvent) => {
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
    if (!selectedKategori) {
      setErrorMsg('Pilih jenis donasi.');
      return;
    }
    if (!nominal || parseFloat(nominal) <= 0) {
      setErrorMsg('Nominal donasi harus lebih dari 0.');
      return;
    }

    const nominalNum = parseFloat(nominal);

    if (editingId) {
      // Find old one to preserve trxNo
      const oldTrx = donasiList.find(d => d.id === editingId);
      const updatedTrx: Donasi = {
        id: editingId,
        trxNo: oldTrx?.trxNo || generateTrxNo(tanggal),
        namaJamaah,
        hp,
        kategoriDonasi: selectedKategori,
        nominal: nominalNum,
        metodePembayaran: metode,
        tanggal,
        keterangan,
        buktiTransfer: buktiTransfer || svgAssets.qris, // Default mock if omitted
      };
      onEditDonasi(updatedTrx);
      addNotification(
        'donation',
        'Donasi Diperbarui',
        `Transaksi ${updatedTrx.trxNo} atas nama ${namaJamaah} telah berhasil diubah.`
      );
    } else {
      const newTrx: Donasi = {
        id: `DON-${Date.now()}`,
        trxNo: generateTrxNo(tanggal),
        namaJamaah,
        hp,
        kategoriDonasi: selectedKategori,
        nominal: nominalNum,
        metodePembayaran: metode,
        tanggal,
        keterangan,
        buktiTransfer: buktiTransfer || (metode !== 'Tunai' ? svgAssets.qris : undefined),
      };
      onAddDonasi(newTrx);
      addNotification(
        'donation',
        'Donasi Masuk',
        `${namaJamaah} menyetorkan donasi ${formatRupiah(nominalNum)} untuk program ${selectedKategori}.`
      );
    }

    // Reset Form & Return to List
    resetForm();
    setSubTab('list');
  };

  const handleEditClick = (don: Donasi) => {
    setEditingId(don.id);
    setNamaJamaah(don.namaJamaah);
    setHp(don.hp);
    setSelectedKategori(don.kategoriDonasi);
    setNominal(don.nominal.toString());
    setMetode(don.metodePembayaran);
    setTanggal(don.tanggal);
    setKeterangan(don.keterangan);
    setBuktiTransfer(don.buktiTransfer || '');
    setSubTab('add');
  };

  const handleDeleteClick = (id: string, name: string, trxNo: string) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus transaksi ${trxNo} atas nama ${name}?`)) {
      onDeleteDonasi(id);
      addNotification(
        'system',
        'Donasi Dihapus',
        `Transaksi donasi ${trxNo} oleh ${name} telah dihapus dari sistem.`
      );
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setNamaJamaah('');
    setHp('');
    setSelectedKategori(kategoriList[0]?.nama || '');
    setNominal('');
    setMetode('Transfer');
    setTanggal(new Date().toISOString().split('T')[0]);
    setKeterangan('');
    setBuktiTransfer('');
    setErrorMsg('');
  };

  // Add category submit
  const handleCreateKategori = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKatName.trim()) return;

    // Check duplication
    const exists = kategoriList.some(k => k.nama.toLowerCase() === newKatName.trim().toLowerCase());
    if (exists) {
      alert('Kategori donasi tersebut sudah ada.');
      return;
    }

    onAddKategori(newKatName.trim());
    addNotification('system', 'Kategori Ditambahkan', `Kategori donasi baru '${newKatName.trim()}' berhasil ditambahkan.`);
    setNewKatName('');
  };

  // Edit category trigger & submit
  const handleSaveKategoriEdit = (id: string) => {
    if (!editingKatName.trim()) return;
    onEditKategori(id, editingKatName.trim());
    addNotification('system', 'Kategori Diubah', `Kategori donasi telah diperbarui menjadi '${editingKatName.trim()}'.`);
    setEditingKatId(null);
    setEditingKatName('');
  };

  const handleDeleteKategoriClick = (id: string, name: string) => {
    if (window.confirm(`Hapus kategori '${name}'? Tindakan ini tidak menghapus donasi historis yang sudah tercatat.`)) {
      onDeleteKategori(id);
      addNotification('system', 'Kategori Dihapus', `Kategori donasi '${name}' telah dihapus.`);
    }
  };

  // Filter donations search
  const filteredDonations = donasiList.filter(d => {
    const search = searchTerm.toLowerCase();
    return (
      d.namaJamaah.toLowerCase().includes(search) ||
      d.trxNo.toLowerCase().includes(search) ||
      d.kategoriDonasi.toLowerCase().includes(search) ||
      d.hp.includes(search)
    );
  });

  return (
    <div className="space-y-6">
      {/* Menu Sub Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 font-sans tracking-tight">Manajemen Donasi Jamaah</h2>
          <p className="text-slate-500 text-xs mt-0.5">Catat kontribusi infaq, sedekah, dan wakaf jamaah dengan mudah.</p>
        </div>

        {/* Action tabs inside donation tab */}
        <div className="flex gap-2 self-start sm:self-auto">
          <button
            onClick={() => { setSubTab('list'); resetForm(); }}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              subTab === 'list'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            Daftar Transaksi
          </button>
          {!isJamaah && (
            <>
              <button
                onClick={() => { resetForm(); setSubTab('add'); }}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  subTab === 'add'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                {editingId ? 'Edit Donasi' : 'Input Donasi'}
              </button>
              <button
                onClick={() => setSubTab('categories')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  subTab === 'categories'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                Atur Jenis Donasi
              </button>
            </>
          )}
        </div>
      </div>

      {/* 1. LIST TRANSAKSI */}
      {subTab === 'list' && (
        <div className="space-y-4">
          {/* Filtering and search */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:max-w-xs">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Cari nama, nomor TRX, jenis..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>
            <div className="text-xs text-slate-500 font-mono self-end sm:self-auto bg-slate-50 px-3 py-1 rounded-lg">
              Terfilter: <strong>{filteredDonations.length}</strong> dari {donasiList.length} Donasi
            </div>
          </div>

          {/* Table Container */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 text-[10px] uppercase font-mono tracking-wider border-b border-slate-100">
                    <th className="px-5 py-3">No. Transaksi</th>
                    <th className="px-5 py-3">Nama Jamaah</th>
                    <th className="px-5 py-3">Jenis Donasi</th>
                    <th className="px-5 py-3 text-right">Nominal</th>
                    <th className="px-5 py-3">Metode</th>
                    <th className="px-5 py-3">Tanggal</th>
                    <th className="px-5 py-3">Keterangan</th>
                    <th className="px-5 py-3 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredDonations.map((don) => (
                    <tr key={don.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-5 py-4 font-mono font-medium text-slate-800">{don.trxNo}</td>
                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-700">{don.namaJamaah}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{don.hp}</div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full text-[10px] font-medium inline-block">
                          {don.kategoriDonasi}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right font-bold text-slate-800 font-mono">
                        {formatRupiah(don.nominal)}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                          don.metodePembayaran === 'Tunai' 
                            ? 'bg-amber-100 text-amber-800' 
                            : don.metodePembayaran === 'Transfer' 
                              ? 'bg-blue-100 text-blue-800' 
                              : 'bg-indigo-100 text-indigo-800'
                        }`}>
                          {don.metodePembayaran}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-slate-500 font-mono">{don.tanggal}</td>
                      <td className="px-5 py-4 text-slate-500 max-w-[200px] truncate" title={don.keterangan}>
                        {don.keterangan || '-'}
                      </td>
                      <td className="px-5 py-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {don.buktiTransfer && (
                            <button
                              onClick={() => setActiveReceiptPreview(don.buktiTransfer || null)}
                              title="Lihat Bukti Transfer"
                              className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          )}
                          {!isJamaah && (
                            <>
                              <button
                                onClick={() => handleEditClick(don)}
                                title="Edit"
                                className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              {isAdmin && (
                                <button
                                  onClick={() => handleDeleteClick(don.id, don.namaJamaah, don.trxNo)}
                                  title="Hapus"
                                  className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredDonations.length === 0 && (
                    <tr>
                      <td colSpan={8} className="text-center py-12 text-slate-400">
                        Tidak ada transaksi donasi ditemukan yang cocok.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. FORM INPUT / EDIT TRANSAKSI */}
      {subTab === 'add' && !isJamaah && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm max-w-2xl mx-auto overflow-hidden">
          <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
            <h3 className="font-semibold text-slate-800 font-sans text-sm md:text-base">
              {editingId ? `Edit Transaksi Donasi` : 'Formulir Input Donasi Baru'}
            </h3>
            {editingId && (
              <span className="text-xs font-mono bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full font-bold">
                EDIT MODE
              </span>
            )}
          </div>

          <form onSubmit={handleSubmitDonasi} className="p-6 space-y-4">
            {errorMsg && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-3 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Quick Select from Registered Jamaah */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">Pilih dari Jamaah Terdaftar (Opsional)</label>
              <select
                onChange={handleSelectJamaah}
                defaultValue=""
                className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              >
                <option value="">-- Isi Manual / Pilih Jamaah Terdaftar --</option>
                {jamaahList.map(j => (
                  <option key={j.id} value={j.id}>
                    {j.nama} ({j.hp})
                  </option>
                ))}
              </select>
            </div>

            {/* Manual Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Nama Lengkap Jamaah *</label>
                <input
                  type="text"
                  required
                  placeholder="Masukkan nama donatur..."
                  value={namaJamaah}
                  onChange={(e) => setNamaJamaah(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Nomor WhatsApp / HP *</label>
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
                <label className="block text-xs font-semibold text-slate-700">Jenis / Kategori Donasi *</label>
                <select
                  value={selectedKategori}
                  onChange={(e) => setSelectedKategori(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                >
                  <option value="">-- Pilih Kategori --</option>
                  {kategoriList.map(kat => (
                    <option key={kat.id} value={kat.nama}>{kat.nama}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Nominal Kontribusi (Rp) *</label>
                <input
                  type="number"
                  required
                  placeholder="Contoh: 500000"
                  value={nominal}
                  onChange={(e) => setNominal(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Metode Pembayaran *</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Tunai', 'Transfer', 'QRIS'] as const).map(m => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMetode(m)}
                      className={`py-2 px-1 rounded-xl text-center text-xs font-semibold border transition-all ${
                        metode === m 
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-500 font-bold' 
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {m}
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
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">Keterangan / Catatan Tambahan</label>
              <textarea
                placeholder="Infaq pembangunan masjid..."
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
                rows={2}
                className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>

            {/* Receipt Upload with Drag-and-drop & click */}
            {metode !== 'Tunai' && (
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Upload Bukti Transfer / QRIS (Opsional)</label>
                
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={triggerFileInput}
                  className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-1.5 min-h-[120px] ${
                    dragActive 
                      ? 'border-emerald-500 bg-emerald-50/50' 
                      : buktiTransfer 
                        ? 'border-emerald-500/40 bg-emerald-50/10' 
                        : 'border-slate-200 hover:border-emerald-400 bg-slate-50/50'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileInputChange}
                    className="hidden"
                  />
                  
                  {buktiTransfer ? (
                    <div className="space-y-2">
                      <div className="relative mx-auto w-16 h-16 border rounded overflow-hidden shadow-xs bg-white">
                        <img src={buktiTransfer} alt="Bukti Transfer" className="w-full h-full object-contain" />
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); setBuktiTransfer(''); }}
                          className="absolute -top-1 -right-1 bg-rose-600 text-white rounded-full p-0.5"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="text-[10px] text-emerald-700 font-medium block">File terunggah (Klik / seret untuk ganti)</span>
                    </div>
                  ) : (
                    <>
                      <Upload className="w-6 h-6 text-slate-400" />
                      <div className="text-xs text-slate-600 font-medium">Seret foto ke sini, atau <span className="text-emerald-600 font-bold underline">pilih file</span></div>
                      <p className="text-[10px] text-slate-400">Mendukung format PNG, JPG, JPEG maks 2MB</p>
                    </>
                  )}
                </div>
              </div>
            )}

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
                {editingId ? 'Simpan Perubahan' : 'Catat Donasi'}
              </button>
            </div>

          </form>
        </div>
      )}

      {/* 3. ATUR KATEGORI / JENIS DONASI */}
      {subTab === 'categories' && !isJamaah && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Add Category Form */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs h-fit space-y-4">
            <h3 className="font-semibold text-slate-800 font-sans text-sm md:text-base flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-emerald-600" />
              Tambah Kategori Baru
            </h3>
            
            <form onSubmit={handleCreateKategori} className="space-y-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-600">Nama Kategori Donasi</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Operasional Ambulans..."
                  value={newKatName}
                  onChange={(e) => setNewKatName(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all"
              >
                Tambahkan Kategori
              </button>
            </form>
          </div>

          {/* List Categories */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs md:col-span-2 space-y-4">
            <h3 className="font-semibold text-slate-800 font-sans text-sm md:text-base">
              Daftar Kategori Donasi Dinamis
            </h3>

            <div className="divide-y divide-slate-100">
              {kategoriList.map(kat => (
                <div key={kat.id} className="py-3 flex justify-between items-center text-xs">
                  {editingKatId === kat.id ? (
                    <div className="flex gap-2 items-center w-full">
                      <input
                        type="text"
                        value={editingKatName}
                        onChange={(e) => setEditingKatName(e.target.value)}
                        className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500"
                      />
                      <button
                        onClick={() => handleSaveKategoriEdit(kat.id)}
                        className="px-3 py-1.5 bg-emerald-600 text-white font-semibold rounded-lg text-[10px]"
                      >
                        Simpan
                      </button>
                      <button
                        onClick={() => { setEditingKatId(null); setEditingKatName(''); }}
                        className="px-3 py-1.5 bg-slate-100 text-slate-600 font-semibold rounded-lg text-[10px]"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                        <span className="font-medium text-slate-700 text-sm">{kat.nama}</span>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => { setEditingKatId(kat.id); setEditingKatName(kat.nama); }}
                          className="p-1 text-slate-400 hover:text-amber-600 transition-all"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => handleDeleteKategoriClick(kat.id, kat.nama)}
                            className="p-1 text-slate-400 hover:text-rose-600 transition-all"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* Lightbox Receipt Preview Modal */}
      {activeReceiptPreview && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl relative">
            <button
              onClick={() => setActiveReceiptPreview(null)}
              className="absolute top-4 right-4 bg-slate-100 hover:bg-slate-200 rounded-full p-1 text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="p-6 space-y-4">
              <h4 className="font-bold text-slate-800 text-sm font-sans flex items-center gap-1.5 border-b border-slate-100 pb-3">
                <FileText className="w-4 h-4 text-emerald-600" />
                Bukti Transfer / QRIS Transaksi
              </h4>
              <div className="border border-slate-100 rounded-xl overflow-hidden bg-slate-50 flex items-center justify-center min-h-[250px]">
                <img src={activeReceiptPreview} alt="Bukti Transfer Preview" className="max-h-[350px] object-contain" />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = activeReceiptPreview;
                    link.download = `bukti-donasi-tabarok.svg`;
                    link.click();
                  }}
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold text-center"
                >
                  Download Gambar
                </button>
                <button
                  onClick={() => setActiveReceiptPreview(null)}
                  className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-semibold text-center"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
