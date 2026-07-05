import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Lock, Mail, Phone, User, Globe, AlertCircle, Eye, EyeOff, Sparkles, CheckCircle2, ArrowRight, ShieldCheck, Sprout, ChevronDown, Check, Search
} from 'lucide-react';
import { Badge, Toggle } from './UI';
import { Language, UserProfile } from '../types';

interface AuthPagesProps {
  initialView?: 'login' | 'signup' | 'forgot';
  onAuthSuccess: (profile: UserProfile) => void;
  onNavigateLanding: () => void;
}

// Custom Local Form Input with Forest Green Label & Clean Gray/White border
interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  icon?: React.ReactNode;
}

const FormInput: React.FC<FormInputProps> = ({
  label,
  error,
  icon,
  className = '',
  id,
  ...props
}) => {
  const [focused, setFocused] = useState(false);
  const inputId = id || `input-${label.replace(/\s+/g, '-').toLowerCase()}`;

  return (
    <div className="w-full text-left">
      <label htmlFor={inputId} className="block text-xs font-bold text-[#3E7BB8] mb-1.5 uppercase tracking-wider">
        {label}
      </label>
      <div className="relative">
        {icon && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
            {icon}
          </div>
        )}
        <input
          id={inputId}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className={`w-full ${icon ? 'pl-11' : 'pl-4'} pr-4 py-2.5 bg-slate-50/50 border rounded-xl text-sm transition-all focus:outline-none
            ${error 
              ? 'border-red-500 focus:ring-2 focus:ring-red-500/10' 
              : focused 
                ? 'border-[#3E7BB8] ring-2 ring-[#3E7BB8]/10 bg-white' 
                : 'border-slate-200 hover:border-slate-300'
            } text-slate-800 placeholder-slate-450 ${className}`}
          {...props}
        />
      </div>
      {error && (
        <div className="flex items-center gap-1.5 mt-1 text-xs text-red-500 font-semibold">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

// Custom Local Form Button with Vibrant Forest Green Styling & White Text
interface FormButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  icon?: React.ReactNode;
  variant?: 'primary' | 'outline' | 'ghost';
}

const FormButton: React.FC<FormButtonProps> = ({
  children,
  loading,
  icon,
  variant = 'primary',
  className = '',
  ...props
}) => {
  const baseStyle = "w-full py-3 px-4 font-semibold text-xs sm:text-sm rounded-xl transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-800/20";
  
  const styles = {
    primary: "bg-[#3E7BB8] hover:bg-emerald-950 text-white shadow-sm border border-transparent",
    outline: "border border-slate-200 text-slate-700 bg-white hover:bg-slate-50",
    ghost: "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
  };

  return (
    <button
      className={`${baseStyle} ${styles[variant]} ${className}`}
      {...props}
    >
      {loading ? (
        <svg className="animate-spin h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      ) : icon}
      {children}
    </button>
  );
};

export interface CountryConfig {
  code: string;
  name: string;
  flag: string;
  dialCode: string;
  digits: number;
  placeholder: string;
}

export const COUNTRIES: CountryConfig[] = [
  { code: 'IN', name: 'India', flag: '🇮🇳', dialCode: '+91', digits: 10, placeholder: '98765 43210' },
  { code: 'US', name: 'United States', flag: '🇺🇸', dialCode: '+1', digits: 10, placeholder: '555 123 4567' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', dialCode: '+44', digits: 10, placeholder: '7911 123456' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦', dialCode: '+1', digits: 10, placeholder: '416 123 4567' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺', dialCode: '+61', digits: 9, placeholder: '412 345 678' },
  { code: 'FR', name: 'France', flag: '🇫🇷', dialCode: '+33', digits: 9, placeholder: '6 12 34 56 78' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪', dialCode: '+49', digits: 11, placeholder: '151 2345678' },
  { code: 'SG', name: 'Singapore', flag: '🇸🇬', dialCode: '+65', digits: 8, placeholder: '8123 4567' },
  { code: 'TH', name: 'Thailand', flag: '🇹🇭', dialCode: '+66', digits: 9, placeholder: '81 234 5678' },
  { code: 'ES', name: 'Spain', flag: '🇪🇸', dialCode: '+34', digits: 9, placeholder: '612 345 678' },
  { code: 'AE', name: 'United Arab Emirates', flag: '🇦🇪', dialCode: '+971', digits: 9, placeholder: '50 123 4567' }
];

interface CountryPhoneInputProps {
  label: string;
  selectedCountry: CountryConfig;
  onCountryChange: (country: CountryConfig) => void;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

const CountryPhoneInput: React.FC<CountryPhoneInputProps> = ({
  label,
  selectedCountry,
  onCountryChange,
  value,
  onChange,
  error
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value.replace(/\D/g, ''); // strip non-digits
    const limitedVal = rawVal.slice(0, selectedCountry.digits);
    onChange(limitedVal);
  };

  const filteredCountries = COUNTRIES.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.dialCode.includes(searchQuery) ||
    c.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isValidLength = value.length === selectedCountry.digits;

  return (
    <div className="w-full text-left" ref={dropdownRef}>
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-xs font-bold text-[#3E7BB8] uppercase tracking-wider">
          {label}
        </label>
        <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md transition-colors duration-150 ${
          isValidLength 
            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
            : value.length > 0 
              ? 'bg-amber-50 text-amber-700 border border-amber-200' 
              : 'bg-slate-50 text-slate-400 border border-slate-150'
        }`}>
          {value.length} / {selectedCountry.digits} digits
        </span>
      </div>

      <div className="relative flex gap-2">
        {/* Country Selector Button */}
        <button
          type="button"
          onClick={() => {
            setDropdownOpen(!dropdownOpen);
            setSearchQuery('');
          }}
          className="flex items-center gap-1.5 px-3 py-2.5 bg-slate-50/50 hover:bg-slate-100/60 border border-slate-200 rounded-xl text-sm font-medium transition cursor-pointer select-none focus:outline-none focus:ring-2 focus:ring-[#3E7BB8]/10"
        >
          <span className="text-lg leading-none">{selectedCountry.flag}</span>
          <span className="text-slate-700 font-semibold">{selectedCountry.dialCode}</span>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        </button>

        {/* Floating Country Dropdown */}
        {dropdownOpen && (
          <div className="absolute left-0 top-full mt-1.5 w-72 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden flex flex-col max-h-80 animate-in fade-in-50 duration-100">
            {/* Search Input */}
            <div className="p-2 border-b border-slate-100 flex items-center gap-1.5 bg-slate-50/50">
              <Search className="w-4 h-4 text-slate-400 ml-1.5 shrink-0" />
              <input
                type="text"
                placeholder="Search country or code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent border-none text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
                autoFocus
              />
            </div>

            {/* Country List */}
            <div className="overflow-y-auto grow py-1 divide-y divide-slate-50">
              {filteredCountries.length > 0 ? (
                filteredCountries.map((c) => {
                  const isSelected = c.code === selectedCountry.code;
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => {
                        onCountryChange(c);
                        setDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 text-xs text-left transition hover:bg-slate-50 cursor-pointer ${
                        isSelected ? 'bg-emerald-50/50 text-[#3E7BB8]' : 'text-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-base leading-none">{c.flag}</span>
                        <span className="font-semibold">{c.name}</span>
                        <span className="text-slate-400 font-mono text-[10px]">({c.dialCode})</span>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-[#3E7BB8] shrink-0" />}
                    </button>
                  );
                })
              ) : (
                <div className="px-4 py-3 text-xs text-slate-400 text-center">
                  No country matched
                </div>
              )}
            </div>
          </div>
        )}

        {/* Phone Input field */}
        <div className="relative grow">
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
            <Phone className="w-4 h-4" />
          </div>
          <input
            type="tel"
            value={value}
            onChange={handlePhoneChange}
            placeholder={`e.g. ${selectedCountry.placeholder}`}
            className={`w-full pl-11 pr-4 py-2.5 bg-slate-50/50 border rounded-xl text-sm transition-all focus:outline-none font-mono tracking-wider
              ${error 
                ? 'border-red-500 focus:ring-2 focus:ring-red-500/10' 
                : isValidLength 
                  ? 'border-emerald-500 focus:ring-2 focus:ring-emerald-500/10' 
                  : 'border-slate-200 hover:border-slate-300 focus:border-[#3E7BB8] focus:ring-2 focus:ring-[#3E7BB8]/10'
              } text-slate-800 placeholder-slate-450`}
          />
        </div>
      </div>

      {/* Helper Format Indicator / Error Message */}
      {error ? (
        <div className="flex items-center gap-1.5 mt-1.5 text-xs text-red-500 font-semibold">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      ) : (
        <p className="text-[10px] text-slate-400 mt-1 ml-1 font-semibold flex items-center gap-1">
          {isValidLength ? (
            <span className="text-emerald-600 flex items-center gap-0.5 font-bold">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              Valid {selectedCountry.name} format ({selectedCountry.dialCode} {selectedCountry.placeholder})
            </span>
          ) : (
            <span>Expected format: {selectedCountry.flag} {selectedCountry.dialCode} {selectedCountry.placeholder} ({selectedCountry.digits} digits)</span>
          )}
        </p>
      )}
    </div>
  );
};

export const AuthPages: React.FC<AuthPagesProps> = ({
  initialView = 'login',
  onAuthSuccess,
  onNavigateLanding
}) => {
  const [view, setView] = useState<'login' | 'signup' | 'forgot' | 'otp' | 'reset-pass' | 'wizard'>(initialView);
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  
  // Validation Errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Input States
  const [fullName, setFullName] = useState('John Doe');
  const [email, setEmail] = useState('john.doe@ecowise.com');
  const [password, setPassword] = useState('SecurePass123!');
  const [confirmPassword, setConfirmPassword] = useState('SecurePass123!');
  const [age, setAge] = useState('34');
  const [city, setCity] = useState('Salinas Valley');
  const [prefLang, setPrefLang] = useState<Language>('en');

  // Country and Phone validation states
  const [loginTab, setLoginTab] = useState<'phone' | 'email'>('phone');
  const [selectedCountry, setSelectedCountry] = useState<CountryConfig>(
    COUNTRIES.find(c => c.code === 'US') || COUNTRIES[0]
  );
  const [phoneDigits, setPhoneDigits] = useState('5553429901');
  const [cameFromPhoneLogin, setCameFromPhoneLogin] = useState(false);

  // Accessibility & Theme Setup
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [screenReader, setScreenReader] = useState(false);
  const [voiceControl, setVoiceControl] = useState(false);
  const [colorBlind, setColorBlind] = useState(false);
  const [prefTheme, setPrefTheme] = useState<'light' | 'dark'>('light');

  // Favorites & Accepts
  const [favTopics, setFavTopics] = useState<string[]>(['Moisture Alerts', 'NPK Nutrients']);
  const [acceptTerms, setAcceptTerms] = useState(true);
  const [acceptPrivacy, setAcceptPrivacy] = useState(true);
  const [newsletter, setNewsletter] = useState(false);

  // OTP State
  const [otpVal, setOtpVal] = useState('');

  const validateEmail = (mail: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    
    if (loginTab === 'phone') {
      const newErrors: Record<string, string> = {};
      if (!fullName.trim()) {
        newErrors.fullName = 'Full Name is required.';
      } else if (fullName.trim().length < 3) {
        newErrors.fullName = 'Full Name must be at least 3 characters.';
      }
      if (!validateEmail(email)) {
        newErrors.email = 'Please specify a valid email address.';
      }
      if (phoneDigits.length !== selectedCountry.digits) {
        newErrors.phoneDigits = `Phone number must be exactly ${selectedCountry.digits} digits for ${selectedCountry.name}.`;
      }

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        return;
      }

      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        setCameFromPhoneLogin(true);
        setView('otp');
      }, 1000);
    } else {
      if (!validateEmail(email)) {
        setErrors({ email: 'Please specify a valid email syntax.' });
        return;
      }
      if (password.length < 6) {
        setErrors({ password: 'Password must be at least 6 characters.' });
        return;
      }

      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        setCameFromPhoneLogin(false);
        onAuthSuccess({
          fullName,
          email,
          phone: `${selectedCountry.dialCode} ${phoneDigits}`,
          age,
          country: selectedCountry.name,
          city,
          language: prefLang,
          accessibility: { largeText, highContrast, screenReader, voiceControl, colorBlind },
          theme: prefTheme,
          newsletter,
          favoriteTopics: favTopics
        });
      }, 1200);
    }
  };

  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const newErrors: Record<string, string> = {};
    if (!fullName.trim()) newErrors.fullName = 'Full Name is required.';
    if (!validateEmail(email)) newErrors.email = 'Please specify a valid email syntax.';
    if (phoneDigits.length !== selectedCountry.digits) {
      newErrors.phoneDigits = `Phone number must be exactly ${selectedCountry.digits} digits for ${selectedCountry.name}.`;
    }
    if (password.length < 8) newErrors.password = 'Password must carry at least 8 characters.';
    if (password !== confirmPassword) newErrors.confirmPassword = 'Passwords do not match.';
    if (!acceptTerms) newErrors.terms = 'You must accept the precision farming Terms of Use.';
    if (!acceptPrivacy) newErrors.privacy = 'You must accept the Privacy declarations.';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setView('wizard'); // Direct to wizard post-signup
    }, 1000);
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    if (!validateEmail(email)) {
      setErrors({ email: 'Please specify a valid email syntax.' });
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setCameFromPhoneLogin(false);
      setView('otp');
    }, 1000);
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpVal.length < 4) {
      setErrors({ otp: 'Please enter a valid 4-digit code.' });
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (cameFromPhoneLogin) {
        onAuthSuccess({
          fullName,
          email,
          phone: `${selectedCountry.dialCode} ${phoneDigits}`,
          age,
          country: selectedCountry.name,
          city,
          language: prefLang,
          accessibility: { largeText, highContrast, screenReader, voiceControl, colorBlind },
          theme: prefTheme,
          newsletter,
          favoriteTopics: favTopics
        });
      } else {
        setView('reset-pass');
      }
    }, 1000);
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setErrors({ password: 'Password must be at least 8 characters.' });
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setView('login');
    }, 1200);
  };

  const handleWizardFinish = () => {
    onAuthSuccess({
      fullName,
      email,
      phone: `${selectedCountry.dialCode} ${phoneDigits}`,
      age,
      country: selectedCountry.name,
      city,
      language: prefLang,
      accessibility: { largeText, highContrast, screenReader, voiceControl, colorBlind },
      theme: prefTheme,
      newsletter,
      favoriteTopics: favTopics
    });
  };

  const topicOptions = [
    'Composting', 
    'Soil Health', 
    'Recycling Tips', 
    'Zero-Waste Tips', 
    'Carbon Offset', 
    'Waste Audits'
  ];

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 bg-white text-slate-800 text-left relative overflow-hidden transition-colors duration-150">
      
      {/* Decorative Soft Natural Ambient Elements - Pristine White/Green identity */}
      <div className="absolute top-[10%] left-[-20%] w-[60vw] h-[60vw] rounded-full bg-emerald-100/30 blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[10%] right-[-20%] w-[50vw] h-[50vw] rounded-full bg-lime-100/35 blur-[130px] pointer-events-none" />
      
      {/* Delicate Grid Backdrop Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none opacity-50" />

      <div className="max-w-md w-full relative z-10 space-y-6">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-2.5 cursor-pointer" onClick={onNavigateLanding}>
          <div className="w-11 h-11 bg-[#3E7BB8] text-white rounded-xl flex items-center justify-center shadow-sm">
            <Sprout className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#3E7BB8]">Eco Wise Platform</h2>
            <span className="text-[10px] block text-slate-400 font-mono uppercase tracking-wider -mt-0.5">Zero-Waste Circular Gateway</span>
          </div>
        </div>

        <AnimatePresence mode="wait">
          
          {/* LOGIN VIEW */}
          {view === 'login' && (
            <motion.div
              key="login"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              <div className="p-8 bg-white border border-slate-200/80 rounded-2xl shadow-xl shadow-slate-100/50 space-y-5">
                <div className="text-center space-y-1">
                  <h3 className="text-lg font-bold text-slate-900">Sign In to Eco Wise</h3>
                  <p className="text-xs text-slate-500">Access waste audits, chat assistant & rewards</p>
                </div>

                {/* Secure Login Method Switcher Tabs */}
                <div className="grid grid-cols-2 p-1 bg-slate-100 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setLoginTab('phone');
                      setErrors({});
                    }}
                    className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      loginTab === 'phone'
                        ? 'bg-white dark:bg-slate-900 text-[#3E7BB8] dark:text-emerald-400 shadow-sm'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                    }`}
                  >
                    ⚡ Smart Access
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginTab('email');
                      setErrors({});
                    }}
                    className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      loginTab === 'email'
                        ? 'bg-white dark:bg-slate-900 text-[#3E7BB8] dark:text-emerald-400 shadow-sm'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                    }`}
                  >
                    🔑 Password Sign-In
                  </button>
                </div>

                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  {loginTab === 'phone' ? (
                    /* Smart Sign-In asking Name, Email, and validated Country Phone */
                    <>
                      <FormInput 
                        label="Full Name" 
                        placeholder="John Doe"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        icon={<User className="w-4 h-4 text-slate-400" />}
                        error={errors.fullName}
                        required
                      />

                      <FormInput 
                        label="Email Address" 
                        type="email"
                        placeholder="john.doe@ecowise.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        icon={<Mail className="w-4 h-4 text-slate-400" />}
                        error={errors.email}
                        required
                      />

                      <CountryPhoneInput
                        label="Phone Number"
                        selectedCountry={selectedCountry}
                        onCountryChange={(c) => {
                          setSelectedCountry(c);
                          // Clean up phone number to match new limits on change
                          setPhoneDigits(prev => prev.slice(0, c.digits));
                          setErrors({});
                        }}
                        value={phoneDigits}
                        onChange={(val) => {
                          setPhoneDigits(val);
                          setErrors({});
                        }}
                        error={errors.phoneDigits}
                      />
                    </>
                  ) : (
                    /* Traditional Email & Password Sign-In */
                    <>
                      <FormInput 
                        label="Email Address" 
                        type="email"
                        placeholder="user@ecowise.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        icon={<Mail className="w-4 h-4 text-slate-400" />}
                        error={errors.email}
                        required
                      />

                      <div className="relative">
                        <FormInput 
                          label="Password" 
                          type={showPass ? 'text' : 'password'}
                          placeholder="••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          icon={<Lock className="w-4 h-4 text-slate-400" />}
                          error={errors.password}
                          required
                        />
                        <button 
                          type="button"
                          onClick={() => setShowPass(!showPass)}
                          className="absolute right-3.5 bottom-3 p-1 text-slate-400 hover:text-slate-600 transition"
                        >
                          {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>

                      <div className="flex items-center justify-between text-xs font-semibold">
                        <label className="flex items-center gap-1.5 text-slate-500 cursor-pointer select-none">
                          <input type="checkbox" className="rounded text-emerald-700 accent-emerald-700" defaultChecked />
                          <span>Remember This Station</span>
                        </label>
                        <button 
                          type="button" 
                          onClick={() => setView('forgot')}
                          className="text-[#3E7BB8] hover:underline"
                        >
                          Forgot Password?
                        </button>
                      </div>
                    </>
                  )}

                  <FormButton type="submit" variant="primary" loading={loading} className="mt-2">
                    {loginTab === 'phone' ? 'Get Instant Access (OTP)' : 'Sign In'}
                  </FormButton>
                </form>

                <div className="relative flex py-2 items-center text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  <div className="flex-grow border-t border-slate-150"></div>
                  <span className="flex-shrink mx-3">Or Connect With</span>
                  <div className="flex-grow border-t border-slate-150"></div>
                </div>

                {/* Simulated Google Login */}
                <FormButton 
                  type="button" 
                  variant="outline" 
                  icon={<Globe className="w-4 h-4 text-[#3E7BB8]" />}
                  onClick={() => {
                    setLoading(true);
                    setTimeout(() => {
                      setLoading(false);
                      onAuthSuccess({
                        fullName: 'Google Farmer',
                        email: 'valley.farmer@gmail.com',
                        phone: '+1 (555) 832-1104',
                        age: '38',
                        country: 'USA',
                        city: 'Napa Valley',
                        language: 'en',
                        accessibility: { largeText: false, highContrast: false, screenReader: false, voiceControl: false, colorBlind: false },
                        theme: 'light',
                        newsletter: false,
                        favoriteTopics: ['Moisture Alerts', 'NPK Nutrients']
                      });
                    }, 1000);
                  }}
                >
                  Sign in with Google Account
                </FormButton>

                <p className="text-xs text-center text-slate-500 pt-2 font-semibold">
                  New to Eco Wise?{' '}
                  <button onClick={() => setView('signup')} className="text-[#3E7BB8] font-bold hover:underline">
                    Create Eco Wise Account
                  </button>
                </p>
              </div>
            </motion.div>
          )}

          {/* SIGNUP VIEW */}
          {view === 'signup' && (
            <motion.div
              key="signup"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              <div className="p-8 bg-white border border-slate-200/80 rounded-2xl shadow-xl shadow-slate-100/50 space-y-4 max-h-[85vh] overflow-y-auto">
                <div className="text-center space-y-1">
                  <h3 className="text-lg font-bold text-slate-900">Create Eco Wise Account</h3>
                  <p className="text-xs text-slate-500">Track composting, waste segregation & rewards</p>
                </div>

                <form onSubmit={handleSignUpSubmit} className="space-y-4">
                  <FormInput 
                    label="Full Name" 
                    placeholder="John Doe"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    icon={<User className="w-4 h-4 text-slate-400" />}
                    error={errors.fullName}
                    required
                  />

                  <FormInput 
                    label="Email Address" 
                    type="email"
                    placeholder="you@domain.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    icon={<Mail className="w-4 h-4 text-slate-400" />}
                    error={errors.email}
                    required
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormInput 
                      label="Age" 
                      type="number"
                      placeholder="35"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      required
                    />
                    <div className="w-full text-left">
                      <label className="block text-xs font-bold text-[#3E7BB8] mb-1.5 uppercase tracking-wider">
                        Telemetry Language
                      </label>
                      <select
                        value={prefLang}
                        onChange={(e) => setPrefLang(e.target.value as Language)}
                        className="w-full px-4 py-2.5 bg-slate-50/50 hover:bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:border-[#3E7BB8]"
                      >
                        <option value="en">English</option>
                        <option value="th">ไทย (Thai)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormInput 
                      label="City / Region" 
                      placeholder="Salinas Valley"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      icon={<Globe className="w-4 h-4 text-slate-400" />}
                      required
                    />
                    <div className="flex flex-col justify-end text-left pb-1">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                        Assigned Country
                      </span>
                      <div className="flex items-center gap-1.5 px-3 py-2 bg-emerald-50 text-[#3E7BB8] border border-emerald-100 rounded-xl text-xs font-bold font-mono">
                        <span>{selectedCountry.flag}</span>
                        <span>{selectedCountry.name}</span>
                      </div>
                    </div>
                  </div>

                  <CountryPhoneInput
                    label="Phone Number"
                    selectedCountry={selectedCountry}
                    onCountryChange={(c) => {
                      setSelectedCountry(c);
                      setPhoneDigits(prev => prev.slice(0, c.digits));
                      setErrors({});
                    }}
                    value={phoneDigits}
                    onChange={(val) => {
                      setPhoneDigits(val);
                      setErrors({});
                    }}
                    error={errors.phoneDigits}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormInput 
                      label="Password" 
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      error={errors.password}
                      required
                    />
                    <FormInput 
                      label="Confirm Pass" 
                      type="password"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      error={errors.confirmPassword}
                      required
                    />
                  </div>

                  {/* Accept checkboxes styled in beautiful green/light gray */}
                  <div className="space-y-2 text-xs font-semibold pt-1">
                    <label className="flex items-start gap-2 text-slate-500 cursor-pointer select-none">
                      <input 
                        type="checkbox" 
                        className="rounded text-emerald-700 accent-emerald-700 mt-0.5" 
                        checked={acceptTerms}
                        onChange={(e) => setAcceptTerms(e.target.checked)}
                      />
                      <span>I accept the telemetry usage and agricultural service agreements.</span>
                    </label>
                    <label className="flex items-start gap-2 text-slate-500 cursor-pointer select-none">
                      <input 
                        type="checkbox" 
                        className="rounded text-emerald-700 accent-emerald-700 mt-0.5" 
                        checked={acceptPrivacy}
                        onChange={(e) => setAcceptPrivacy(e.target.checked)}
                      />
                      <span>I accept the secure data preservation policy.</span>
                    </label>
                  </div>

                  <FormButton type="submit" variant="primary" loading={loading}>
                    Create Farm Account
                  </FormButton>
                </form>

                <p className="text-xs text-center text-slate-500 font-semibold pt-1">
                  Already registered?{' '}
                  <button onClick={() => setView('login')} className="text-[#3E7BB8] font-bold hover:underline">
                    Log In
                  </button>
                </p>
              </div>
            </motion.div>
          )}

          {/* FORGOT PASSWORD */}
          {view === 'forgot' && (
            <motion.div
              key="forgot"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              <div className="p-8 bg-white border border-slate-200/80 rounded-2xl shadow-xl shadow-slate-100/50 space-y-4">
                <div className="text-center space-y-1">
                  <h3 className="text-lg font-bold text-slate-900">Recover Password</h3>
                  <p className="text-xs text-slate-500">Provide field registration email to verify</p>
                </div>

                <form onSubmit={handleForgotSubmit} className="space-y-4">
                  <FormInput 
                    label="Email Address" 
                    type="email"
                    placeholder="user@ecowise.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    icon={<Mail className="w-4 h-4 text-slate-400" />}
                    error={errors.email}
                    required
                  />

                  <FormButton type="submit" variant="primary" loading={loading}>
                    Send Verification Code
                  </FormButton>
                </form>

                <FormButton variant="outline" onClick={() => setView('login')}>
                  Return to Log In
                </FormButton>
              </div>
            </motion.div>
          )}

          {/* OTP VERIFICATION */}
          {view === 'otp' && (
            <motion.div
              key="otp"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              <div className="p-8 bg-white border border-slate-200/80 rounded-2xl shadow-xl shadow-slate-100/50 space-y-4">
                <div className="text-center space-y-1">
                  <h3 className="text-lg font-bold text-slate-900">Verify Identity</h3>
                  <p className="text-xs text-slate-500">
                    Security code sent to: <span className="font-bold text-[#3E7BB8]">{cameFromPhoneLogin ? `${selectedCountry.dialCode} ${phoneDigits}` : email}</span>
                  </p>
                </div>

                <form onSubmit={handleOtpSubmit} className="space-y-4">
                  <FormInput 
                    label="Verification Pin" 
                    type="text"
                    maxLength={4}
                    placeholder="1234"
                    value={otpVal}
                    onChange={(e) => setOtpVal(e.target.value)}
                    error={errors.otp}
                    className="text-center text-lg font-mono tracking-widest font-bold text-[#3E7BB8]"
                    required
                  />

                  <FormButton type="submit" variant="primary" loading={loading}>
                    Confirm Pin Code
                  </FormButton>
                </form>

                <div className="text-center text-xs text-slate-500 font-semibold pt-2">
                  Didn't receive pin?{' '}
                  <button type="button" onClick={() => setOtpVal('4821')} className="text-[#3E7BB8] font-bold hover:underline">
                    Mock Resend Pin (Auto-fill 4821)
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* RESET PASSWORD */}
          {view === 'reset-pass' && (
            <motion.div
              key="reset-pass"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              <div className="p-8 bg-white border border-slate-200/80 rounded-2xl shadow-xl shadow-slate-100/50 space-y-4">
                <div className="text-center space-y-1">
                  <h3 className="text-lg font-bold text-slate-900">Set New Password</h3>
                  <p className="text-xs text-slate-500">Define high-strength safety credentials</p>
                </div>

                <form onSubmit={handleResetSubmit} className="space-y-4">
                  <FormInput 
                    label="New Password" 
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    error={errors.password}
                    required
                  />

                  <FormButton type="submit" variant="primary" loading={loading}>
                    Save Security Credentials
                  </FormButton>
                </form>
              </div>
            </motion.div>
          )}

          {/* PROFILE SETUP WIZARD (POST-REGISTRATION) */}
          {view === 'wizard' && (
            <motion.div
              key="wizard"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
            >
              <div className="p-8 bg-white border border-slate-200/80 rounded-2xl shadow-xl shadow-slate-100/50 space-y-5 max-h-[85vh] overflow-y-auto">
                <div className="text-center space-y-1">
                  <Badge variant="success">Final Configuration</Badge>
                  <h3 className="text-lg font-bold text-slate-900">Eco Wise Setup Wizard</h3>
                  <p className="text-xs text-slate-500">Customize waste & composting reminders</p>
                </div>

                <div className="space-y-4 text-left">
                  
                  {/* Theme configuration toggles - Eco Wise light theme matching */}
                  <div>
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Preferred Theme Mode</h4>
                    <div className="grid grid-cols-2 gap-3">
                       <button
                        type="button"
                        onClick={() => setPrefTheme('light')}
                        className={`py-2.5 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition cursor-pointer
                          ${prefTheme === 'light' 
                            ? 'border-[#3E7BB8] bg-emerald-50/50 text-[#3E7BB8] font-bold' 
                            : 'border-slate-200 text-slate-500'}`}
                      >
                        ☀️ Eco Light Mode
                      </button>
                      <button
                        type="button"
                        onClick={() => setPrefTheme('dark')}
                        className={`py-2.5 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition cursor-pointer
                          ${prefTheme === 'dark' 
                            ? 'border-[#3E7BB8] bg-emerald-50/50 text-[#3E7BB8] font-bold' 
                            : 'border-slate-200 text-slate-500'}`}
                      >
                        🌙 Eco Dark Mode
                      </button>
                    </div>
                  </div>

                  {/* Accessibility options scaled with beautiful forest-green accents */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Interface Enhancements</h4>
                    <Toggle checked={largeText} onChange={setLargeText} label="Large Text Mode" />
                    <Toggle checked={highContrast} onChange={setHighContrast} label="High Visual Contrast" />
                    <Toggle checked={screenReader} onChange={setScreenReader} label="Screen Reader Assistive Audio" />
                    <Toggle checked={colorBlind} onChange={setColorBlind} label="Color-Blind Protective Gamuts" />
                  </div>

                  {/* Favorite topics checkbox selectors */}
                  <div>
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Preferred Waste Topics</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {topicOptions.map((topic) => {
                        const isFav = favTopics.includes(topic);
                        return (
                          <button
                            key={topic}
                            type="button"
                            onClick={() => {
                              setFavTopics(prev => isFav ? prev.filter(t => t !== topic) : [...prev, topic]);
                            }}
                            className={`px-3 py-1.5 rounded-xl text-[10px] font-bold border transition cursor-pointer
                              ${isFav 
                                ? 'bg-[#3E7BB8] border-[#3E7BB8] text-white shadow-xs' 
                                : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                          >
                            {topic}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Save action button */}
                  <div className="pt-4">
                    <FormButton variant="primary" onClick={handleWizardFinish}>
                      Launch Precision Dashboard
                    </FormButton>
                  </div>

                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

    </div>
  );
};
