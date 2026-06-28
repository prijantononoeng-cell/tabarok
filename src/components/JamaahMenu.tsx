/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Jamaah, Role } from '../types';
import { Plus, Edit, Trash2, Search, Check, AlertCircle, Upload, X, UserMinus, UserCheck, ShieldAlert } from 'lucide-react';
import { svgAssets } from '../data/initialData';

interface JamaahMenuProps {
  jamaahList: Jamaah[];
  role: Role;
  onAddJamaah: (jamaah: Jamaah) => void;
  onAddBulkJamaah: (list: Jamaah[]) => void;
  onEditJamaah: (jamaah: Jamaah) => void;
  onDeleteJamaah: (id: string) => void;
  addNotification: (tipe: 'donation' | 'savings' | 'info' | 'system', judul: string, pesan: string) => void;
}

export default function JamaahMenu({
  jamaahList,
  role,
  onAddJamaah,
  onAddBulkJamaah,
  onEditJamaah,
  onDeleteJamaah,
  addNotification,
}: JamaahMenuProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | 'Aktif' | 'Nonaktif'>('Semua');

  // Form states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nama, setNama] = useState('');
  const [alamat, setAlamat] = useState('');
  const [hp, setHp] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'Aktif' | 'Nonaktif'>('Aktif');
  const [foto, setFoto] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState('');

  // Bulk add states
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [bulkError, setBulkError] = useState('');
  const [bulkSuccessCount, setBulkSuccessCount] = useState<number | null>(null);
  const bulkFileRef = useRef<HTMLInputElement>(null);

  const isJamaah = role === 'Jamaah';
  const isOperator = role === 'Operator';
  const isAdmin = role === 'Administrator';

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto generated ID: JAM-xxxx (empat angka)
  const generateJamaahId = () => {
    const lastId = jamaahList[jamaahList.length - 1]?.id || 'JAM-0000';
    const num = parseInt(lastId.replace('JAM-', '')) + 1;
    return `JAM-${String(num).padStart(4, '0')}`;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (loadEvent) => {
        if (loadEvent.target?.result) {
          setFoto(loadEvent.target.result as string);
        }
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!nama.trim()) {
      setErrorMsg('Nama lengkap wajib diisi.');
      return;
    }
    if (!hp.trim()) {
      setErrorMsg('Nomor HP wajib diisi.');
      return;
    }

    if (editingId) {
      const updated: Jamaah = {
        id: editingId,
        nama: nama.trim(),
        alamat: alamat.trim(),
        hp: hp.trim(),
        email: email.trim(),
        status,
        foto: foto || svgAssets.avatarM,
        tanggalDaftar: jamaahList.find(j => j.id === editingId)?.tanggalDaftar || new Date().toISOString().split('T')[0],
      };
      onEditJamaah(updated);
      addNotification('system', 'Profil Jamaah Diubah', `Profil jamaah ${nama.trim()} berhasil diperbarui.`);
    } else {
      const newJam: Jamaah = {
        id: generateJamaahId(),
        nama: nama.trim(),
        alamat: alamat.trim(),
        hp: hp.trim(),
        email: email.trim(),
        status,
        foto: foto || (Math.random() > 0.5 ? svgAssets.avatarM : svgAssets.avatarF),
        tanggalDaftar: new Date().toISOString().split('T')[0],
      };
      onAddJamaah(newJam);
      addNotification('system', 'Jamaah Baru Terdaftar', `${nama.trim()} terdaftar secara resmi sebagai jamaah Jamaah Tabarok.`);
    }

    closeForm();
  };

  const handleEditClick = (jam: Jamaah) => {
    setEditingId(jam.id);
    setNama(jam.nama);
    setAlamat(jam.alamat);
    setHp(jam.hp);
    setEmail(jam.email);
    setStatus(jam.status);
    setFoto(jam.foto || '');
    setIsFormOpen(true);
  };

  const handleDeleteClick = (id: string, name: string) => {
    if (window.confirm(`Hapus data jamaah '${name}'? Tindakan ini tidak dapat dibatalkan.`)) {
      onDeleteJamaah(id);
      addNotification('system', 'Data Jamaah Dihapus', `Data jamaah atas nama ${name} telah dihapus.`);
    }
  };

  const closeForm = () => {
    setEditingId(null);
    setNama('');
    setAlamat('');
    setHp('');
    setEmail('');
    setStatus('Aktif');
    setFoto('');
    setErrorMsg('');
    setIsFormOpen(false);
  };

  // Mock Export Excel of Jamaah database
  const handleExportExcel = () => {
    const csvContent = [
      ['ID Jamaah', 'Nama Lengkap', 'Nomor HP', 'Email', 'Alamat', 'Status Keaktifan', 'Tanggal Terdaftar'],
      ...jamaahList.map(j => [j.id, j.nama, j.hp, j.email, j.alamat, j.status, j.tanggalDaftar])
    ]
      .map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `jamaah_tabarok_database_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    alert('Database Jamaah berhasil diekspor ke CSV (Excel format). Silakan periksa folder unduhan Anda.');
  };

  const handleBulkFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (loadEvent) => {
        if (loadEvent.target?.result) {
          const content = loadEvent.target.result as string;
          const lines = content.split('\n');
          // If first line has headers, strip them
          if (lines.length > 0 && (lines[0].toLowerCase().includes('nama') || lines[0].toLowerCase().includes('hp') || lines[0].toLowerCase().includes('telepon') || lines[0].toLowerCase().includes('id'))) {
            lines.shift();
          }
          setBulkText(lines.join('\n'));
        }
      };
      reader.readAsText(file);
    }
  };

  const handleBulkImport = (e: React.FormEvent) => {
    e.preventDefault();
    setBulkError('');

    if (!bulkText.trim()) {
      setBulkError('Data masukan tidak boleh kosong.');
      return;
    }

    const lines = bulkText.split('\n');
    const newJamaahList: Jamaah[] = [];
    let skipped = 0;

    let nextIdNum = 1;
    if (jamaahList.length > 0) {
      const numericIds = jamaahList.map(j => {
        const parsed = parseInt(j.id.replace('JAM-', ''));
        return isNaN(parsed) ? 0 : parsed;
      });
      nextIdNum = Math.max(...numericIds, 0) + 1;
    }

    lines.forEach(line => {
      const cleanLine = line.trim();
      if (!cleanLine) return;

      // Handle CSV (comma) vs TSV (tab from excel copy paste)
      let parts = cleanLine.split('\t');
      if (parts.length < 2) {
        // Simple comma split, stripping internal quotes if present
        parts = cleanLine.split(',').map(p => p.replace(/^"|"$/g, '').trim());
      }

      const namaVal = parts[0]?.trim();
      const hpVal = parts[1]?.trim();
      const alamatVal = parts[2]?.trim() || '';
      const emailVal = parts[3]?.trim() || '';

      if (!namaVal || !hpVal) {
        skipped++;
        return;
      }

      const id = `JAM-${String(nextIdNum).padStart(4, '0')}`;
      nextIdNum++;

      const newJam: Jamaah = {
        id,
        nama: namaVal,
        alamat: alamatVal,
        hp: hpVal,
        email: emailVal,
        status: 'Aktif',
        foto: Math.random() > 0.5 ? svgAssets.avatarM : svgAssets.avatarF,
        tanggalDaftar: new Date().toISOString().split('T')[0],
      };

      newJamaahList.push(newJam);
    });

    if (newJamaahList.length === 0) {
      setBulkError('Gagal memproses data. Pastikan format penulisan benar (Nama dan Nomor HP wajib ada).');
      return;
    }

    onAddBulkJamaah(newJamaahList);
    addNotification('system', 'Pendaftaran Masal', `Berhasil menambahkan ${newJamaahList.length} jamaah baru secara massal.`);

    setBulkSuccessCount(newJamaahList.length);
    setBulkText('');
    setTimeout(() => {
      setBulkSuccessCount(null);
      setIsBulkOpen(false);
    }, 2000);
  };

  const filteredJamaah = jamaahList.filter(j => {
    const s = searchTerm.toLowerCase();
    const matchSearch = j.nama.toLowerCase().includes(s) || j.hp.includes(s) || j.email.toLowerCase().includes(s) || j.alamat.toLowerCase().includes(s);
    const matchStatus = statusFilter === 'Semua' || j.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6">
      {/* Menu Sub Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 font-sans tracking-tight">Database Profil Jamaah</h2>
          <p className="text-slate-500 text-xs mt-0.5">Kelola data keanggotaan jamaah masjid Tabarok untuk pelaporan dan koordinasi.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {!isJamaah && (
            <button
              onClick={() => setIsBulkOpen(true)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5 text-slate-500" />
              Pendaftaran Masal
            </button>
          )}
          <button
            onClick={handleExportExcel}
            className="px-4 py-2 bg-white text-slate-600 border border-slate-200 rounded-xl text-xs font-semibold hover:bg-slate-50 transition-all flex items-center gap-1.5"
          >
            Ekspor Database CSV
          </button>
          {!isJamaah && (
            <button
              onClick={() => { closeForm(); setIsFormOpen(true); }}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah Jamaah
            </button>
          )}
        </div>
      </div>

      {/* Main Grid View */}
      <div className="space-y-4">
        {/* Filtering & searching */}
        <div className="flex flex-col sm:flex-row items-center gap-3 justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Cari nama, hp, alamat..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="flex gap-2 w-full sm:w-auto justify-end">
            {(['Semua', 'Aktif', 'Nonaktif'] as const).map(f => (
              <button
                key={f}
                onClick={() => setStatusFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                  statusFilter === f 
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-500 font-bold' 
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Profiles Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredJamaah.map((jam) => (
            <div 
              key={jam.id}
              className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs hover:shadow-md transition-all relative overflow-hidden group"
            >
              {/* Active Status Ribbon */}
              <div className={`absolute top-0 right-0 w-2 h-full ${
                jam.status === 'Aktif' ? 'bg-emerald-500' : 'bg-slate-300'
              }`}></div>

              <div className="flex gap-4">
                {/* Photo profile */}
                <div className="w-16 h-16 rounded-xl overflow-hidden border border-slate-100 shrink-0 bg-slate-50 flex items-center justify-center">
                  <img 
                    src={jam.foto || svgAssets.avatarM} 
                    alt={jam.nama} 
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="space-y-1 min-w-0 pr-3">
                  <span className="font-mono text-[9px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded font-bold">
                    {jam.id}
                  </span>
                  <h4 className="font-bold text-slate-800 truncate text-sm md:text-base font-sans group-hover:text-emerald-600 transition-colors">
                    {jam.nama}
                  </h4>
                  <p className="text-xs text-slate-500 font-mono font-medium truncate">{jam.hp}</p>
                  <p className="text-[11px] text-slate-400 truncate">{jam.email || '-'}</p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-50 text-xs text-slate-500 space-y-2">
                <p className="line-clamp-2 min-h-[32px] text-slate-500 italic">
                  <strong>Alamat:</strong> {jam.alamat || 'Tidak tercatat'}
                </p>
                <div className="flex justify-between items-center text-[10px]">
                  <span>Terdaftar: <strong className="font-mono">{jam.tanggalDaftar}</strong></span>
                  <span className={`px-2 py-0.5 rounded-full font-bold uppercase ${
                    jam.status === 'Aktif' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {jam.status}
                  </span>
                </div>
              </div>

              {/* CRUD Actions Panel overlay on hover */}
              {!isJamaah && (
                <div className="mt-4 flex gap-1.5 justify-end">
                  <button
                    onClick={() => handleEditClick(jam)}
                    className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  {isAdmin && (
                    <button
                      onClick={() => handleDeleteClick(jam.id, jam.nama)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}

          {filteredJamaah.length === 0 && (
            <div className="col-span-full py-16 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
              <UserMinus className="w-12 h-12 text-slate-300" />
              <p className="font-bold text-slate-700">Belum ada profil Jamaah terdaftar</p>
              <p className="text-xs text-slate-500">Coba ubah kriteria pencarian atau tambahkan jamaah baru.</p>
            </div>
          )}
        </div>
      </div>

      {/* CRUD Form Dialog/Drawer Modal */}
      {isFormOpen && !isJamaah && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-100">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-semibold text-slate-800 font-sans text-sm md:text-base">
                {editingId ? 'Edit Profil Jamaah' : 'Pendaftaran Jamaah Baru'}
              </h3>
              <button onClick={closeForm} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {errorMsg && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-3 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Photo Upload preview */}
              <div className="flex gap-4 items-center">
                <div className="w-16 h-16 rounded-xl border overflow-hidden shrink-0 bg-slate-50 flex items-center justify-center">
                  <img src={foto || svgAssets.avatarM} alt="Jamaah Avatar preview" className="w-full h-full object-cover" />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">Foto Profil (Opsional)</label>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-all"
                  >
                    <Upload className="w-3.5 h-3.5" /> Unggah Foto
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
              </div>

              {/* Input details */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Nama Lengkap Jamaah *</label>
                <input
                  type="text"
                  required
                  placeholder="Ketik nama lengkap..."
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">Nomor WhatsApp / HP *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: 628123456789"
                    value={hp}
                    onChange={(e) => setHp(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">Email Jamaah</label>
                  <input
                    type="email"
                    placeholder="Contoh: email@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Alamat Rumah Lengkap</label>
                <textarea
                  placeholder="Ketik alamat rumah..."
                  value={alamat}
                  onChange={(e) => setAlamat(e.target.value)}
                  rows={2}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Status Keanggotaan *</label>
                <div className="grid grid-cols-2 gap-3">
                  {(['Aktif', 'Nonaktif'] as const).map(st => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatus(st)}
                      className={`py-2 px-1 rounded-xl text-center text-xs font-semibold border transition-all ${
                        status === st
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-500 font-bold'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2.5 pt-4 justify-end border-t border-slate-100">
                <button
                  type="button"
                  onClick={closeForm}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-semibold transition-all"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all flex items-center gap-1"
                >
                  <Check className="w-4 h-4" />
                  {editingId ? 'Simpan Profil' : 'Daftarkan Jamaah'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Bulk Import Dialog Modal */}
      {isBulkOpen && !isJamaah && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-100">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-semibold text-slate-800 font-sans text-sm md:text-base flex items-center gap-2">
                <Upload className="w-4 h-4 text-emerald-600" />
                Pendaftaran Masal Jamaah (Bulk Add)
              </h3>
              <button onClick={() => { setIsBulkOpen(false); setBulkText(''); setBulkError(''); }} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBulkImport} className="p-6 space-y-4">
              {bulkError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-3 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{bulkError}</span>
                </div>
              )}

              {bulkSuccessCount !== null && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-4 text-xs flex items-center gap-2">
                  <Check className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>Berhasil mengimpor <strong>{bulkSuccessCount}</strong> jamaah baru secara massal!</span>
                </div>
              )}

              <div className="bg-emerald-50/50 rounded-xl p-3 border border-emerald-100 text-emerald-950 text-[11px] leading-relaxed space-y-1 font-sans">
                <p className="font-bold text-emerald-800">Petunjuk Pendaftaran Masal:</p>
                <p>Salin baris-baris data dari Microsoft Excel, Google Sheets, atau isi manual di bawah ini dengan format:</p>
                <p className="font-mono bg-white p-1.5 rounded border border-emerald-200/50 mt-1 select-all font-semibold">Nama Lengkap, Nomor HP, Alamat, Email</p>
                <p className="text-[10px] text-emerald-700/80 italic mt-1">* Pisahkan kolom dengan koma atau tab (satu baris untuk setiap jamaah). Nama dan Nomor HP wajib diisi.</p>
              </div>

              {/* Input Choice */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-semibold text-slate-700">Tempel Data Spreadsheet / Teks Baris</label>
                  <button
                    type="button"
                    onClick={() => bulkFileRef.current?.click()}
                    className="text-[11px] text-emerald-600 font-bold hover:underline flex items-center gap-1"
                  >
                    <Upload className="w-3 h-3" /> Unggah Berkas .CSV / .TXT
                  </button>
                  <input
                    ref={bulkFileRef}
                    type="file"
                    accept=".csv,.txt"
                    onChange={handleBulkFileChange}
                    className="hidden"
                  />
                </div>
                <textarea
                  placeholder="Ketik atau tempel di sini, contoh:&#10;Ahmad Fauzi,081234567890,Jl. Merdeka No 12,fauzi@mail.com&#10;Siti Aminah,085678901234,Perum Elok B3,aminah@mail.com"
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  rows={6}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/20 leading-relaxed"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-2.5 pt-4 justify-end border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => { setIsBulkOpen(false); setBulkText(''); setBulkError(''); }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-semibold transition-all"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={bulkSuccessCount !== null}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all flex items-center gap-1"
                >
                  <Check className="w-4 h-4" /> Import Sekarang
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
