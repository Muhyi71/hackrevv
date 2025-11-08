import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Language } from './utils/translations';
import LoginForm from './components/Auth/LoginForm';
import SignupForm from './components/Auth/SignupForm';
import Header from './components/Layout/Header';
import CommuterDashboard from './components/Commuter/CommuterDashboard';
import ConductorDashboard from './components/Conductor/ConductorDashboard';
import AuthorityDashboard from './components/Authority/AuthorityDashboard';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastContainer, useToast } from './components/Toast';

function AppContent() {
  const { user, profile, loading } = useAuth();
  const [showLogin, setShowLogin] = useState(true);
  const [language, setLanguage] = useState<Language>('en');
  const { toasts, removeToast } = useToast();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#1C1E26] flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 sm:h-20 sm:w-20 border-b-4 border-[#6C63FF] mx-auto shadow-2xl shadow-[#6C63FF]/30"></div>
          <p className="mt-4 sm:mt-6 text-[#6C63FF] font-bold text-lg sm:text-xl">Loading NextStop...</p>
        </div>
      </div>
    );
  }

  if (!user || !profile) {
    return (
      <div className="min-h-screen bg-[#1C1E26] flex items-center justify-center p-3 sm:p-4 relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 sm:top-20 left-5 sm:left-10 w-48 h-48 sm:w-72 sm:h-72 bg-[#6C63FF] rounded-full filter blur-3xl animate-pulse"></div>
          <div className="absolute bottom-10 sm:bottom-20 right-5 sm:right-10 w-64 h-64 sm:w-96 sm:h-96 bg-[#8B85FF] rounded-full filter blur-3xl animate-pulse delay-1000"></div>
        </div>
        
        <div className="absolute top-4 sm:top-8 right-4 sm:right-8 z-10">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
            className="px-3 sm:px-5 py-2 sm:py-3 bg-[#272A33] border-2 border-[#6C63FF]/30 text-white rounded-lg sm:rounded-xl focus:ring-2 focus:ring-[#6C63FF] transition font-semibold shadow-lg text-sm sm:text-base"
          >
            <option value="en" className="bg-[#272A33]">🇬🇧 English</option>
            <option value="hi" className="bg-[#272A33]">🇮🇳 हिन्दी</option>
            <option value="te" className="bg-[#272A33]">🇮🇳 తెలుగు</option>
            <option value="ta" className="bg-[#272A33]">🇮🇳 தமிழ்</option>
          </select>
        </div>

        <div className="w-full">
          {showLogin ? (
            <LoginForm onToggle={() => setShowLogin(false)} language={language} />
          ) : (
            <SignupForm onToggle={() => setShowLogin(true)} language={language} />
          )}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-[#1C1E26]">
        <Header language={language} onLanguageChange={setLanguage} />

        {profile.role === 'commuter' && <CommuterDashboard language={language} />}
        {profile.role === 'conductor' && <ConductorDashboard language={language} />}
        {profile.role === 'authority' && <AuthorityDashboard language={language} />}
      </div>
      
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
