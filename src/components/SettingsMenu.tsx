/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Pengaturan, Role } from '../types';
import { Settings, Save, Check, AlertCircle, Upload, Download, Database, RefreshCcw, ShieldAlert } from 'lucide-react';

interface SettingsMenuProps {
  settings: Pengaturan;
  role: Role;
  onUpdateSettings: (settings: Pengaturan) => void;
  onBackupData: () => void;
  onRestoreData: (jsonData: string) => boolean;
  onResetDatabase: () => void;
}

export default function SettingsMenu({
  settings,
  role,
  onUpdateSettings,
  onBackupData,
  onRestoreData,
  onResetDatabase,
}: SettingsMenuProps) {
  // Local editable form state
  const [namaAplikasi, setNamaAplikasi] = useState(settings.namaAplikasi);
  const [whatsapp, setWhatsapp] = useState(settings.whatsapp);
  const [email, setEmail] = useState(settings.email);
  const [alamat, setAlamat] = useState(settings.alamat);
  const [rekening, setRekening] = useState(settings.rekening);
  const [facebook, setFacebook] = useState(settings.facebook);
  const [instagram, setInstagram] = useState(settings.instagram);
  const [youtube, setYoutube] = useState(settings.youtube);

  // Logo/Banner/QRIS states
  const [logo, setLogo] = useState(settings.logo);
  const [banner, setBanner] = useState(settings.banner);
  const [qrisUrl, setQrisUrl] = useState(settings.qrisUrl);

  const [saveSuccess, setSaveSuccess] = useState(false);
  const [restoreSuccess, setRestoreSuccess] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const restoreInputRef = useRef<HTMLInputElement>(null);

  const isJamaah = role === 'Jamaah';
  const isAdmin = role === 'Administrator';

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'logo' | 'banner' | 'qris') => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (loadEvent) => {
        if (loadEvent.target?.result) {
          const res = loadEvent.target.result as string;
          if (type === 'logo') setLogo(res);
          else if (type === 'banner') setBanner(res);
          else if (type === 'qris') setQrisUrl(res);
        }
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      alert('Hanya Administrator yang memiliki akses untuk mengubah konfigurasi aplikasi.');
      return;
    }

    const updated: Pengaturan = {
      namaAplikasi,
      logo,
      banner,
      whatsapp,
      email,
      alamat,
      rekening,
      qrisUrl,
      facebook,
      instagram,
      youtube,
    };

    onUpdateSettings(updated);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleRestoreFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        if (uploadEvent.target?.result) {
          const rawText = uploadEvent.target.result as string;
          const success = onRestoreData(rawText);
          if (success) {
            setRestoreSuccess(true);
            setTimeout(() => setRestoreSuccess(false), 4000);
          } else {
            alert('File backup rusak atau tidak valid. Silakan gunakan file JSON backup asli Jamaah Tabarok.');
          }
        }
      };
      reader.readAsText(e.target.files[0]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Menu Sub Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 font-sans tracking-tight">Pengaturan Aplikasi & Backup</h2>
          <p className="text-slate-500 text-xs mt-0.5">Atur profil sekretariat, nomor WhatsApp admin melayang, rekening donasi, dan manajemen basis data.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Panel 1: Settings Form (Config) */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-50 pb-3">
            <Settings className="w-4 h-4 text-emerald-600" />
            Profil & Kontak Masjid Tabarok
          </h3>

          {!isAdmin && (
            <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-3 text-xs flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Menu ini berada dalam status <strong>Read-Only</strong> karena Anda tidak masuk sebagai Administrator.</span>
            </div>
          )}

          {saveSuccess && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-3 text-xs flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Konfigurasi aplikasi berhasil disimpan dan diperbarui di seluruh dashboard.</span>
            </div>
          )}

          <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">Nama Aplikasi</label>
                <input
                  type="text"
                  disabled={!isAdmin}
                  value={namaAplikasi}
                  onChange={(e) => setNamaAplikasi(e.target.value)}
                  className="w-full bg-slate-50 disabled:opacity-75 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">Nomor WhatsApp Melayang (Pre-filled HP)</label>
                <input
                  type="text"
                  disabled={!isAdmin}
                  placeholder="Contoh: 6281234567890"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="w-full bg-slate-50 disabled:opacity-75 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">Alamat Email Sekretariat</label>
                <input
                  type="email"
                  disabled={!isAdmin}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 disabled:opacity-75 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">Rekening Donasi Utama</label>
                <input
                  type="text"
                  disabled={!isAdmin}
                  value={rekening}
                  onChange={(e) => setRekening(e.target.value)}
                  className="w-full bg-slate-50 disabled:opacity-75 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block font-semibold text-slate-700">Alamat Sekretariat Lengkap</label>
              <textarea
                disabled={!isAdmin}
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                rows={2}
                className="w-full bg-slate-50 disabled:opacity-75 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none"
              />
            </div>

            {/* Social media inputs */}
            <div className="border-t border-slate-100 pt-4 space-y-3">
              <h4 className="font-bold text-slate-700 uppercase tracking-wide text-[10px]">Tautan Sosial Media</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="block font-medium text-slate-600">Facebook URL</label>
                  <input
                    type="text"
                    disabled={!isAdmin}
                    value={facebook}
                    onChange={(e) => setFacebook(e.target.value)}
                    className="w-full bg-slate-50 disabled:opacity-75 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-medium text-slate-600">Instagram URL</label>
                  <input
                    type="text"
                    disabled={!isAdmin}
                    value={instagram}
                    onChange={(e) => setInstagram(e.target.value)}
                    className="w-full bg-slate-50 disabled:opacity-75 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-medium text-slate-600">YouTube URL</label>
                  <input
                    type="text"
                    disabled={!isAdmin}
                    value={youtube}
                    onChange={(e) => setYoutube(e.target.value)}
                    className="w-full bg-slate-50 disabled:opacity-75 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Images configuration */}
            <div className="border-t border-slate-100 pt-4 space-y-4">
              <h4 className="font-bold text-slate-700 uppercase tracking-wide text-[10px]">Identitas Visual & QRIS</h4>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Logo */}
                <div className="space-y-2 text-center border border-slate-50 p-3 rounded-xl">
                  <span className="block font-semibold text-slate-700">Logo Aplikasi</span>
                  <div className="w-16 h-16 border rounded-xl overflow-hidden mx-auto flex items-center justify-center bg-slate-50">
                    <img src={logo} alt="App logo preview" className="w-full h-full object-contain" />
                  </div>
                  {isAdmin && (
                    <label className="block text-[10px] text-emerald-600 font-bold hover:underline cursor-pointer">
                      Ganti Logo
                      <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'logo')} className="hidden" />
                    </label>
                  )}
                </div>

                {/* QRIS Code */}
                <div className="space-y-2 text-center border border-slate-50 p-3 rounded-xl">
                  <span className="block font-semibold text-slate-700">QRIS Resmi</span>
                  <div className="w-16 h-16 border rounded-xl overflow-hidden mx-auto flex items-center justify-center bg-slate-50">
                    <img src={qrisUrl} alt="App QRIS preview" className="w-full h-full object-contain" />
                  </div>
                  {isAdmin && (
                    <label className="block text-[10px] text-emerald-600 font-bold hover:underline cursor-pointer">
                      Ganti QRIS
                      <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'qris')} className="hidden" />
                    </label>
                  )}
                </div>

                {/* Banner */}
                <div className="space-y-2 text-center border border-slate-50 p-3 rounded-xl">
                  <span className="block font-semibold text-slate-700">Banner Dashboard</span>
                  <div className="w-24 h-12 border rounded-xl overflow-hidden mx-auto flex items-center justify-center bg-slate-50">
                    <img src={banner} alt="App banner preview" className="w-full h-full object-cover" />
                  </div>
                  {isAdmin && (
                    <label className="block text-[10px] text-emerald-600 font-bold hover:underline cursor-pointer">
                      Ganti Banner
                      <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'banner')} className="hidden" />
                    </label>
                  )}
                </div>
              </div>
            </div>

            {isAdmin && (
              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-xs transition-all"
                >
                  <Save className="w-4 h-4" /> Simpan Konfigurasi
                </button>
              </div>
            )}

          </form>
        </div>

        {/* Panel 2: Database Utility (Backup & Restore) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs h-fit space-y-4">
          <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-50 pb-3">
            <Database className="w-4 h-4 text-emerald-600" />
            Utilitas Basis Data (Database)
          </h3>

          <p className="text-slate-500 text-xs leading-relaxed font-sans">
            Guna mencegah kehilangan data kontribusi jamaah dan saldo tabungan, disarankan mengunduh berkas salinan database secara berkala.
          </p>

          {restoreSuccess && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-3 text-xs flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Database berhasil direstore! Semua data lama telah disinkronkan dari berkas backup.</span>
            </div>
          )}

          <div className="space-y-3 pt-2">
            {/* Download Backup */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
              <h4 className="font-bold text-slate-800 text-xs">Unduh Salinan Cadangan (Backup)</h4>
              <p className="text-[10px] text-slate-400">Menyimpan data donasi, mutasi tabungan, galeri, serta profil jamaah ke dalam berkas JSON tunggal.</p>
              
              <button
                onClick={onBackupData}
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-xs"
              >
                <Download className="w-4 h-4" /> Unduh Backup JSON
              </button>
            </div>

            {/* Restore Database */}
            {isAdmin && (
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                <h4 className="font-bold text-slate-800 text-xs">Unggah / Pulihkan Database (Restore)</h4>
                <p className="text-[10px] text-slate-400">Unggah berkas JSON cadangan Anda untuk menimpa state basis data saat ini.</p>
                
                <button
                  onClick={() => restoreInputRef.current?.click()}
                  className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-xs"
                >
                  <RefreshCcw className="w-4 h-4" /> Pilih Berkas Cadangan
                </button>

                <input
                  ref={restoreInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleRestoreFileSelected}
                  className="hidden"
                />
              </div>
            )}

            {/* Reset Demo Data */}
            {isAdmin && (
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl space-y-2">
                <h4 className="font-bold text-rose-800 text-xs flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                  Mulai Ulang (Reset Data)
                </h4>
                <p className="text-[10px] text-rose-600 leading-normal">
                  Menghapus semua data transaksi demo (Jamaah, Donasi, Tabungan, Notifikasi, Galeri, Informasi) kembali ke kondisi bersih, kosong &amp; siap digunakan.
                </p>
                
                <button
                  onClick={() => setShowResetConfirm(true)}
                  className="w-full py-2 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-xs"
                >
                  <RefreshCcw className="w-4 h-4 animate-spin-slow" /> Kosongkan Semua Data Demo
                </button>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Panel 3: Integration Guides for Apps Script & Blogger (Blogspot) */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-5">
        <div className="border-b border-slate-50 pb-3">
          <h3 className="font-extrabold text-slate-800 text-sm tracking-wide uppercase flex items-center gap-2">
            <Database className="w-5 h-5 text-emerald-600" />
            Integrasi Eksternal (Google Apps Script &amp; Blogger Blogspot)
          </h3>
          <p className="text-slate-500 text-xs mt-0.5">Panduan praktis agar sistem kemitraan finansial ini dapat ditautkan atau disematkan di portal web masjid Anda.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs leading-relaxed">
          {/* Google Apps Script Guide */}
          <div className="p-5 bg-emerald-50/40 rounded-2xl border border-emerald-100/50 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">1</span>
                <h4 className="font-bold text-slate-800 text-sm">Integrasi di Google Apps Script</h4>
              </div>
              <p className="text-slate-600 text-[11px]">
                Gunakan Apps Script untuk memunculkan web app keuangan ini sebagai dialog modal langsung di dalam Google Sheets atau Google Docs pengurus masjid:
              </p>
              
              <div className="bg-slate-900 text-slate-200 p-3 rounded-xl font-mono text-[10px] overflow-x-auto select-all max-h-40">
{`function openAplikasiTabarok() {
  var appUrl = "${window.location.origin}";
  var html = HtmlService.createHtmlOutput(
    '<iframe src="' + appUrl + '" width="100%" height="100%" style="border:none; min-height:550px;"></iframe>'
  ).setWidth(1050).setHeight(650);
  SpreadsheetApp.getUi().showModalDialog(html, 'Sistem Keuangan Jamaah Tabarok');
}`}
              </div>
              
              <ul className="list-disc pl-4 text-[10px] text-slate-500 space-y-1">
                <li>Buka Google Sheets &gt; Ekstensi &gt; Apps Script.</li>
                <li>Tempelkan kode di atas, lalu simpan berkas script Anda.</li>
                <li>Jalankan fungsi <code className="bg-emerald-100 text-emerald-800 px-1 py-0.5 rounded">openAplikasiTabarok</code> untuk memunculkan dialog.</li>
              </ul>
            </div>
            
            <button
              onClick={() => {
                const appUrl = window.location.origin;
                const code = `function openAplikasiTabarok() {
  var appUrl = "${appUrl}";
  var html = HtmlService.createHtmlOutput(
    '<iframe src="' + appUrl + '" width="100%" height="100%" style="border:none; min-height:550px;"></iframe>'
  ).setWidth(1050).setHeight(650);
  SpreadsheetApp.getUi().showModalDialog(html, 'Sistem Keuangan Jamaah Tabarok');
}`;
                navigator.clipboard.writeText(code);
                alert('Kode Apps Script berhasil disalin ke clipboard!');
              }}
              className="mt-4 w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1"
            >
              <Check className="w-4 h-4" /> Salin Kode Apps Script
            </button>
          </div>

          {/* Blogger / Blogspot Embedding Guide */}
          <div className="p-5 bg-amber-50/40 rounded-2xl border border-amber-100/50 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs">2</span>
                <h4 className="font-bold text-slate-800 text-sm">Penyematan di Blogger / Blogspot</h4>
              </div>
              <p className="text-slate-600 text-[11px]">
                Sematkan seluruh portal keuangan ini di halaman statis website Blogger (Blogspot) agar bisa diakses oleh seluruh jamaah umum secara online:
              </p>
              
              <div className="bg-slate-900 text-slate-200 p-3 rounded-xl font-mono text-[10px] overflow-x-auto select-all max-h-40">
{`<div style="width:100%; max-width:100%; margin:0 auto; overflow:hidden; border-radius:16px; border:1px solid #e2e8f0; box-shadow:0 4px 12px rgba(0,0,0,0.05);">
  <iframe src="${window.location.origin}" width="100%" height="750px" style="border:none; min-height:600px;" allow="geolocation; microphone; camera"></iframe>
</div>`}
              </div>
              
              <ul className="list-disc pl-4 text-[10px] text-slate-500 space-y-1">
                <li>Masuk ke Dashboard Blogger &gt; Halaman &gt; Buat Halaman Baru.</li>
                <li>Ubah mode pengeditan dari Tampilan Menulis ke <strong>Tampilan HTML</strong>.</li>
                <li>Tempelkan kode iframe responsif di atas, lalu klik Publikasikan.</li>
              </ul>
            </div>

            <button
              onClick={() => {
                const code = `<div style="width:100%; max-width:100%; margin:0 auto; overflow:hidden; border-radius:16px; border:1px solid #e2e8f0; box-shadow:0 4px 12px rgba(0,0,0,0.05);">
  <iframe src="${window.location.origin}" width="100%" height="750px" style="border:none; min-height:600px;" allow="geolocation; microphone; camera"></iframe>
</div>`;
                navigator.clipboard.writeText(code);
                alert('Kode Iframe Blogger berhasil disalin ke clipboard!');
              }}
              className="mt-4 w-full py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1"
            >
              <Check className="w-4 h-4" /> Salin Kode Iframe Blogger
            </button>
          </div>
        </div>
      </div>

      {/* Database Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl border border-slate-100 animate-in fade-in zoom-in duration-200">
            <div className="text-center">
              <div className="w-12 h-12 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShieldAlert className="w-6 h-6 text-rose-600" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Mulai Ulang Database?</h3>
              <p className="text-slate-500 text-xs mt-2 leading-relaxed">
                Apakah Anda yakin ingin menghapus seluruh data transaksi demo (Jamaah, Donasi, Tabungan, Galeri, Informasi)?
              </p>
              <p className="text-[10px] text-rose-600 bg-rose-50 rounded-lg py-1.5 px-3 mt-3 leading-normal font-medium text-left">
                ⚠️ <strong>PERINGATAN:</strong> Tindakan ini tidak dapat dibatalkan, kecuali Anda memiliki file backup JSON yang valid.
              </p>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-semibold transition-all"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowResetConfirm(false);
                  onResetDatabase();
                }}
                className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all"
              >
                Hapus Semua
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
