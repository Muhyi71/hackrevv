import { useState } from 'react';
import { LogIn, Mail, Lock, Bus, MapPin } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { getTranslation, Language } from '../../utils/translations';

interface LoginFormProps {
  onToggle: () => void;
  language: Language;
}

export default function LoginForm({ onToggle, language }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();

  const t = (key: string) => getTranslation(language, key as any);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error } = await signIn(email, password);

    if (error) {
      setError(error.message);
    }

    setLoading(false);
  };

  return (
    <div className="w-full max-w-md mx-auto bg-[#272A33] rounded-2xl sm:rounded-3xl shadow-2xl p-6 sm:p-8 lg:p-10 animate-scale-in border-2 border-[#6C63FF]/20">
      <div className="text-center mb-6 sm:mb-8">
        {/* NextStop Logo */}
        <div className="flex items-center justify-center gap-2 sm:gap-3 mb-4 sm:mb-6">
          <div className="flex items-center gap-1 sm:gap-2 bg-gradient-to-br from-[#6C63FF] to-[#8B85FF] p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-2xl">
            <Bus className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
            <MapPin className="w-6 h-6 sm:w-8 sm:h-8 text-white -ml-3 sm:-ml-4" />
          </div>
        </div>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-2">
          NextStop
        </h2>
        <h3 className="text-xl sm:text-2xl font-semibold text-[#6C63FF] mb-2 sm:mb-3">
          {t('login')}
        </h3>
        <p className="text-gray-400 text-sm sm:text-base px-4">Welcome back! Sign in to continue your journey</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        {error && (
          <div className="bg-red-500/20 border-l-4 border-red-500 text-red-300 px-4 sm:px-5 py-3 sm:py-4 rounded-lg sm:rounded-xl animate-bounce-in">
            <p className="font-bold text-sm sm:text-base">Error</p>
            <p className="text-xs sm:text-sm">{error}</p>
          </div>
        )}

        <div>
          <label className="block text-sm sm:text-base font-bold text-white mb-2 sm:mb-3 lg:text-lg">
            {t('email')}
          </label>
          <div className="relative">
            <Mail className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-5 h-5 sm:w-6 sm:h-6 text-[#6C63FF]" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-11 sm:pl-14 pr-4 sm:pr-5 py-3 sm:py-4 bg-[#3C404B] border-2 border-[#6C63FF]/30 text-white rounded-lg sm:rounded-xl focus:ring-2 focus:ring-[#6C63FF] focus:border-[#6C63FF] transition text-base sm:text-lg placeholder-gray-500"
              placeholder="your@email.com"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm sm:text-base font-bold text-white mb-2 sm:mb-3 lg:text-lg">
            {t('password')}
          </label>
          <div className="relative">
            <Lock className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-5 h-5 sm:w-6 sm:h-6 text-[#6C63FF]" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-11 sm:pl-14 pr-4 sm:pr-5 py-3 sm:py-4 bg-[#3C404B] border-2 border-[#6C63FF]/30 text-white rounded-lg sm:rounded-xl focus:ring-2 focus:ring-[#6C63FF] focus:border-[#6C63FF] transition text-base sm:text-lg placeholder-gray-500"
              placeholder="••••••••"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-[#6C63FF] to-[#8B85FF] hover:from-[#8B85FF] hover:to-[#6C63FF] text-white font-bold py-4 sm:py-5 px-4 rounded-lg sm:rounded-xl transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-2xl shadow-[#6C63FF]/30 flex items-center justify-center text-lg sm:text-xl"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-6 w-6 sm:h-7 sm:w-7 border-b-3 border-white mr-2 sm:mr-3"></div>
              Signing in...
            </>
          ) : (
            <>
              <LogIn className="w-5 h-5 sm:w-6 sm:h-6 mr-2 sm:mr-3" />
              {t('login')}
            </>
          )}
        </button>
      </form>

      <p className="mt-6 sm:mt-8 text-center text-gray-400 text-sm sm:text-base">
        Don't have an account?{' '}
        <button
          onClick={onToggle}
          className="text-[#6C63FF] hover:text-[#8B85FF] font-bold hover:underline transition"
        >
          {t('signup')} →
        </button>
      </p>
    </div>
  );
}
