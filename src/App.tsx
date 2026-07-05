/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { LandingPage } from './components/LandingPage';
import { AuthPages } from './components/AuthPages';
import { Dashboard } from './components/Dashboard';
import { translations } from './data/translations';
import { Language, UserProfile } from './types';

export default function App() {
  const [screen, setScreen] = useState<'landing' | 'auth' | 'dashboard'>('landing');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [lang, setLang] = useState<Language>('en');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Translation helper function
  const t = (key: string): string => {
    return translations[lang]?.[key] || translations['en']?.[key] || key;
  };

  // Force light theme always for a clean, unified aesthetic
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('dark');
    if (theme !== 'light') {
      setTheme('light');
    }
  }, [theme]);

  const handleAuthSuccess = (profile: UserProfile) => {
    setUserProfile(profile);
    setLang(profile.language);
    setTheme(profile.theme);
    setScreen('dashboard');
  };

  const handleUpdateProfile = (updated: UserProfile) => {
    setUserProfile(updated);
    if (updated.language !== lang) setLang(updated.language);
    if (updated.theme !== theme) setTheme(updated.theme);
  };

  const handleLogout = () => {
    setUserProfile(null);
    setScreen('landing');
  };

  return (
    <div className="min-h-screen app-back-cover text-gray-900 dark:text-gray-100 selection:bg-emerald-800 selection:text-white relative overflow-hidden">
      <div className="relative z-10">
        {screen === 'landing' && (
          <LandingPage 
            onGetStarted={() => setScreen('auth')}
            onLoginClick={() => setScreen('auth')}
            onSignUpClick={() => setScreen('auth')}
            lang={lang}
            onLanguageChange={setLang}
            theme={theme}
            onThemeChange={setTheme}
            t={t}
          />
        )}

        {screen === 'auth' && (
          <AuthPages 
            initialView="login"
            onAuthSuccess={handleAuthSuccess}
            onNavigateLanding={() => setScreen('landing')}
          />
        )}

        {screen === 'dashboard' && userProfile && (
          <Dashboard 
            userProfile={userProfile}
            onUpdateProfile={handleUpdateProfile}
            onLogout={handleLogout}
            lang={lang}
            onLanguageChange={setLang}
            theme={theme}
            onThemeChange={setTheme}
            t={t}
          />
        )}
      </div>
    </div>
  );
}
