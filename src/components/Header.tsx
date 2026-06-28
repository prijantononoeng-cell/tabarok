/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Role, Notifikasi, ActiveTab, Jamaah, Donasi, Tabungan, Informasi } from '../types';
import { Search, Bell, Moon, Sun, ShieldCheck, User, Users, ClipboardList, Info, HelpCircle, CheckCheck } from 'lucide-react';

interface HeaderProps {
  role: Role;
  onRoleChange?: (role: Role) => void;
  notifications: Notifikasi[];
  onMarkAllNotificationsAsRead: () => void;
  onClearNotifications: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  // Databases for Global Search
  jamaahList: Jamaah[];
  donasiList: Donasi[];
  tabunganList: Tabungan[];
  informasiList: Informasi[];
  onNavigateToTab: (tab: ActiveTab, searchToSet?: string) => void;
  loggedInJamaah?: Jamaah | null;
}

export default function Header({
  role,
  onRoleChange,
  notifications,
  onMarkAllNotificationsAsRead,
  onClearNotifications,
  darkMode,
  onToggleDarkMode,
  jamaahList,
  donasiList,
  tabunganList,
  informasiList,
  onNavigateToTab,
  loggedInJamaah,
}: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => !n.dibaca).length;

  // Handle outside clicks to close popups
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchResults(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Global search results calculation
  const getSearchResults = () => {
    if (!searchQuery.trim()) return null;
    const q = searchQuery.toLowerCase();

    const matchesJamaah = jamaahList.filter(j => j.nama.toLowerCase().includes(q) || j.hp.includes(q));
    const matchesDonasi = donasiList.filter(d => d.namaJamaah.toLowerCase().includes(q) || d.trxNo.toLowerCase().includes(q) || d.kategoriDonasi.toLowerCase().includes(q));
    const matchesTabungan = tabunganList.filter(t => t.namaJamaah.toLowerCase().includes(q) || t.trxNo.toLowerCase().includes(q) || t.tujuanWisata.toLowerCase().includes(q));
    const matchesInformasi = informasiList.filter(i => i.judul.toLowerCase().includes(q) || i.isi.toLowerCase().includes(q));

    const totalCount = matchesJamaah.length + matchesDonasi.length + matchesTabungan.length + matchesInformasi.length;

    return {
      jamaah: matchesJamaah.slice(0, 3),
      donasi: matchesDonasi.slice(0, 3),
      tabungan: matchesTabungan.slice(0, 3),
      informasi: matchesInformasi.slice(0, 3),
      totalCount
    };
  };

  const searchResults = getSearchResults();

  const handleSearchResultClick = (tab: ActiveTab, queryStr: string) => {
    onNavigateToTab(tab, queryStr);
    setSearchQuery('');
    setShowSearchResults(false);
  };

  return (
    <header className="bg-white border-b border-slate-100 px-6 py-3.5 flex flex-col md:flex-row justify-between items-center gap-4 shrink-0 relative z-40">
      
      {/* 1. GLOBAL QUICK SEARCH ENGINE */}
      <div ref={searchRef} className="relative w-full md:max-w-md">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Pencarian Cepat: cari nama jamaah, program donasi, info, tabungan..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSearchResults(true);
            }}
            onFocus={() => setShowSearchResults(true)}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all font-sans"
          />
        </div>

        {/* Global Search Results Popup Modal */}
        {showSearchResults && searchResults && (
          <div className="absolute top-12 left-0 right-0 bg-white border border-slate-100 rounded-2xl shadow-xl z-50 p-4 max-h-[380px] overflow-y-auto space-y-3.5 text-xs">
            <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-wider border-b border-slate-50 pb-2">
              <span>Hasil Pencarian Global</span>
              <span>{searchResults.totalCount} Ditemukan</span>
            </div>

            {searchResults.totalCount === 0 ? (
              <div className="text-center py-6 text-slate-400">
                Tidak ada data Tabarok yang cocok dengan kata kunci tersebut.
              </div>
            ) : (
              <>
                {/* Jamaah Matches */}
                {searchResults.jamaah.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-teal-700 bg-teal-50 px-2 py-0.5 rounded font-bold uppercase flex items-center gap-1 w-fit">
                      <Users className="w-3 h-3" /> Jamaah
                    </span>
                    {searchResults.jamaah.map(j => (
                      <div
                        key={j.id}
                        onClick={() => handleSearchResultClick('jamaah', j.nama)}
                        className="p-2 hover:bg-slate-50 rounded-xl cursor-pointer transition-colors flex justify-between items-center"
                      >
                        <span className="font-bold text-slate-800">{j.nama}</span>
                        <span className="font-mono text-[10px] text-slate-400">{j.hp}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Donasi Matches */}
                {searchResults.donasi.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold uppercase flex items-center gap-1 w-fit">
                      <ClipboardList className="w-3 h-3" /> Donasi
                    </span>
                    {searchResults.donasi.map(d => (
                      <div
                        key={d.id}
                        onClick={() => handleSearchResultClick('donasi', d.namaJamaah)}
                        className="p-2 hover:bg-slate-50 rounded-xl cursor-pointer transition-colors flex justify-between items-center"
                      >
                        <div>
                          <p className="font-bold text-slate-800">{d.namaJamaah}</p>
                          <p className="text-[10px] text-emerald-600 font-medium">{d.kategoriDonasi}</p>
                        </div>
                        <span className="font-mono text-[10px] text-slate-400">{d.trxNo}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tabungan Matches */}
                {searchResults.tabungan.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded font-bold uppercase flex items-center gap-1 w-fit">
                      <ClipboardList className="w-3 h-3" /> Tabungan
                    </span>
                    {searchResults.tabungan.map(t => (
                      <div
                        key={t.id}
                        onClick={() => handleSearchResultClick('tabungan', t.namaJamaah)}
                        className="p-2 hover:bg-slate-50 rounded-xl cursor-pointer transition-colors flex justify-between items-center"
                      >
                        <div>
                          <p className="font-bold text-slate-800">{t.namaJamaah}</p>
                          <p className="text-[10px] text-amber-600 font-medium">{t.tujuanWisata}</p>
                        </div>
                        <span className="font-mono text-[10px] text-slate-400">{t.trxNo}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Informasi Matches */}
                {searchResults.informasi.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-sky-700 bg-sky-50 px-2 py-0.5 rounded font-bold uppercase flex items-center gap-1 w-fit">
                      <Info className="w-3 h-3" /> Pengumuman
                    </span>
                    {searchResults.informasi.map(i => (
                      <div
                        key={i.id}
                        onClick={() => handleSearchResultClick('informasi', i.judul)}
                        className="p-2 hover:bg-slate-50 rounded-xl cursor-pointer transition-colors flex flex-col gap-0.5"
                      >
                        <span className="font-bold text-slate-800 truncate">{i.judul}</span>
                        <span className="text-[10px] text-slate-400 truncate">{i.isi}</span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* 2. ROLE CONTROLS (WITHOUT THE SHORTCUT JALAN PINTAS) */}
      <div className="flex items-center gap-4 w-full md:w-auto justify-end">
        
        {/* Dark/Light mode, Notifications Bell */}
        <div className="flex items-center gap-2">
          
          {/* Theme Toggle Button */}
          <button
            onClick={onToggleDarkMode}
            className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-slate-50 rounded-xl transition-all"
            title="Ubah Tema Warna"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Notifications Center */}
          <div ref={notifRef} className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-slate-50 rounded-xl transition-all relative"
              title="Notifikasi Masuk"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-rose-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center animate-bounce">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notifications Dropdown Panel */}
            {showNotifications && (
              <div className="absolute right-0 mt-2.5 w-80 bg-white border border-slate-100 rounded-2xl shadow-xl z-50 overflow-hidden text-xs">
                <div className="bg-slate-50 px-4 py-3 border-b border-slate-100 flex justify-between items-center">
                  <h4 className="font-bold text-slate-800">Pemberitahuan Sistem</h4>
                  <div className="flex gap-2">
                    <button
                      onClick={onMarkAllNotificationsAsRead}
                      className="text-[10px] text-emerald-600 font-bold hover:underline flex items-center gap-0.5"
                    >
                      <CheckCheck className="w-3.5 h-3.5" /> Baca Semua
                    </button>
                    <span className="text-slate-300">|</span>
                    <button
                      onClick={onClearNotifications}
                      className="text-[10px] text-slate-400 font-bold hover:underline"
                    >
                      Bersihkan
                    </button>
                  </div>
                </div>

                <div className="divide-y divide-slate-100 max-h-[280px] overflow-y-auto">
                  {notifications.map(n => (
                    <div 
                      key={n.id}
                      className={`p-3.5 space-y-1 transition-colors ${
                        !n.dibaca ? 'bg-emerald-50/20' : ''
                      }`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <span className="font-bold text-slate-800 block line-clamp-1">{n.judul}</span>
                        <span className="text-[9px] font-mono text-slate-400 shrink-0">{n.tanggal}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 leading-normal">{n.pesan}</p>
                    </div>
                  ))}

                  {notifications.length === 0 && (
                    <div className="text-center py-10 text-slate-400">
                      Tidak ada pemberitahuan baru terekam.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile Quick Pill */}
          <div className="flex items-center gap-2 border-l border-slate-100 pl-3">
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center justify-center font-bold text-xs overflow-hidden">
              {loggedInJamaah?.foto ? (
                <img src={loggedInJamaah.foto} alt={loggedInJamaah.nama} className="w-full h-full object-cover" />
              ) : (
                <User className="w-4 h-4 text-emerald-700" />
              )}
            </div>
            <div className="hidden xl:block text-left">
              <span className="text-xs font-bold text-slate-800 block leading-none truncate max-w-[120px]">
                {role === 'Jamaah' ? (loggedInJamaah ? loggedInJamaah.nama : 'Tamu Umum') : role === 'Administrator' ? 'Administrator' : 'Operator'}
              </span>
              <span className="text-[9px] text-slate-400 leading-none block mt-1 font-mono">
                {role === 'Jamaah' ? (loggedInJamaah ? `ID: ${loggedInJamaah.id}` : 'Akses Publik') : role}
              </span>
            </div>
          </div>

        </div>

      </div>

    </header>
  );
}
