/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Informasi, Role } from '../types';
import { Plus, Edit, Trash2, Calendar, Check, AlertCircle, Upload, X, Eye, BookOpen, Volume2, ArrowRight } from 'lucide-react';
import { svgAssets } from '../data/initialData';

interface InformasiMenuProps {
  informasiList: Informasi[];
  role: Role;
  onAddInformasi: (info: Informasi) => void;
  onEditInformasi: (info: Informasi) => void;
  onDeleteInformasi: (id: string) => void;
  addNotification: (tipe: 'donation' | 'savings' | 'info' | 'system', judul: string, pesan: string) => void;
}

export default function InformasiMenu({
  informasiList,
  role,
  onAddInformasi,
  onEditInformasi,
  onDeleteInformasi,
  addNotification,
}: InformasiMenuProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedNotice, setSelectedNotice] = useState<Informasi | null>(null);

  // Form states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [judul, setJudul] = useState('');
  const [isi, setIsi] = useState('');
  const [foto, setFoto] = useState('');
  const [tanggalPublish, setTanggalPublish] = useState(new Date().toISOString().split('T')[0]);
  const [status, setStatus] = useState<'Aktif' | 'Tidak Aktif'>('Aktif');
  const [errorMsg, setErrorMsg] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const isJamaah = role === 'Jamaah';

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

    if (!judul.trim()) {
      setErrorMsg('Judul informasi wajib diisi.');
      return;
    }
    if (!isi.trim()) {
      setErrorMsg('Isi informasi pengumuman wajib diisi.');
      return;
    }

    if (editingId) {
      const updated: Informasi = {
        id: editingId,
        judul: judul.trim(),
        isi: isi.trim(),
        foto: foto || svgAssets.galleryMosque,
        tanggalPublish,
        status,
      };
      onEditInformasi(updated);
      addNotification('info', 'Pengumuman Diperbarui', `Informasi '${judul.trim()}' berhasil diubah.`);
    } else {
      const newInfo: Informasi = {
        id: `INF-${Date.now()}`,
        judul: judul.trim(),
        isi: isi.trim(),
        foto: foto || svgAssets.galleryMosque,
        tanggalPublish,
        status,
      };
      onAddInformasi(newInfo);
      addNotification('info', 'Informasi Baru', `Pengumuman baru diterbitkan: '${judul.trim()}'.`);
    }

    closeForm();
  };

  const handleEditClick = (info: Informasi) => {
    setEditingId(info.id);
    setJudul(info.judul);
    setIsi(info.isi);
    setFoto(info.foto || '');
    setTanggalPublish(info.tanggalPublish);
    setStatus(info.status);
    setIsFormOpen(true);
  };

  const handleDeleteClick = (id: string, title: string) => {
    if (window.confirm(`Hapus pengumuman '${title}'?`)) {
      onDeleteInformasi(id);
      addNotification('system', 'Pengumuman Dihapus', `Pengumuman '${title}' telah dihapus dari board.`);
    }
  };

  const closeForm = () => {
    setEditingId(null);
    setJudul('');
    setIsi('');
    setFoto('');
    setTanggalPublish(new Date().toISOString().split('T')[0]);
    setStatus('Aktif');
    setErrorMsg('');
    setIsFormOpen(false);
  };

  // Filter based on role: Jamaah only sees 'Aktif' announcements. Admin/Operator sees everything!
  const visibleInformasi = informasiList.filter(info => {
    if (isJamaah) return info.status === 'Aktif';
    return true; // Admin/Operator sees both active & inactive
  });

  return (
    <div className="space-y-6">
      {/* Menu Sub Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 font-sans tracking-tight">Papan Informasi & Pengumuman</h2>
          <p className="text-slate-500 text-xs mt-0.5">Pantau jadwal pengajian rutin, agenda wisata religi, dan program kegiatan sosial jamaah.</p>
        </div>

        {!isJamaah && (
          <button
            onClick={() => { closeForm(); setIsFormOpen(true); }}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Buat Pengumuman
          </button>
        )}
      </div>

      {/* Announcements Editorial Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleInformasi.map((info) => (
          <div 
            key={info.id}
            className="bg-white rounded-2xl border border-slate-100 shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col h-full relative group"
          >
            {/* Image banner */}
            <div className="h-44 w-full bg-emerald-50 overflow-hidden relative border-b border-slate-50">
              <img 
                src={info.foto || svgAssets.galleryMosque} 
                alt={info.judul} 
                className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
              />
              <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-xs text-emerald-800 font-mono text-[10px] font-bold px-2 py-0.5 rounded shadow-xs flex items-center gap-1">
                <Calendar className="w-3 h-3 text-emerald-600" />
                {info.tanggalPublish}
              </div>

              {!isJamaah && (
                <div className={`absolute top-3 right-3 px-2 py-0.5 rounded text-[10px] font-bold shadow-xs ${
                  info.status === 'Aktif' ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                }`}>
                  {info.status === 'Aktif' ? 'AKTIF' : 'NON-AKTIF'}
                </div>
              )}
            </div>

            {/* Content body */}
            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <h3 className="font-bold text-slate-800 text-sm md:text-base font-sans line-clamp-2 leading-snug group-hover:text-emerald-600 transition-colors">
                  {info.judul}
                </h3>
                <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">
                  {info.isi}
                </p>
              </div>

              <div className="flex justify-between items-center pt-3 border-t border-slate-50">
                <button
                  onClick={() => setSelectedNotice(info)}
                  className="text-emerald-600 hover:text-emerald-700 font-bold text-xs flex items-center gap-1"
                >
                  Baca Selengkapnya
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                {/* Publisher Controls */}
                {!isJamaah && (
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleEditClick(info)}
                      className="p-1.5 text-slate-400 hover:text-amber-600 transition-all rounded-lg hover:bg-amber-50"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteClick(info.id, info.judul)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 transition-all rounded-lg hover:bg-rose-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {visibleInformasi.length === 0 && (
          <div className="col-span-full py-16 text-center text-slate-400 flex flex-col items-center justify-center gap-3">
            <Volume2 className="w-12 h-12 text-slate-300" />
            <div className="space-y-1 max-w-xs">
              <p className="font-bold text-slate-700">Belum ada pengumuman</p>
              <p className="text-xs text-slate-500">Kumpulan agenda, jadwal pengajian, dan pengumuman akan ditampilkan di sini.</p>
            </div>
          </div>
        )}
      </div>

      {/* Lightbox / Detail notice Modal */}
      {selectedNotice && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl relative flex flex-col max-h-[90vh]">
            <button
              onClick={() => setSelectedNotice(null)}
              className="absolute top-4 right-4 bg-slate-100/85 hover:bg-slate-200 rounded-full p-1.5 text-slate-600 z-10 shadow-xs"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Banner of modal */}
            <div className="h-56 w-full bg-emerald-50 shrink-0 relative">
              <img 
                src={selectedNotice.foto || svgAssets.galleryMosque} 
                alt={selectedNotice.judul} 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent"></div>
            </div>

            {/* Scrollable text details */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              <div className="flex items-center gap-2 text-xs font-mono font-medium text-slate-400">
                <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                <span>Tanggal Publish: {selectedNotice.tanggalPublish}</span>
              </div>

              <h4 className="text-xl font-bold text-slate-800 font-sans tracking-tight">
                {selectedNotice.judul}
              </h4>

              <p className="text-xs md:text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                {selectedNotice.isi}
              </p>
            </div>

            {/* Modal actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedNotice(null)}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all"
              >
                Tutup Pembaca
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CRUD announcement creator drawer modal */}
      {isFormOpen && !isJamaah && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-100">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-semibold text-slate-800 font-sans text-sm md:text-base">
                {editingId ? 'Edit Pengumuman Board' : 'Terbitkan Pengumuman Baru'}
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

              {/* Banner Selector preview */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Gambar Banner Informasi</label>
                <div className="flex gap-4 items-center">
                  <div className="w-24 h-16 rounded-xl border overflow-hidden shrink-0 bg-slate-50 flex items-center justify-center">
                    <img src={foto || svgAssets.galleryMosque} alt="Banner Preview" className="w-full h-full object-cover" />
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-all"
                  >
                    <Upload className="w-3.5 h-3.5" /> Ganti Gambar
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

              {/* Title */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Judul Pengumuman *</label>
                <input
                  type="text"
                  required
                  placeholder="Ketik judul pengumuman..."
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              {/* Rich contents */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Isi Pengumuman Lengkap *</label>
                <textarea
                  required
                  placeholder="Ketik isi pengumuman lengkap untuk jamaah..."
                  value={isi}
                  onChange={(e) => setIsi(e.target.value)}
                  rows={4}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Publish Date */}
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">Tanggal Publish *</label>
                  <input
                    type="date"
                    required
                    value={tanggalPublish}
                    onChange={(e) => setTanggalPublish(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none"
                  />
                </div>

                {/* Status toggle */}
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">Status Aktif *</label>
                  <div className="grid grid-cols-2 gap-3">
                    {([['Aktif', 'Aktif'], ['Tidak Aktif', 'Draft']] as const).map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setStatus(val)}
                        className={`py-2 px-1 rounded-xl text-center text-xs font-semibold border transition-all ${
                          status === val
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-500 font-bold'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Buttons */}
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
                  {editingId ? 'Simpan' : 'Terbitkan'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
