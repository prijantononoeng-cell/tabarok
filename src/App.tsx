/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Role, ActiveTab, Jamaah, KategoriDonasi, Donasi, Tabungan, Informasi, Galeri, Pengaturan, Notifikasi 
} from './types';
import { 
  initialJamaah, initialKategori, initialDonasi, initialTabungan, initialInformasi, initialGaleri, initialPengaturan, initialNotifikasi, svgAssets 
} from './data/initialData';

// Component Imports
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import DonasiMenu from './components/DonasiMenu';
import TabunganMenu from './components/TabunganMenu';
import JamaahMenu from './components/JamaahMenu';
import InformasiMenu from './components/InformasiMenu';
import GaleriMenu from './components/GaleriMenu';
import ReportsMenu from './components/ReportsMenu';
import SettingsMenu from './components/SettingsMenu';
import WhatsAppButton from './components/WhatsAppButton';
import Login from './components/Login';

// Icons
import { 
  LayoutDashboard, HeartHandshake, PiggyBank, Users, Info, Image as ImageIcon, FileText, Settings, Menu, X, Landmark, Compass, LogOut
} from 'lucide-react';

export default function App() {
  // --- STATE DECLARATIONS ---
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => localStorage.getItem('tabarok_logged_in') === 'true');
  const [loggedInJamaah, setLoggedInJamaah] = useState<Jamaah | null>(() => {
    const cached = localStorage.getItem('tabarok_logged_jamaah');
    return cached ? JSON.parse(cached) : null;
  });
  const [role, setRole] = useState<Role>(() => (localStorage.getItem('tabarok_logged_role') as Role) || 'Administrator');
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);

  // Global search highlight state (when clicking global search results)
  const [globalSearchTerm, setGlobalSearchTerm] = useState<string>('');

  // Primary database state arrays
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [jamaahList, setJamaahList] = useState<Jamaah[]>([]);
  const [kategoriList, setKategoriList] = useState<KategoriDonasi[]>([]);
  const [donasiList, setDonasiList] = useState<Donasi[]>([]);
  const [tabunganList, setTabunganList] = useState<Tabungan[]>([]);
  const [informasiList, setInformasiList] = useState<Informasi[]>([]);
  const [galeriList, setGaleriList] = useState<Galeri[]>([]);
  const [settings, setSettings] = useState<Pengaturan>(initialPengaturan);
  const [notifications, setNotifications] = useState<Notifikasi[]>([]);

  // Load state from localStorage on startup
  useEffect(() => {
    try {
      const storedJamaah = localStorage.getItem('tabarok_jamaah');
      const storedKategori = localStorage.getItem('tabarok_kategori');
      const storedDonasi = localStorage.getItem('tabarok_donasi');
      const storedTabungan = localStorage.getItem('tabarok_tabungan');
      const storedInformasi = localStorage.getItem('tabarok_informasi');
      const storedGaleri = localStorage.getItem('tabarok_galeri');
      const storedSettings = localStorage.getItem('tabarok_settings');
      const storedNotif = localStorage.getItem('tabarok_notif');

      setJamaahList(storedJamaah ? JSON.parse(storedJamaah) : initialJamaah);
      
      let loadedKategori = storedKategori ? JSON.parse(storedKategori) : [...initialKategori];
      const requiredKats = ["Ziarah Wali", "Ziarah Ulama"];
      let katUpdated = false;
      requiredKats.forEach(name => {
        if (!loadedKategori.some((k: any) => k.nama.toLowerCase() === name.toLowerCase())) {
          loadedKategori.push({ id: `CAT-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`, nama: name });
          katUpdated = true;
        }
      });
      setKategoriList(loadedKategori);
      if (katUpdated) {
        localStorage.setItem('tabarok_kategori', JSON.stringify(loadedKategori));
      }

      setDonasiList(storedDonasi ? JSON.parse(storedDonasi) : initialDonasi);
      setTabunganList(storedTabungan ? JSON.parse(storedTabungan) : initialTabungan);
      setInformasiList(storedInformasi ? JSON.parse(storedInformasi) : initialInformasi);
      setGaleriList(storedGaleri ? JSON.parse(storedGaleri) : initialGaleri);
      setSettings(storedSettings ? JSON.parse(storedSettings) : initialPengaturan);
      setNotifications(storedNotif ? JSON.parse(storedNotif) : initialNotifikasi);
    } catch (e) {
      console.error("Gagal memuat basis data local storage: ", e);
      // Fallback
      setJamaahList(initialJamaah);
      setKategoriList(initialKategori);
      setDonasiList(initialDonasi);
      setTabunganList(initialTabungan);
      setInformasiList(initialInformasi);
      setGaleriList(initialGaleri);
      setSettings(initialPengaturan);
      setNotifications(initialNotifikasi);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Sync state mutations to localStorage dynamically
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('tabarok_jamaah', JSON.stringify(jamaahList));
    }
  }, [jamaahList, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('tabarok_kategori', JSON.stringify(kategoriList));
    }
  }, [kategoriList, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('tabarok_donasi', JSON.stringify(donasiList));
    }
  }, [donasiList, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('tabarok_tabungan', JSON.stringify(tabunganList));
    }
  }, [tabunganList, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('tabarok_informasi', JSON.stringify(informasiList));
    }
  }, [informasiList, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('tabarok_galeri', JSON.stringify(galeriList));
    }
  }, [galeriList, isLoaded]);

  useEffect(() => {
    localStorage.setItem('tabarok_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('tabarok_notif', JSON.stringify(notifications));
  }, [notifications]);

  // Auth & Database Reset handlers
  const handleLogin = (newRole: Role, jamaah: Jamaah | null, initialTab: ActiveTab = 'dashboard') => {
    setIsLoggedIn(true);
    setRole(newRole);
    setLoggedInJamaah(jamaah);
    localStorage.setItem('tabarok_logged_in', 'true');
    localStorage.setItem('tabarok_logged_role', newRole);
    if (jamaah) {
      localStorage.setItem('tabarok_logged_jamaah', JSON.stringify(jamaah));
    } else {
      localStorage.removeItem('tabarok_logged_jamaah');
    }
    
    // Set view after login
    setActiveTab(initialTab);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setRole('Jamaah');
    setLoggedInJamaah(null);
    localStorage.removeItem('tabarok_logged_in');
    localStorage.removeItem('tabarok_logged_role');
    localStorage.removeItem('tabarok_logged_jamaah');
  };

  const handleResetDatabase = () => {
    // Clear React states to empty lists
    setJamaahList([]);
    setDonasiList([]);
    setTabunganList([]);
    setInformasiList([]);
    setGaleriList([]);
    setNotifications([]);
    setKategoriList([]);

    // Persist empty arrays instead of removing, so that we don't trigger the initialData fallback on refresh
    localStorage.setItem('tabarok_jamaah', '[]');
    localStorage.setItem('tabarok_kategori', '[]');
    localStorage.setItem('tabarok_donasi', '[]');
    localStorage.setItem('tabarok_tabungan', '[]');
    localStorage.setItem('tabarok_informasi', '[]');
    localStorage.setItem('tabarok_galeri', '[]');
    localStorage.setItem('tabarok_notif', '[]');

    handleLogout();
    alert('Semua data demo berhasil dikosongkan. Sistem bersih dan siap digunakan!');
  };

  // Helper to append a system notification toast-style alert
  const addNotification = (
    tipe: 'donation' | 'savings' | 'info' | 'system',
    judul: string,
    pesan: string
  ) => {
    const newNotif: Notifikasi = {
      id: `NOT-${Date.now()}`,
      tipe,
      judul,
      pesan,
      tanggal: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      dibaca: false,
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  // --- COMPONENT HANDLERS FOR MUTATIONS ---

  // Donation mutations
  const handleAddDonasi = (d: Donasi) => setDonasiList(prev => [d, ...prev]);
  const handleEditDonasi = (d: Donasi) => setDonasiList(prev => prev.map(item => item.id === d.id ? d : item));
  const handleDeleteDonasi = (id: string) => setDonasiList(prev => prev.filter(item => item.id !== id));

  // Kategori mutations
  const handleAddKategori = (nama: string) => {
    const newKat: KategoriDonasi = { id: `CAT-${Date.now()}`, nama };
    setKategoriList(prev => [...prev, newKat]);
  };
  const handleEditKategori = (id: string, nama: string) => {
    setKategoriList(prev => prev.map(item => item.id === id ? { ...item, nama } : item));
    // Cascade update to donations
    const oldName = kategoriList.find(k => k.id === id)?.nama;
    if (oldName) {
      setDonasiList(prev => prev.map(d => d.kategoriDonasi === oldName ? { ...d, kategoriDonasi: nama } : d));
    }
  };
  const handleDeleteKategori = (id: string) => setKategoriList(prev => prev.filter(item => item.id !== id));

  // Tabungan mutations
  const handleAddTabungan = (t: Tabungan) => setTabunganList(prev => [t, ...prev]);
  const handleEditTabungan = (t: Tabungan) => setTabunganList(prev => prev.map(item => item.id === t.id ? t : item));
  const handleDeleteTabungan = (id: string) => setTabunganList(prev => prev.filter(item => item.id !== id));

  // Jamaah mutations
  const handleAddJamaah = (j: Jamaah) => setJamaahList(prev => [j, ...prev]);
  const handleAddBulkJamaah = (list: Jamaah[]) => setJamaahList(prev => [...prev, ...list]);
  const handleEditJamaah = (j: Jamaah) => setJamaahList(prev => prev.map(item => item.id === j.id ? j : item));
  const handleDeleteJamaah = (id: string) => setJamaahList(prev => prev.filter(item => item.id !== id));

  // Informasi mutations
  const handleAddInformasi = (info: Informasi) => setInformasiList(prev => [info, ...prev]);
  const handleEditInformasi = (info: Informasi) => setInformasiList(prev => prev.map(item => item.id === info.id ? info : item));
  const handleDeleteInformasi = (id: string) => setInformasiList(prev => prev.filter(item => item.id !== id));

  // Galeri mutations
  const handleAddGaleri = (item: Galeri) => setGaleriList(prev => [item, ...prev]);
  const handleEditGaleri = (item: Galeri) => setGaleriList(prev => prev.map(x => x.id === item.id ? item : x));
  const handleDeleteGaleri = (id: string) => setGaleriList(prev => prev.filter(x => x.id !== id));

  // Notification clear managers
  const handleMarkAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, dibaca: true })));
  };

  const handleClearNotifications = () => {
    setNotifications([]);
  };

  // Settings manager
  const handleUpdateSettings = (updated: Pengaturan) => setSettings(updated);

  // Backup data as JSON download
  const handleBackupData = () => {
    const backupState = {
      jamaahList,
      kategoriList,
      donasiList,
      tabunganList,
      informasiList,
      galeriList,
      settings
    };

    const text = JSON.stringify(backupState, null, 2);
    const blob = new Blob([text], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `jamaah_tabarok_database_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addNotification('system', 'Backup Berhasil', 'Salinan basis data JSON telah berhasil diekspor.');
  };

  // Restore data from uploaded JSON backup file
  const handleRestoreData = (jsonData: string): boolean => {
    try {
      const parsed = JSON.parse(jsonData);
      if (parsed.jamaahList && parsed.kategoriList && parsed.donasiList && parsed.tabunganList && parsed.settings) {
        setJamaahList(parsed.jamaahList);
        setKategoriList(parsed.kategoriList);
        setDonasiList(parsed.donasiList);
        setTabunganList(parsed.tabunganList);
        if (parsed.informasiList) setInformasiList(parsed.informasiList);
        if (parsed.galeriList) setGaleriList(parsed.galeriList);
        setSettings(parsed.settings);
        
        addNotification('system', 'Database Dipulihkan', 'Pemulihan data cadangan berhasil disinkronkan.');
        return true;
      }
      return false;
    } catch (e) {
      console.error("Gagal memulihkan database JSON backup: ", e);
      return false;
    }
  };

  // Navigate globally from search callback
  const handleNavigateToTab = (tab: ActiveTab, searchToSet?: string) => {
    setActiveTab(tab);
    if (searchToSet) {
      setGlobalSearchTerm(searchToSet);
    } else {
      setGlobalSearchTerm('');
    }
    setMobileSidebarOpen(false);
  };

  // Breadcrumbs title mapping
  const getBreadcrumbTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Dashboard Utama';
      case 'donasi': return 'Donasi Jamaah';
      case 'tabungan': return 'Tabungan Wisata Religi';
      case 'jamaah': return 'Data Jamaah';
      case 'informasi': return 'Informasi & Agenda';
      case 'galeri': return 'Galeri Dokumentasi';
      case 'report-donasi': return 'Laporan Donasi';
      case 'report-tabungan': return 'Laporan Tabungan';
      case 'pengaturan': return 'Konfigurasi Sistem';
      default: return 'Aplikasi';
    }
  };

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} jamaahList={jamaahList} />;
  }

  // Scoped lists based on role and logged in member to protect data privacy
  const displayedDonasi = role === 'Jamaah' && loggedInJamaah
    ? donasiList.filter(d => d.namaJamaah.toLowerCase() === loggedInJamaah.nama.toLowerCase() || d.hp === loggedInJamaah.hp)
    : donasiList;

  const displayedTabungan = role === 'Jamaah' && loggedInJamaah
    ? tabunganList.filter(t => t.namaJamaah.toLowerCase() === loggedInJamaah.nama.toLowerCase() || t.hp === loggedInJamaah.hp)
    : tabunganList;

  const displayedJamaah = role === 'Jamaah' && loggedInJamaah
    ? jamaahList.filter(j => j.id === loggedInJamaah.id)
    : jamaahList;

  return (
    <div className={`min-h-screen flex text-slate-800 bg-[#F8FAF9] ${darkMode ? 'dark-mode-overlay' : ''}`}>
      
      {/* 1. SIDEBAR NAVIGATION - DESKTOP */}
      <aside className="w-64 bg-slate-900 text-slate-300 hidden md:flex flex-col justify-between shrink-0 border-r border-slate-800 select-none">
        
        <div className="space-y-6">
          {/* Brand header */}
          <div className="p-6 flex items-center gap-3 border-b border-slate-800">
            <div className="w-10 h-10 rounded-xl overflow-hidden bg-white/10 p-1">
              <img src={settings.logo} alt="Jamaah Tabarok Logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <h1 className="font-extrabold text-sm text-white tracking-wider font-sans leading-none">
                {settings.namaAplikasi}
              </h1>
              <span className="text-[10px] text-emerald-400 font-bold tracking-widest block mt-1 uppercase font-mono">
                Tabungan Religi
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="px-3 space-y-1 text-xs">
            
            {/* Dashboard */}
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold ${
                activeTab === 'dashboard'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" />
              <span>Dashboard</span>
            </button>

            {/* Donasi Jamaah */}
            <button
              onClick={() => setActiveTab('donasi')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold ${
                activeTab === 'donasi'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <HeartHandshake className="w-4 h-4 shrink-0" />
              <span>Donasi Jamaah</span>
            </button>

            {/* Tabungan Wisata Religi */}
            <button
              onClick={() => setActiveTab('tabungan')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold ${
                activeTab === 'tabungan'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <PiggyBank className="w-4 h-4 shrink-0" />
              <span>Tabungan Wisata</span>
            </button>

            {/* Data Jamaah */}
            <button
              onClick={() => setActiveTab('jamaah')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold ${
                activeTab === 'jamaah'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Users className="w-4 h-4 shrink-0" />
              <span>Data Jamaah</span>
            </button>

            {/* Informasi Agenda */}
            <button
              onClick={() => setActiveTab('informasi')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold ${
                activeTab === 'informasi'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Info className="w-4 h-4 shrink-0" />
              <span>Papan Informasi</span>
            </button>

            {/* Galeri Kegiatan */}
            <button
              onClick={() => setActiveTab('galeri')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold ${
                activeTab === 'galeri'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <ImageIcon className="w-4 h-4 shrink-0" />
              <span>Galeri Kegiatan</span>
            </button>

            {/* Report Keuangan switcher drawer */}
            <button
              onClick={() => setActiveTab('report-donasi')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold ${
                activeTab === 'report-donasi' || activeTab === 'report-tabungan'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>Laporan Keuangan</span>
            </button>

            {/* Pengaturan (ONLY visible if NOT Jamaah!) */}
            {role !== 'Jamaah' && (
              <button
                onClick={() => setActiveTab('pengaturan')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold ${
                  activeTab === 'pengaturan'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Settings className="w-4 h-4 shrink-0" />
                <span>Pengaturan Sistem</span>
              </button>
            )}

          </nav>
        </div>

        {/* Logout Button */}
        <div className="px-3 pb-2">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold text-rose-400 hover:bg-rose-950/45 hover:text-rose-300"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Keluar Sistem (Logout)</span>
          </button>
        </div>

        {/* Brand footer details */}
        <div className="p-4 bg-slate-950/60 text-[10px] text-slate-500 font-mono text-center border-t border-slate-900">
          <p>© 2026 {settings.namaAplikasi}</p>
          <p className="mt-1 font-sans text-[9px] text-emerald-500 font-bold">Amanah & Syariah Digital</p>
        </div>
      </aside>

      {/* MOBILE DRAWER SIDEBAR BUTTON AND SHEET */}
      <div className="md:hidden">
        {/* Toggle Button in a small float bar */}
        <div className="bg-slate-900 text-white px-4 py-3 flex justify-between items-center w-full shadow-md shrink-0">
          <div className="flex items-center gap-2">
            <img src={settings.logo} alt="Logo" className="w-7 h-7 object-contain bg-white/10 rounded p-0.5" />
            <span className="font-extrabold text-xs tracking-wider">{settings.namaAplikasi}</span>
          </div>
          <button 
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="p-1.5 text-slate-300 hover:text-white"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>

        {/* Mobile menu panel overlay drawer */}
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 flex">
            {/* Overlay dark screen */}
            <div 
              onClick={() => setMobileSidebarOpen(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            ></div>
            
            {/* Sheet drawer */}
            <div className="relative flex flex-col w-64 bg-slate-900 text-slate-300 h-full p-4 space-y-6">
              <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                <span className="font-extrabold text-white text-xs">{settings.namaAplikasi}</span>
                <button onClick={() => setMobileSidebarOpen(false)} className="text-slate-400">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation */}
              <nav className="space-y-1 text-xs">
                {(['dashboard', 'donasi', 'tabungan', 'jamaah', 'informasi', 'galeri', 'report-donasi'] as const).map(tab => {
                  let icon = <LayoutDashboard className="w-4 h-4" />;
                  let label = 'Dashboard';
                  if (tab === 'donasi') { icon = <HeartHandshake className="w-4 h-4" />; label = 'Donasi Jamaah'; }
                  if (tab === 'tabungan') { icon = <PiggyBank className="w-4 h-4" />; label = 'Tabungan Wisata'; }
                  if (tab === 'jamaah') { icon = <Users className="w-4 h-4" />; label = 'Data Jamaah'; }
                  if (tab === 'informasi') { icon = <Info className="w-4 h-4" />; label = 'Informasi Agenda'; }
                  if (tab === 'galeri') { icon = <ImageIcon className="w-4 h-4" />; label = 'Galeri Kegiatan'; }
                  if (tab === 'report-donasi') { icon = <FileText className="w-4 h-4" />; label = 'Laporan Keuangan'; }

                  const isActive = activeTab === tab || (tab === 'report-donasi' && activeTab === 'report-tabungan');

                  return (
                    <button
                      key={tab}
                      onClick={() => handleNavigateToTab(tab)}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-semibold ${
                        isActive ? 'bg-emerald-600 text-white' : 'hover:bg-slate-800'
                      }`}
                    >
                      {icon}
                      <span>{label}</span>
                    </button>
                  );
                })}

                {/* Mobile Settings */}
                {role !== 'Jamaah' && (
                  <button
                    onClick={() => handleNavigateToTab('pengaturan')}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-semibold ${
                      activeTab === 'pengaturan' ? 'bg-emerald-600 text-white' : 'hover:bg-slate-800'
                    }`}
                  >
                    <Settings className="w-4 h-4" />
                    <span>Pengaturan Sistem</span>
                  </button>
                )}

                {/* Mobile Logout */}
                <button
                  onClick={() => {
                    setMobileSidebarOpen(false);
                    handleLogout();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-semibold text-rose-400 hover:bg-rose-950/40"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Keluar (Logout)</span>
                </button>
              </nav>
            </div>
          </div>
        )}
      </div>

      {/* 2. MAIN CORE LAYOUT AREA */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        
        {/* Header containing Global search, Role selector and unread Notification bells */}
        <Header 
          role={role}
          onRoleChange={(newRole) => {
            setRole(newRole);
            // Hide Settings or reports if restricted
            if (newRole === 'Jamaah' && activeTab === 'pengaturan') {
              setActiveTab('dashboard');
            }
          }}
          notifications={notifications}
          onMarkAllNotificationsAsRead={handleMarkAllNotificationsAsRead}
          onClearNotifications={handleClearNotifications}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode(!darkMode)}
          jamaahList={displayedJamaah}
          donasiList={displayedDonasi}
          tabunganList={displayedTabungan}
          informasiList={informasiList}
          onNavigateToTab={handleNavigateToTab}
          loggedInJamaah={loggedInJamaah}
        />

        {/* Content canvas with responsive breadcrumbs */}
        <main className="flex-1 p-6 space-y-6 max-w-7xl w-full mx-auto pb-24">
          
          {/* Breadcrumbs Navigation */}
          <div className="flex items-center gap-2 text-xs text-slate-400 select-none">
            <span className="font-semibold text-slate-500 hover:text-emerald-700 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
              {settings.namaAplikasi}
            </span>
            <span>/</span>
            <span className="text-slate-800 font-bold">
              {getBreadcrumbTitle()}
            </span>
          </div>

          {/* RENDER ACTIVE TAB BODY */}
          {activeTab === 'dashboard' && (
            <Dashboard 
              donasiList={displayedDonasi}
              tabunganList={displayedTabungan}
              jamaahList={displayedJamaah}
              kategoriList={kategoriList}
              onNavigate={(tab) => handleNavigateToTab(tab)}
            />
          )}

          {activeTab === 'donasi' && (
            <DonasiMenu 
              donasiList={displayedDonasi}
              kategoriList={kategoriList}
              jamaahList={displayedJamaah}
              role={role}
              onAddDonasi={handleAddDonasi}
              onEditDonasi={handleEditDonasi}
              onDeleteDonasi={handleDeleteDonasi}
              onAddKategori={handleAddKategori}
              onEditKategori={handleEditKategori}
              onDeleteKategori={handleDeleteKategori}
              addNotification={addNotification}
            />
          )}

          {activeTab === 'tabungan' && (
            <TabunganMenu 
              tabunganList={displayedTabungan}
              jamaahList={displayedJamaah}
              role={role}
              onAddTabungan={handleAddTabungan}
              onEditTabungan={handleEditTabungan}
              onDeleteTabungan={handleDeleteTabungan}
              addNotification={addNotification}
            />
          )}

          {activeTab === 'jamaah' && (
            <JamaahMenu 
              jamaahList={displayedJamaah}
              role={role}
              onAddJamaah={handleAddJamaah}
              onAddBulkJamaah={handleAddBulkJamaah}
              onEditJamaah={handleEditJamaah}
              onDeleteJamaah={handleDeleteJamaah}
              addNotification={addNotification}
            />
          )}

          {activeTab === 'informasi' && (
            <InformasiMenu 
              informasiList={informasiList}
              role={role}
              onAddInformasi={handleAddInformasi}
              onEditInformasi={handleEditInformasi}
              onDeleteInformasi={handleDeleteInformasi}
              addNotification={addNotification}
            />
          )}

          {activeTab === 'galeri' && (
            <GaleriMenu 
              galeriList={galeriList}
              role={role}
              onAddGaleri={handleAddGaleri}
              onEditGaleri={handleEditGaleri}
              onDeleteGaleri={handleDeleteGaleri}
              addNotification={addNotification}
            />
          )}

          {(activeTab === 'report-donasi' || activeTab === 'report-tabungan') && (
            <ReportsMenu 
              donasiList={displayedDonasi}
              tabunganList={displayedTabungan}
              kategoriList={kategoriList}
              jamaahList={displayedJamaah}
            />
          )}

          {activeTab === 'pengaturan' && role !== 'Jamaah' && (
            <SettingsMenu 
              settings={settings}
              role={role}
              onUpdateSettings={handleUpdateSettings}
              onBackupData={handleBackupData}
              onRestoreData={handleRestoreData}
              onResetDatabase={handleResetDatabase}
            />
          )}

        </main>

        {/* Floating WhatsApp contact button */}
        <WhatsAppButton phoneNumber={settings.whatsapp} />

      </div>

    </div>
  );
}
