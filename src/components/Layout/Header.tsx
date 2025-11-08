import { LogOut, Globe, Bus, MapPin } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { getTranslation, Language } from '../../utils/translations';

interface HeaderProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
}

export default function Header({ language, onLanguageChange }: HeaderProps) {
  const { profile, signOut } = useAuth();

  const t = (key: string) => getTranslation(language, key as any);

  const languages: { code: Language; name: string; flag: string }[] = [
    { code: 'en', name: 'English', flag: '🇬🇧' },
    { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
    { code: 'te', name: 'తెలుగు', flag: '🇮🇳' },
    { code: 'ta', name: 'தமிழ்', flag: '🇮🇳' },
  ];

  if (!profile) return null;

  return (
    <header className="bg-[#272A33] border-b-2 border-[#6C63FF]/20 px-3 sm:px-4 lg:px-6 py-3 sm:py-4 shadow-lg">
      <div className="flex items-center justify-between max-w-7xl mx-auto gap-3 sm:gap-4">
        {/* Logo and Brand */}
        <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1 sm:flex-initial">
          {/* NextStop Logo */}
          <div className="flex items-center gap-1 sm:gap-2 bg-gradient-to-br from-[#6C63FF] to-[#8B85FF] p-2 sm:p-3 rounded-lg sm:rounded-xl shadow-xl flex-shrink-0">
            <Bus className="w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8 text-white" />
            <MapPin className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white -ml-2 sm:-ml-3" />
          </div>
          
          {/* Brand Name */}
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-white truncate">
              NextStop
            </h1>
            <p className="text-xs sm:text-sm text-gray-400 truncate hidden sm:block">
              {t('welcome')}, <span className="text-[#6C63FF] font-semibold">{profile.full_name}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <div className="relative group">
            <select
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as Language)}
              className="appearance-none pl-8 sm:pl-11 pr-7 sm:pr-10 py-2 sm:py-3 bg-[#3C404B] border-2 border-[#6C63FF]/30 text-white rounded-lg sm:rounded-xl focus:ring-2 focus:ring-[#6C63FF] focus:border-[#6C63FF] transition-all cursor-pointer hover:bg-[#3C404B]/70 font-medium shadow-lg text-sm sm:text-base"
            >
              {languages.map((lang) => (
                <option key={lang.code} value={lang.code} className="bg-[#272A33] text-white">
                  <span className="hidden sm:inline">{lang.flag} </span>{lang.name}
                </option>
              ))}
            </select>
            <Globe className="w-4 h-4 sm:w-5 sm:h-5 text-[#6C63FF] absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <div className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg className="w-3 h-3 sm:w-4 sm:h-4 text-[#6C63FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          <button
            onClick={signOut}
            className="flex items-center gap-1 sm:gap-2 px-3 sm:px-5 py-2 sm:py-3 bg-gradient-to-r from-[#EF4444] to-[#DC2626] hover:from-[#DC2626] hover:to-[#B91C1C] text-white rounded-lg sm:rounded-xl transition-all transform hover:scale-105 active:scale-95 shadow-lg font-semibold text-sm sm:text-base"
          >
            <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="hidden sm:inline">{t('logout')}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
