import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Menu, X, Search, Bell, Moon, Sun, Eye, LogOut, LayoutDashboard, Camera, 
  Bot, ShoppingBag, Truck, BarChart3, Users, BookOpen, Award, User, Mic, ShieldAlert, Sparkles, Check, Leaf, Pencil, Upload
} from 'lucide-react';
import { Language, ActiveTab, UserProfile, NotificationItem } from '../types';
import { Card, Button, Badge, Modal } from './UI';

// Import Views
import { Overview } from './views/Overview';
import { WasteScanner } from './views/WasteScanner';
import { AIAssistant } from './views/AIAssistant';
import { Marketplace } from './views/Marketplace';
import { Pickup } from './views/Pickup';
import { Reports } from './views/Reports';
import { Community } from './views/Community';

interface DashboardProps {
  userProfile: UserProfile;
  onUpdateProfile?: (profile: UserProfile) => void;
  onLogout: () => void;
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  theme: 'light' | 'dark';
  onThemeChange: (theme: 'light' | 'dark') => void;
  t: (key: string) => string;
}

export const Dashboard: React.FC<DashboardProps> = ({
  userProfile,
  onUpdateProfile,
  onLogout,
  lang,
  onLanguageChange,
  theme,
  onThemeChange,
  t
}) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [accessibilityOpen, setAccessibilityOpen] = useState(false);
  const [searchVal, setSearchVal] = useState('');

  // Profile Edit states
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(userProfile.fullName);
  const [editPhone, setEditPhone] = useState(userProfile.phone);
  const [editAge, setEditAge] = useState(userProfile.age);
  const [editCity, setEditCity] = useState(userProfile.city);
  const [editCountry, setEditCountry] = useState(userProfile.country);
  const [editPhoto, setEditPhoto] = useState(userProfile.profilePhoto || '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const startEditProfile = () => {
    setEditName(userProfile.fullName);
    setEditPhone(userProfile.phone);
    setEditAge(userProfile.age);
    setEditCity(userProfile.city);
    setEditCountry(userProfile.country);
    setEditPhoto(userProfile.profilePhoto || '');
    setIsEditing(true);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setEditPhoto(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const saveProfile = () => {
    onUpdateProfile?.({
      ...userProfile,
      fullName: editName,
      phone: editPhone,
      age: editAge,
      city: editCity,
      country: editCountry,
      profilePhoto: editPhoto
    });
    setIsEditing(false);
  };

  // Voice Assistant simulator states
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [spokenText, setSpokenText] = useState('');
  const [voiceFeedback, setVoiceFeedback] = useState('');

  // Accessibility setups
  const [largeText, setLargeText] = useState(userProfile.accessibility.largeText);
  const [highContrast, setHighContrast] = useState(userProfile.accessibility.highContrast);
  const [colorBlind, setColorBlind] = useState(userProfile.accessibility.colorBlind);

  // Mock Notifications
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    { id: 'n1', title: 'Pickup Scheduled!', description: 'Your hazardous e-waste collection truck is confirmed for July 4, 2026.', time: '10 mins ago', type: 'pickup', read: false },
    { id: 'n2', title: 'New Challenge Active!', description: 'District 4 Zero-Waste denim sewing begins tonight. Join now.', time: '1 hour ago', type: 'challenge', read: false },
    { id: 'n3', title: 'Spin Claimed!', description: 'You won +50 green XP points on the daily wheel spin.', time: '5 hours ago', type: 'reward', read: true },
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  // Sync dark theme class with html head
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Global search router
  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchVal.trim()) return;

    const query = searchVal.toLowerCase();
    setSearchVal('');

    if (query.includes('scan') || query.includes('camera') || query.includes('bottle') || query.includes('iphone') || query.includes('identify')) {
      setActiveTab('scanner');
    } else if (query.includes('chat') || query.includes('ask') || query.includes('assistant') || query.includes('compost') || query.includes('denim')) {
      setActiveTab('assistant');
    } else if (query.includes('buy') || query.includes('sell') || query.includes('market') || query.includes('tote') || query.includes('bazaar')) {
      setActiveTab('marketplace');
    } else if (query.includes('pickup') || query.includes('truck') || query.includes('schedule') || query.includes('collect')) {
      setActiveTab('pickup');
    } else if (query.includes('report') || query.includes('chart') || query.includes('analytic') || query.includes('carbon') || query.includes('water')) {
      setActiveTab('reports');
    } else if (query.includes('community') || query.includes('challenge') || query.includes('forum') || query.includes('leaderboard')) {
      setActiveTab('community');
    } else {
      setActiveTab('dashboard');
    }
  };

  // Speech Recognition Simulation
  const handleStartListening = () => {
    setListening(true);
    setSpokenText('');
    setVoiceFeedback('Listening for circular voice commands...');

    const speechPhrases = [
      "Launch waste scanner",
      "Show circular marketplace",
      "Schedule a cardboard pickup",
      "Explain coffee composting"
    ];

    setTimeout(() => {
      const randomPhrase = speechPhrases[Math.floor(Math.random() * speechPhrases.length)];
      setSpokenText(`"${randomPhrase}"`);
      setListening(false);
      setVoiceFeedback('Analyzing speech semantics...');

      setTimeout(() => {
        setVoiceFeedback('Command resolved! Navigating now...');
        
        setTimeout(() => {
          setVoiceOpen(false);
          if (randomPhrase.includes('scanner')) setActiveTab('scanner');
          else if (randomPhrase.includes('marketplace')) setActiveTab('marketplace');
          else if (randomPhrase.includes('pickup')) setActiveTab('pickup');
          else if (randomPhrase.includes('compost')) setActiveTab('assistant');
        }, 1200);

      }, 1000);
    }, 2500);
  };

  const menuItems = [
    { id: 'dashboard', label: t('dashboard'), icon: <LayoutDashboard className="w-4.5 h-4.5" /> },
    { id: 'scanner', label: t('wasteScanner'), icon: <Camera className="w-4.5 h-4.5" /> },
    { id: 'assistant', label: t('aiAssistant'), icon: <Bot className="w-4.5 h-4.5" /> },
    { id: 'marketplace', label: t('marketplace'), icon: <ShoppingBag className="w-4.5 h-4.5" /> },
    { id: 'pickup', label: t('pickup'), icon: <Truck className="w-4.5 h-4.5" /> },
    { id: 'reports', label: t('reports'), icon: <BarChart3 className="w-4.5 h-4.5" /> },
    { id: 'community', label: t('community'), icon: <Users className="w-4.5 h-4.5" /> },
  ];

  return (
    <div className={`min-h-screen bg-transparent flex transition-all duration-300 relative
      ${largeText ? 'large-text text-lg' : ''}
      ${highContrast ? 'high-contrast border-slate-900 contrast-125 bg-white text-black' : ''}
      ${colorBlind ? 'color-blind-mode saturate-150' : ''}`}
    >
      {/* BACKGROUND AESTHETICS - Soft Government Pastel Background */}
      <div className="fixed inset-0 pointer-events-none z-0 app-back-cover transition-colors duration-150" />

      {/* 1. STICKY SIDEBAR NAVIGATION */}
      <aside 
        className={`sticky top-0 h-screen z-40 bg-white border-r border-slate-200/80 flex flex-col justify-between transition-all duration-150 text-left shrink-0
          ${sidebarOpen ? 'w-64' : 'w-20'}
          ${sidebarOpen ? 'translate-x-0' : 'md:translate-x-0 -translate-x-full'}`}
      >
        <div className="space-y-7 pt-6 flex-1 overflow-y-auto no-scrollbar">
          {/* Brand header */}
          <div className="flex items-center justify-between px-6">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
              <div className="w-8 h-8 rounded bg-[#3E7BB8] text-white flex items-center justify-center font-extrabold text-sm shadow-xs">
                E
              </div>
              {sidebarOpen && (
                <div className="text-left leading-none">
                  <span className="text-sm font-bold tracking-tight text-slate-850 block">
                    EcoWise AI
                  </span>
                  <span className="text-[9px] font-bold text-[#3E7BB8] uppercase tracking-widest block mt-0.5">
                    District Portal
                  </span>
                </div>
              )}
            </div>
            
            {/* Close drawer on mobile */}
            <button 
              onClick={() => setSidebarOpen(false)} 
              className="md:hidden p-1.5 rounded-xl hover:bg-slate-100 text-slate-500"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          </div>

          {/* Navigation Menu tabs */}
          <nav className="px-3.5 space-y-1 pointer-events-auto" style={{ pointerEvents: 'auto' }}>
            {menuItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <a
                  key={item.id}
                  href="#"
                  onClick={(e) => { e.preventDefault(); setActiveTab(item.id as ActiveTab); }}
                  className={`sidebar-nav-item w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm transition-all relative cursor-pointer pointer-events-auto select-none
                    ${active 
                      ? 'bg-[#EAF3FC] text-[#3E7BB8] border border-[#D4E5F7] font-extrabold shadow-xs' 
                      : 'text-slate-750 font-bold hover:text-[#3E7BB8] hover:bg-emerald-50/60 border border-transparent'}`}
                  style={{ cursor: 'pointer !important', pointerEvents: 'auto !important' }}
                >
                  <div className={`shrink-0 transition-transform duration-200 ${active ? 'text-[#3E7BB8] scale-105' : 'text-slate-600 group-hover:scale-105'}`}>
                    {item.icon}
                  </div>
                  {sidebarOpen && <span className="truncate">{item.label}</span>}
                  
                  {active && sidebarOpen && (
                    <span className="absolute right-3.5 w-1.5 h-1.5 rounded-full bg-[#3E7BB8] animate-pulse" />
                  )}
                </a>
              );
            })}
          </nav>
        </div>

        {/* Bottom utility & user info */}
        <div className="p-3.5 border-t border-slate-100 bg-slate-50/40 space-y-1.5 pointer-events-auto" style={{ pointerEvents: 'auto' }}>
          {/* Profile settings shortcut */}
          <a
            href="#"
            onClick={(e) => { e.preventDefault(); setActiveTab('profile'); }}
            className={`sidebar-nav-item w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm transition-all cursor-pointer pointer-events-auto border border-transparent select-none
              ${activeTab === 'profile' 
                ? 'bg-[#EAF3FC] text-[#3E7BB8] border-[#D4E5F7] font-extrabold shadow-xs' 
                : 'text-slate-750 font-bold hover:text-[#3E7BB8] hover:bg-emerald-50/60'}`}
            style={{ cursor: 'pointer !important', pointerEvents: 'auto !important' }}
          >
            <User className={`w-4.5 h-4.5 ${activeTab === 'profile' ? 'text-[#3E7BB8]' : 'text-slate-600'}`} />
            {sidebarOpen && <span>{t('profile')}</span>}
          </a>

          <a
            href="#"
            onClick={(e) => { e.preventDefault(); onLogout(); }}
            className="sidebar-nav-item w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-red-600 hover:bg-red-500/5 transition cursor-pointer pointer-events-auto select-none"
            style={{ cursor: 'pointer !important', pointerEvents: 'auto !important' }}
          >
            <LogOut className="w-4.5 h-4.5 text-red-500" />
            {sidebarOpen && <span>{t('logout')}</span>}
          </a>
        </div>
      </aside>

      {/* 2. MAIN LAYOUT SHELL */}
      <div className="flex-1 flex flex-col min-h-screen z-10 relative overflow-hidden">
        
        {/* STICKY HEADER - Solid White Design */}
        <header className="sticky top-0 z-30 bg-white px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            {/* Sidebar Toggle button */}
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 cursor-pointer transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Global Search form */}
            <form onSubmit={handleGlobalSearch} className="hidden md:flex items-center relative w-72 lg:w-96">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
              <input
                type="text"
                placeholder={t('searchPlaceholder')}
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-850"
              />
            </form>
          </div>

          {/* Quick utility controls */}
          <div className="flex items-center gap-2 sm:gap-3.5">
            
            {/* Accessibility Panel Toggle */}
            <div className="relative">
              <button 
                onClick={() => setAccessibilityOpen(!accessibilityOpen)}
                className="p-2 hover:bg-slate-100 rounded-xl text-slate-600 cursor-pointer"
                title={t('accessibilityOptions')}
              >
                <Eye className="w-4 h-4" />
              </button>

              <AnimatePresence>
                {accessibilityOpen && (
                  <div className="absolute right-0 mt-3 w-56 bg-white border border-slate-200 rounded-2xl p-4 shadow-xl text-left space-y-3 z-50">
                    <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Aesthetic Overlays</h5>
                    
                    <button 
                      onClick={() => setLargeText(!largeText)} 
                      className={`w-full flex items-center justify-between text-xs py-2 px-2.5 rounded-xl border ${largeText ? 'border-emerald-500/30 bg-emerald-500/5 text-emerald-700 font-bold' : 'border-slate-100 text-slate-500'}`}
                    >
                      <span>{t('largeText')}</span>
                      <span>{largeText ? 'On' : 'Off'}</span>
                    </button>
                    
                    <button 
                      onClick={() => setHighContrast(!highContrast)} 
                      className={`w-full flex items-center justify-between text-xs py-2 px-2.5 rounded-xl border ${highContrast ? 'border-emerald-500/30 bg-emerald-500/5 text-emerald-700 font-bold' : 'border-slate-100 text-slate-500'}`}
                    >
                      <span>{t('highContrast')}</span>
                      <span>{highContrast ? 'On' : 'Off'}</span>
                    </button>
                    
                    <button 
                      onClick={() => setColorBlind(!colorBlind)} 
                      className={`w-full flex items-center justify-between text-xs py-2 px-2.5 rounded-xl border ${colorBlind ? 'border-emerald-500/30 bg-emerald-500/5 text-emerald-700 font-bold' : 'border-slate-100 text-slate-500'}`}
                    >
                      <span>Colorblind mode</span>
                      <span>{colorBlind ? 'On' : 'Off'}</span>
                    </button>
                  </div>
                )}
              </AnimatePresence>
            </div>

            {/* Language Switcher dropdown */}
            <div className="relative">
              <select
                value={lang}
                onChange={(e) => onLanguageChange(e.target.value as Language)}
                className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 font-bold focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                title={t('languageSelect')}
              >
                <option value="en">EN (English)</option>
                <option value="as">AS (অসমীয়া)</option>
                <option value="bn">BN (বাংলা)</option>
                <option value="brx">BRX (बर')</option>
                <option value="doi">DOI (डोगरी)</option>
                <option value="es">ES (Español)</option>
                <option value="fr">FR (Français)</option>
                <option value="gu">GU (ગુજરાતી)</option>
                <option value="hi">HI (हिन्दी)</option>
                <option value="kn">KN (ಕನ್ನಡ)</option>
                <option value="ks">KS (کٲشُر)</option>
                <option value="kok">KOK (कोंकणी)</option>
                <option value="ml">ML (മലയാളം)</option>
                <option value="mai">MAI (मैथिली)</option>
                <option value="mni">MNI (मৈতৈলোন)</option>
                <option value="mr">MR (मराठी)</option>
                <option value="ne">NE (नेपाली)</option>
                <option value="or">OR (ଓଡ଼ିଆ)</option>
                <option value="pa">PA (ਪੰਜਾਬੀ)</option>
                <option value="sa">SA (संस्कृतम्)</option>
                <option value="sat">SAT (संताली)</option>
                <option value="sd">SD (سنڌي)</option>
                <option value="ta">TA (தமிழ்)</option>
                <option value="te">TE (తెలుగు)</option>
                <option value="ur">UR (اردو)</option>
              </select>
            </div>

            {/* Notifications Alert Dropdown */}
            <div className="relative">
              <button 
                onClick={() => {
                  setNotificationsOpen(!notificationsOpen);
                  if (!notificationsOpen) markAllRead();
                }}
                className="p-2 hover:bg-slate-100 rounded-xl text-slate-600 relative cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-red-500 rounded-full animate-ping" />
                )}
              </button>

              <AnimatePresence>
                {notificationsOpen && (
                  <div className="absolute right-0 mt-3 w-80 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xl text-left z-50">
                    <div className="px-4 py-3 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                      <h4 className="text-xs font-bold text-slate-900 font-display">Notifications</h4>
                      {unreadCount > 0 && <span className="px-2 py-0.5 rounded-full text-[9px] bg-red-500/10 text-red-500 font-bold">{unreadCount} New</span>}
                    </div>
                    <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                      {notifications.map((notif) => (
                        <div key={notif.id} className="p-3.5 hover:bg-slate-50 transition text-xs relative">
                          {!notif.read && <span className="absolute top-4 left-2.5 w-1.5 h-1.5 bg-emerald-500 rounded-full" />}
                          <div className="pl-3.5 space-y-0.5">
                            <h5 className="font-bold text-slate-900">{notif.title}</h5>
                            <p className="text-[10px] text-slate-500 leading-relaxed">{notif.description}</p>
                            <span className="block text-[8px] text-slate-400 font-mono mt-1">{notif.time}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile Avatar Trigger */}
            <div 
              onClick={() => setActiveTab('profile')} 
              className="w-8.5 h-8.5 rounded-2xl bg-emerald-50 text-[#3E7BB8] flex items-center justify-center font-bold text-xs shrink-0 cursor-pointer overflow-hidden border border-emerald-100"
            >
              {userProfile.profilePhoto ? (
                <img src={userProfile.profilePhoto} alt={userProfile.fullName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                userProfile.fullName ? userProfile.fullName[0].toUpperCase() : 'U'
              )}
            </div>

          </div>
        </header>

        {/* ACTIVE MODULE CONTAINER VIEW */}
        <main className="flex-1 p-6 sm:p-8 max-w-7xl w-full mx-auto pb-16 z-10 relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
            >
              
              {activeTab === 'dashboard' && <Overview onNavigate={setActiveTab} lang={lang} t={t} />}
              {activeTab === 'scanner' && <WasteScanner lang={lang} t={t} />}
              {activeTab === 'assistant' && <AIAssistant lang={lang} />}
              {activeTab === 'marketplace' && <Marketplace lang={lang} />}
              {activeTab === 'pickup' && <Pickup lang={lang} />}
              {activeTab === 'reports' && <Reports lang={lang} />}
              {activeTab === 'community' && <Community lang={lang} />}

              {/* PROFILE TAB VIEW */}
              {activeTab === 'profile' && (
                <div className="max-w-xl mx-auto space-y-6 text-left">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white font-display">My Profile</h3>
                    {!isEditing && (
                      <button
                        onClick={startEditProfile}
                        className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100/80 rounded-xl transition cursor-pointer border border-emerald-100"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit Profile
                      </button>
                    )}
                  </div>
                  <Card hoverEffect={false} className="border border-slate-200/40 dark:border-slate-800/40 rounded-3xl p-6 bg-white/85 dark:bg-slate-900/60 backdrop-blur-md">
                    {isEditing ? (
                      <div className="space-y-5">
                        <div className="flex flex-col items-center gap-2 mb-2">
                          <div className="relative group cursor-pointer w-20 h-20" onClick={() => fileInputRef.current?.click()}>
                            {editPhoto ? (
                              <img src={editPhoto} className="w-20 h-20 rounded-2xl object-cover border border-slate-200" referrerPolicy="no-referrer" />
                            ) : (
                              <div className="w-20 h-20 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center font-bold text-2xl border border-emerald-100">
                                {editName ? editName[0].toUpperCase() : 'U'}
                              </div>
                            )}
                            <div className="absolute inset-0 bg-black/40 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-150">
                              <Camera className="w-6 h-6 text-white" />
                            </div>
                          </div>
                          <input 
                            type="file" 
                            ref={fileInputRef} 
                            onChange={handlePhotoChange} 
                            accept="image/*" 
                            className="hidden" 
                          />
                          <button 
                            type="button" 
                            onClick={() => fileInputRef.current?.click()} 
                            className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1"
                          >
                            <Upload className="w-3.5 h-3.5" /> Choose from Album
                          </button>
                        </div>

                        <div className="space-y-4 text-xs">
                          <div>
                            <label className="text-slate-500 block font-semibold uppercase tracking-wider text-[9px] mb-1">Full Name</label>
                            <input
                              type="text"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium text-slate-800"
                              placeholder="Full Name"
                            />
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="text-slate-500 block font-semibold uppercase tracking-wider text-[9px] mb-1">Contact Phone</label>
                              <input
                                type="text"
                                value={editPhone}
                                onChange={(e) => setEditPhone(e.target.value)}
                                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium text-slate-800"
                                placeholder="Phone"
                              />
                            </div>
                            <div>
                              <label className="text-slate-500 block font-semibold uppercase tracking-wider text-[9px] mb-1">Age Group</label>
                              <input
                                type="text"
                                value={editAge}
                                onChange={(e) => setEditAge(e.target.value)}
                                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium text-slate-800"
                                placeholder="Age"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="text-slate-500 block font-semibold uppercase tracking-wider text-[9px] mb-1">City</label>
                              <input
                                type="text"
                                value={editCity}
                                onChange={(e) => setEditCity(e.target.value)}
                                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium text-slate-800"
                                placeholder="City"
                              />
                            </div>
                            <div>
                              <label className="text-slate-500 block font-semibold uppercase tracking-wider text-[9px] mb-1">Country</label>
                              <input
                                type="text"
                                value={editCountry}
                                onChange={(e) => setEditCountry(e.target.value)}
                                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium text-slate-800"
                                placeholder="Country"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-slate-100 flex gap-3 justify-end">
                          <button
                            onClick={() => setIsEditing(false)}
                            className="px-4 py-2 text-xs font-bold text-slate-500 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={saveProfile}
                            className="px-4 py-2 text-xs font-bold text-white bg-[#3E7BB8] hover:bg-[#3E7BB8]/95 rounded-xl transition cursor-pointer shadow-xs"
                          >
                            Save Changes
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        <div className="flex gap-4 items-center">
                          {userProfile.profilePhoto ? (
                            <img src={userProfile.profilePhoto} alt={userProfile.fullName} className="w-14 h-14 rounded-2xl object-cover border border-slate-200 shrink-0" referrerPolicy="no-referrer" />
                          ) : (
                            <div className="w-14 h-14 rounded-2xl bg-[#3E7BB8] text-white font-bold flex items-center justify-center text-xl shrink-0">
                              {userProfile.fullName[0].toUpperCase()}
                            </div>
                          )}
                          <div>
                            <h4 className="text-base font-bold text-gray-900 dark:text-white">{userProfile.fullName}</h4>
                            <span className="text-xs text-slate-400 font-mono">{userProfile.email}</span>
                          </div>
                        </div>

                        <hr className="border-slate-100 dark:border-slate-800/60" />

                        <div className="grid grid-cols-2 gap-4 text-xs">
                          <div>
                            <span className="text-slate-400 block font-semibold uppercase tracking-wider text-[9px]">Contact Phone</span>
                            <span className="text-slate-800 dark:text-white font-medium mt-1 block">{userProfile.phone || 'Not configured'}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block font-semibold uppercase tracking-wider text-[9px]">Age Group</span>
                            <span className="text-slate-800 dark:text-white font-medium mt-1 block">{userProfile.age} yrs old</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block font-semibold uppercase tracking-wider text-[9px]">Current District</span>
                            <span className="text-slate-800 dark:text-white font-medium mt-1 block">{userProfile.city}, {userProfile.country}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block font-semibold uppercase tracking-wider text-[9px]">Preferences Theme</span>
                            <span className="text-slate-800 dark:text-white font-medium mt-1 block capitalize">{theme} theme enabled</span>
                          </div>
                        </div>

                        <div>
                          <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">My Interests</h5>
                          <div className="flex flex-wrap gap-1.5">
                            {userProfile.favoriteTopics.map((t) => (
                              <Badge key={t} variant="info">{t}</Badge>
                            ))}
                          </div>
                        </div>

                      </div>
                    )}
                  </Card>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Simulated voice activation modal popup */}
      <Modal 
        isOpen={voiceOpen} 
        onClose={() => setVoiceOpen(false)} 
        title="Voice Command Recognition"
      >
        <div className="py-6 flex flex-col items-center justify-center text-center space-y-6 text-slate-800 dark:text-slate-100">
          <div className="relative">
            {listening ? (
              <motion.div 
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="w-16 h-16 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/25 z-10 relative cursor-pointer"
              >
                <Mic className="w-8 h-8 animate-pulse" />
              </motion.div>
            ) : (
              <div 
                onClick={handleStartListening}
                className="w-16 h-16 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center border border-emerald-100 dark:border-emerald-850 cursor-pointer hover:scale-105 transition-transform"
              >
                <Mic className="w-8 h-8" />
              </div>
            )}
            
            {listening && (
              <div className="absolute inset-0 flex items-center justify-center gap-1 scale-150 opacity-40">
                <span className="w-1 h-12 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1 h-16 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1 h-10 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <h4 className="text-sm font-bold text-slate-800 dark:text-white font-display">
              {listening ? 'Listening...' : 'Voice Assistant Idle'}
            </h4>
            <p className="text-xs text-slate-400 max-w-xs">
              {voiceFeedback || 'Tap the microphone bubble to issue localized environmental segregation prompts.'}
            </p>
          </div>

          {spokenText && (
            <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 border border-slate-100 dark:border-slate-800">
              Captured Spoken Command: {spokenText}
            </div>
          )}

          {!listening && (
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Try Spoken Prompts like:</span>
              <div className="flex flex-wrap gap-2 justify-center max-w-sm text-[10px] font-semibold text-slate-500">
                <span className="bg-slate-100 dark:bg-slate-900 px-2.5 py-1 rounded-lg">"Launch waste scanner"</span>
                <span className="bg-slate-100 dark:bg-slate-900 px-2.5 py-1 rounded-lg">"Show circular marketplace"</span>
                <span className="bg-slate-100 dark:bg-slate-900 px-2.5 py-1 rounded-lg">"Schedule a cardboard pickup"</span>
              </div>
            </div>
          )}
        </div>
      </Modal>

    </div>
  );
};
