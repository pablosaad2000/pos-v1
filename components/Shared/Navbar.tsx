
import React from 'react';
import { UserRole, Language } from '../../types';
import { translations } from '../../translations';

interface NavbarProps {
  role: UserRole;
  table: string | null;
  lang: Language;
  restaurantName: string;
  logo: string;
  isDarkMode: boolean;
  onLangToggle: () => void;
  onThemeToggle: () => void;
  onLogout?: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ role, table, lang, restaurantName, logo, isDarkMode, onLangToggle, onThemeToggle, onLogout }) => {
  const t = translations[lang];

  return (
    <nav className="theme-surface bg-opacity-80 backdrop-blur-xl px-4 sm:px-8 py-3 sm:py-6 grid grid-cols-3 items-center sticky top-0 z-50 border-b theme-border shadow-soft">
      {/* Left Section: Logo & Table */}
      <div className="flex items-center gap-2 sm:gap-4">
        <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl overflow-hidden shadow-sm flex items-center justify-center theme-bg border theme-border">
          <img src={logo} className="w-full h-full object-contain p-1.5" alt="Logo" />
        </div>
        {table && role === UserRole.CUSTOMER && (
          <span className="font-black text-xs sm:text-lg tracking-tight theme-text leading-none">
            {t.table} {table}
          </span>
        )}
        {role !== UserRole.CUSTOMER && (
          <span className="text-[8px] sm:text-[10px] font-black text-primary uppercase tracking-[0.2em]">{role} Mode</span>
        )}
      </div>

      {/* Middle Section: Restaurant Name */}
      <div className="flex justify-center">
        <h1 className="font-black text-sm sm:text-2xl tracking-tighter theme-text leading-none uppercase text-center">
          {restaurantName}
        </h1>
      </div>
      
      {/* Right Section: Controls */}
      <div className="flex items-center justify-end gap-2 sm:gap-4">
        <button 
          onClick={onThemeToggle}
          className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl theme-bg border theme-border flex items-center justify-center theme-text hover:bg-primary hover:text-white transition-all"
        >
          <i className={`fas ${isDarkMode ? 'fa-sun' : 'fa-moon'} text-xs sm:text-xl`}></i>
        </button>
        <button 
          onClick={onLangToggle}
          className="px-3 sm:px-6 py-2 sm:py-3 rounded-xl sm:rounded-2xl theme-bg border theme-border font-black text-[10px] sm:text-xs theme-text hover:bg-primary hover:text-white transition-all uppercase"
        >
          {lang === 'en' ? 'AR' : 'EN'}
        </button>
        {onLogout && (
          <button onClick={onLogout} className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all">
            <i className="fas fa-sign-out-alt text-xs sm:text-xl"></i>
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
