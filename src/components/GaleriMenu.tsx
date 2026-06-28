/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Galeri, Role } from '../types';
import { Plus, Edit, Trash2, Calendar, Check, AlertCircle, Upload, X, Eye, Image, Download, ChevronLeft, ChevronRight, Youtube, Play, ExternalLink } from 'lucide-react';
import { svgAssets } from '../data/initialData';

interface GaleriMenuProps {
  galeriList: Galeri[];
  role: Role;
  onAddGaleri: (item: Galeri) => void;
  onEditGaleri: (item: Galeri) => void;
  onDeleteGaleri: (id: string) => void;
  addNotification: (tipe: 'donation' | 'savings' | 'info' | 'system', judul: string, pesan: string) => void;
}

export default function GaleriMenu({
  galeriList,
  role,
  onAddGaleri,
  onEditGaleri,
  onDeleteGaleri,
  addNotification,
}: GaleriMenuProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  // Lightbox index-based state
  const [activeLightboxIndex, setActiveLightboxIndex] = useState<number | null>(null);

  // Form states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [foto, setFoto] = useState('');
  const [tanggal, setTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [videoUrl, setVideoUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [showVideoInLightbox, setShowVideoInLightbox] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const isJamaah = role === 'Jamaah';
  const isAdmin = role === 'Administrator';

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

  const getYoutubeEmbedUrl = (url?: string) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    if (match && match[2].length === 11) {
      return `https://www.youtube.com/embed/${match[2]}`;
    }
    return null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!judul.trim()) {
      setErrorMsg('Judul dokumentasi wajib diisi.');
      return;
    }
    if (!foto) {
      setErrorMsg('Unggah foto dokumentasi terlebih dahulu.');
      return;
    }

    if (editingId) {
      const updated: Galeri = {
        id: editingId,
        judul: judul.trim(),
        deskripsi: deskripsi.trim(),
        foto,
        tanggal,
        videoUrl: videoUrl.trim() || undefined,
      };
      onEditGaleri(updated);
      addNotification('system', 'Galeri Diperbarui', `Dokumentasi '${judul.trim()}' berhasil diubah.`);
    } else {
      const newGal: Galeri = {
        id: `GAL-${Date.now()}`,
        judul: judul.trim(),
        deskripsi: deskripsi.trim(),
        foto,
        tanggal,
        videoUrl: videoUrl.trim() || undefined,
      };
      onAddGaleri(newGal);
      addNotification('system', 'Dokumentasi Galeri', `Foto kegiatan baru diunggah: '${judul.trim()}'.`);
    }

    closeForm();
  };

  const handleEditClick = (gal: Galeri) => {
    setEditingId(gal.id);
    setJudul(gal.judul);
    setDeskripsi(gal.deskripsi);
    setFoto(gal.foto);
    setTanggal(gal.tanggal);
    setVideoUrl(gal.videoUrl || '');
    setIsFormOpen(true);
  };

  const handleDeleteClick = (id: string, title: string) => {
    if (window.confirm(`Hapus dokumentasi '${title}' dari galeri?`)) {
      onDeleteGaleri(id);
      addNotification('system', 'Foto Galeri Dihapus', `Foto kegiatan '${title}' telah dihapus.`);
    }
  };

  const closeForm = () => {
    setEditingId(null);
    setJudul('');
    setDeskripsi('');
    setFoto('');
    setTanggal(new Date().toISOString().split('T')[0]);
    setVideoUrl('');
    setErrorMsg('');
    setIsFormOpen(false);
  };

  // Lightbox slider controls
  const handleNextPhoto = () => {
    if (activeLightboxIndex !== null) {
      const nextIdx = (activeLightboxIndex + 1) % galeriList.length;
      setActiveLightboxIndex(nextIdx);
      setShowVideoInLightbox(false);
    }
  };

  const handlePrevPhoto = () => {
    if (activeLightboxIndex !== null) {
      const prevIdx = (activeLightboxIndex - 1 + galeriList.length) % galeriList.length;
      setActiveLightboxIndex(prevIdx);
      setShowVideoInLightbox(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Menu Sub Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 font-sans tracking-tight">Dokumentasi Galeri Kegiatan</h2>
          <p className="text-slate-500 text-xs mt-0.5 font-sans">Koleksi foto pembangunan masjid, penyaluran sedekah, serta perjalanan safar umroh dan ziarah jamaah.</p>
        </div>

        {!isJamaah && (
          <button
            onClick={() => { closeForm(); setIsFormOpen(true); }}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Unggah Dokumentasi
          </button>
        )}
      </div>

      {/* Masonry/Adaptive Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {galeriList.map((gal, index) => (
          <div 
            key={gal.id}
            className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-xs hover:shadow-md hover:scale-[1.01] transition-all flex flex-col justify-between group h-full relative"
          >
            <div className="space-y-3">
              {/* Photo Card wrapping with action trigger */}
              <div 
                onClick={() => setActiveLightboxIndex(index)}
                className="h-48 w-full bg-slate-50 overflow-hidden relative cursor-zoom-in"
              >
                <img 
                  src={gal.foto} 
                  alt={gal.judul} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-slate-900/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="p-2.5 bg-white/90 backdrop-blur-xs rounded-full text-emerald-800 shadow-sm">
                    <Eye className="w-5 h-5" />
                  </span>
                </div>
              </div>

              {/* Text info */}
              <div className="px-4 pb-4 space-y-1.5 flex-1 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-1 text-[10px] text-slate-400 font-mono font-medium">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-emerald-500" />
                      <span>{gal.tanggal}</span>
                    </div>
                    {gal.videoUrl && (
                      <span className="text-red-600 bg-red-50 px-1.5 py-0.5 rounded flex items-center gap-0.5 font-bold uppercase tracking-wider text-[9px]">
                        <Youtube className="w-3 h-3 shrink-0 fill-red-600 text-white" /> Video
                      </span>
                    )}
                  </div>
                  <h4 className="font-bold text-slate-800 text-xs md:text-sm font-sans line-clamp-1">
                    {gal.judul}
                  </h4>
                  <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed h-8">
                    {gal.deskripsi || 'Dokumentasi kegiatan resmi masjid dan jamaah tabarok.'}
                  </p>
                </div>
                {gal.videoUrl && (
                  <div className="pt-2">
                    <a
                      href={gal.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="w-full py-1 bg-red-50 hover:bg-red-100 text-red-700 font-bold rounded-lg text-[10px] flex items-center justify-center gap-1 transition-all border border-red-200/50"
                    >
                      <Play className="w-3 h-3 fill-red-700 text-red-700" /> Tonton di YouTube <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Quick action bar */}
            {!isJamaah && (
              <div className="px-4 pb-4 pt-2 border-t border-slate-50 flex justify-end gap-1">
                <button
                  onClick={() => handleEditClick(gal)}
                  title="Ubah rincian"
                  className="p-1 text-slate-400 hover:text-amber-600 rounded-md hover:bg-amber-50"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                {isAdmin && (
                  <button
                    onClick={() => handleDeleteClick(gal.id, gal.judul)}
                    title="Hapus foto"
                    className="p-1 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        ))}

        {galeriList.length === 0 && (
          <div className="col-span-full py-20 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
            <Image className="w-12 h-12 text-slate-300" />
            <p className="font-bold text-slate-700">Galeri foto kosong</p>
            <p className="text-xs text-slate-500">Unggah foto kegiatan perdana untuk mengisi dokumentasi jamaah.</p>
          </div>
        )}
      </div>

      {/* Lightbox Preview Modal with Next/Prev Slider and Download option */}
      {activeLightboxIndex !== null && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-xs z-50 flex flex-col items-center justify-between p-4">
          
          {/* Header Controls */}
          <div className="w-full flex justify-between items-center text-white px-4 pt-2 shrink-0">
            <span className="text-xs font-mono">
              Foto {activeLightboxIndex + 1} dari {galeriList.length}
            </span>
            
            <div className="flex gap-2">
              {galeriList[activeLightboxIndex]?.videoUrl && (
                <button
                  onClick={() => setShowVideoInLightbox(!showVideoInLightbox)}
                  className={`px-3 py-1.5 rounded-full transition-colors flex items-center gap-1.5 text-xs font-semibold ${
                    showVideoInLightbox 
                      ? 'bg-red-600 text-white hover:bg-red-700' 
                      : 'bg-white/10 hover:bg-white/20 text-white border border-white/10'
                  }`}
                  title="Putar Video"
                >
                  <Youtube className="w-4 h-4 fill-current" />
                  <span>{showVideoInLightbox ? "Tampilkan Foto" : "Tonton Video"}</span>
                </button>
              )}
              <button
                onClick={() => {
                  const item = galeriList[activeLightboxIndex];
                  const link = document.createElement('a');
                  link.href = item.foto;
                  link.download = `${item.judul.toLowerCase().replace(/\s+/g, '_')}_tabarok.svg`;
                  link.click();
                }}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors flex items-center gap-1.5 text-xs font-semibold text-white"
                title="Unduh Foto"
              >
                <Download className="w-4 h-4" />
                <span>Unduh</span>
              </button>
              <button
                onClick={() => { setActiveLightboxIndex(null); setShowVideoInLightbox(false); }}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors text-white"
                title="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Main Photo Frame with Slider Buttons */}
          <div className="w-full max-w-5xl flex items-center justify-between gap-4 flex-1 my-4">
            {/* Prev Trigger */}
            <button
              onClick={handlePrevPhoto}
              className="p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-all shrink-0"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            {/* Photo wrapping */}
            <div className="max-h-[65vh] max-w-[70vw] w-full h-full flex items-center justify-center bg-transparent border border-white/5 rounded-xl overflow-hidden">
              {showVideoInLightbox && getYoutubeEmbedUrl(galeriList[activeLightboxIndex]?.videoUrl) ? (
                <iframe
                  width="100%"
                  height="100%"
                  src={`${getYoutubeEmbedUrl(galeriList[activeLightboxIndex]?.videoUrl)}?autoplay=1`}
                  title={galeriList[activeLightboxIndex]?.judul}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full min-h-[400px] aspect-video max-w-4xl rounded-lg"
                ></iframe>
              ) : (
                <img 
                  src={galeriList[activeLightboxIndex]?.foto} 
                  alt={galeriList[activeLightboxIndex]?.judul} 
                  className="max-h-[65vh] max-w-full object-contain"
                />
              )}
            </div>

            {/* Next Trigger */}
            <button
              onClick={handleNextPhoto}
              className="p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-all shrink-0"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* Captions Frame */}
          <div className="w-full max-w-2xl text-center text-white space-y-1 pb-4 shrink-0">
            <h4 className="font-bold text-base font-sans tracking-tight">
              {galeriList[activeLightboxIndex]?.judul}
            </h4>
            <p className="text-xs text-slate-300">
              {galeriList[activeLightboxIndex]?.deskripsi}
            </p>
            <span className="text-[10px] text-emerald-400 font-mono block">
              Diterbitkan pada: {galeriList[activeLightboxIndex]?.tanggal}
            </span>
          </div>

        </div>
      )}

      {/* CRUD Documentation Creator Drawer Modal */}
      {isFormOpen && !isJamaah && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-100">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-semibold text-slate-800 font-sans text-sm md:text-base">
                {editingId ? 'Edit Dokumentasi Foto' : 'Unggah Dokumentasi Baru'}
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

              {/* Photo Upload container */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Foto Dokumentasi *</label>
                <div className="flex gap-4 items-center">
                  <div className="w-24 h-16 rounded-xl border overflow-hidden shrink-0 bg-slate-50 flex items-center justify-center">
                    {foto ? (
                      <img src={foto} alt="Uploader Preview" className="w-full h-full object-cover" />
                    ) : (
                      <Image className="w-6 h-6 text-slate-300" />
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-all"
                  >
                    <Upload className="w-3.5 h-3.5" /> Pilih Foto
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
                <label className="block text-xs font-semibold text-slate-700">Judul Kegiatan / Foto *</label>
                <input
                  type="text"
                  required
                  placeholder="Ketik judul kegiatan..."
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Deskripsi Ringkas Kegiatan</label>
                <textarea
                  placeholder="Ceritakan peristiwa atau rincian kegiatan..."
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  rows={3}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none"
                />
              </div>

              {/* Date */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Tanggal Kegiatan *</label>
                <input
                  type="date"
                  required
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none"
                />
              </div>

              {/* YouTube Link */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Link Video YouTube</label>
                <input
                  type="url"
                  placeholder="Contoh: https://www.youtube.com/watch?v=..."
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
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
                  {editingId ? 'Simpan' : 'Unggah'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
