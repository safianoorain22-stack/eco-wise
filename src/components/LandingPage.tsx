import React, { useState } from 'react';
import { 
  Sprout, Droplet, LineChart, Cpu, Map, Sparkles, ArrowRight, 
  ChevronDown, Moon, Sun, Globe, CheckCircle2, ShieldCheck, 
  Thermometer, Wind, CloudSun, Layers
} from 'lucide-react';
import { Button, Card, Badge } from './UI';
import { Language } from '../types';

interface LandingPageProps {
  onGetStarted: () => void;
  onLoginClick: () => void;
  onSignUpClick: () => void;
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  theme: 'light' | 'dark';
  onThemeChange: (theme: 'light' | 'dark') => void;
  t: (key: string) => string;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onGetStarted,
  onLoginClick,
  onSignUpClick,
  lang,
  onLanguageChange,
  theme,
  onThemeChange,
  t
}) => {
  const [emailSub, setEmailSub] = useState('');
  const [subSuccess, setSubSuccess] = useState(false);

  const primaryFeatures = [
    {
      icon: <Layers className="w-6 h-6 text-[#3E7BB8]" />,
      title: "Waste Segregation AI",
      desc: "Utilize advanced machine learning and computer vision to analyze material recyclability, organic composition, and sorting instantly."
    },
    {
      icon: <Droplet className="w-6 h-6 text-[#3E7BB8]" />,
      title: "Smart Composting Coach",
      desc: "Get contextual organic decomposition advice, ideal carbon-to-nitrogen ratios, and temperature/aeration logs."
    },
    {
      icon: <Cpu className="w-6 h-6 text-[#3E7BB8]" />,
      title: "Certified Rewards Registry",
      desc: "Exchange verified eco-milestones and clean audits for real-world carbon offset actions or native tree sponsorships."
    }
  ];

  const secondaryFeatures = [
    {
      icon: <Sprout className="w-5 h-5 text-emerald-700" />,
      title: "Resource & Water Impact Audits",
      desc: "Continuous resource tracking and municipal waste-diversion indexing mapped to verified local benchmarks."
    },
    {
      icon: <ShieldCheck className="w-5 h-5 text-emerald-700" />,
      title: "Zero-Waste Reminders",
      desc: "Schedule localized pickups for sorted plastics, glass, metals, or compostable items directly from your gate."
    },
    {
      icon: <LineChart className="w-5 h-5 text-emerald-700" />,
      title: "Diversion & Saving Metrics",
      desc: "Visualize your aggregate environmental savings in kilograms of material diverted and liters of water conserved."
    }
  ];

  return (
    <div className="bg-white text-slate-800 min-h-screen font-sans relative overflow-hidden transition-colors duration-150">
      
      {/* Decorative Soft Natural Ambient Elements - Keeping backgrounds white & extremely clean */}
      <div className="absolute top-[12%] left-[-20%] w-[60vw] h-[60vw] rounded-full bg-emerald-100/20 blur-[140px] pointer-events-none" />
      <div className="absolute top-[40%] right-[-20%] w-[50vw] h-[50vw] rounded-full bg-lime-100/20 blur-[130px] pointer-events-none" />

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-50 bg-white/95 border-b border-slate-100 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          
          {/* Logo Brand - Forest Green Identity */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#3E7BB8] text-white flex items-center justify-center shadow-sm">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-[#3E7BB8]">Eco Wise</span>
              <span className="text-[10px] block text-slate-400 -mt-1 font-mono uppercase tracking-wider">Circular Economy</span>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-semibold text-slate-600 hover:text-[#3E7BB8] transition">Features</a>
          </nav>

          {/* Right Controls: Theme/Language & Action CTAs */}
          <div className="flex items-center gap-4">
            
            {/* Simple Language Switcher */}
            <div className="flex items-center gap-1.5 border border-slate-200/60 rounded-lg px-2.5 py-1 text-xs text-slate-500 bg-white">
              <Globe className="w-3.5 h-3.5 text-slate-400" />
              <select 
                value={lang} 
                onChange={(e) => onLanguageChange(e.target.value as Language)}
                className="bg-transparent border-none focus:outline-none text-xs font-medium text-slate-700 cursor-pointer"
              >
                <option value="en">English</option>
                <option value="as">অসমীয়া (Assamese)</option>
                <option value="bn">বাংলা (Bengali)</option>
                <option value="brx">बर' (Bodo)</option>
                <option value="doi">डोगरी (Dogri)</option>
                <option value="es">Español (Spanish)</option>
                <option value="fr">Français (French)</option>
                <option value="gu">ગુજરાતી (Gujarati)</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="kn">ಕನ್ನಡ (Kannada)</option>
                <option value="ks">کٲشُر (Kashmiri)</option>
                <option value="kok">कोंकणी (Konkani)</option>
                <option value="ml">മലയാളം (Malayalam)</option>
                <option value="mai">मैथिली (Maithili)</option>
                <option value="mni">मৈতৈলোন (Manipuri)</option>
                <option value="mr">मराठी (Marathi)</option>
                <option value="ne">नेपाली (Nepali)</option>
                <option value="or">ଓଡ଼ିଆ (Odia)</option>
                <option value="pa">ਪੰਜਾਬੀ (Punjabi)</option>
                <option value="sa">संस्कृतम् (Sanskrit)</option>
                <option value="sat">संताली (Santali)</option>
                <option value="sd">سنڌي (Sindhi)</option>
                <option value="ta">தமிழ் (Tamil)</option>
                <option value="te">తెలుగు (Telugu)</option>
                <option value="ur">اردو (Urdu)</option>
              </select>
            </div>

            {/* Sticky Action CTA */}
            <button 
              onClick={onLoginClick}
              className="text-xs sm:text-sm font-semibold text-slate-600 hover:text-[#3E7BB8] px-2 py-1 transition"
            >
              Log In
            </button>
            <button 
              onClick={onGetStarted}
              className="px-4 py-2 bg-[#3E7BB8] text-white text-xs sm:text-sm font-semibold rounded-xl hover:bg-emerald-900 transition-all duration-150 shadow-sm"
            >
              Get Started
            </button>
          </div>

        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-12 md:pt-20 pb-16 px-6 max-w-7xl mx-auto text-center">
        <div className="max-w-3xl mx-auto space-y-8 py-12 md:py-20">
          
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-100/80 text-xs font-semibold mx-auto">
            <Sparkles className="w-3.5 h-3.5" />
            Zero-Waste Circular Platform
          </div>

          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-slate-900 leading-tight">
            Grow Smarter with <br/>
            <span className="text-[#3E7BB8] relative inline-block">
              Eco Wise
              <span className="absolute left-0 bottom-1.5 w-full h-1 bg-emerald-100 -z-10 rounded-full" />
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-500 leading-relaxed font-normal max-w-2xl mx-auto">
            Transform the way you recycle, compost, and reduce. Use advanced computer vision to classify household waste, track carbon offsets, and earn certified rewards for circular practices.
          </p>

          {/* Action CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 pt-2 justify-center">
            <button 
              onClick={onGetStarted}
              className="px-6 py-3.5 bg-[#3E7BB8] hover:bg-emerald-900 text-white rounded-xl font-semibold text-sm sm:text-base transition-all flex items-center justify-center gap-2 group shadow-sm hover:shadow-md cursor-pointer mx-auto"
            >
              Launch Eco Dashboard
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Safe Badges/Assurance */}
          <div className="grid grid-cols-3 gap-8 pt-10 border-t border-slate-100 max-w-lg mx-auto text-center">
            <div>
              <span className="block text-2xl sm:text-3xl font-bold text-[#3E7BB8]">Up to 45%</span>
              <span className="text-xs text-slate-500">Water Preservation</span>
            </div>
            <div>
              <span className="block text-2xl sm:text-3xl font-bold text-[#3E7BB8]">+80%</span>
              <span className="text-xs text-slate-500">Waste Diversion</span>
            </div>
            <div>
              <span className="block text-2xl sm:text-3xl font-bold text-[#3E7BB8]">Real-time</span>
              <span className="text-xs text-slate-500">AI Classification</span>
            </div>
          </div>

        </div>
      </section>

      {/* Primary 3-Column Feature Layout */}
      <section id="features" className="py-20 px-6 max-w-7xl mx-auto border-t border-slate-100">
        <div className="text-center max-w-xl mx-auto mb-16 space-y-3">
          <Badge className="bg-emerald-50 text-[#3E7BB8] border-emerald-100">PLATFORM CORE SERVICES</Badge>
          <h2 className="text-3xl font-bold tracking-tight text-slate-950">Intelligent Waste Diagnostics</h2>
          <p className="text-sm text-slate-500">
            A comprehensive hardware-software mesh meticulously engineered to maximize operational circularity and organic soil health.
          </p>
        </div>

        {/* 3-Column Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {primaryFeatures.map((feat, idx) => (
            <div 
              key={idx} 
              className="p-6 bg-white border border-slate-200/80 rounded-2xl shadow-sm text-left hover:-translate-y-1 transition-all duration-200"
            >
              <div className="p-3 bg-emerald-50/50 rounded-xl w-fit mb-5">
                {feat.icon}
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">{feat.title}</h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-normal">
                {feat.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Secondary Dynamic Features Display */}
      <section className="bg-slate-50/60 border-t border-slate-200/60 py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content Column */}
            <div className="lg:col-span-5 space-y-6 text-left">
              <Badge className="bg-emerald-50 text-emerald-800 border-emerald-100">ORGANIC COMPATIBILITY</Badge>
              <h2 className="text-3xl font-bold text-slate-900 tracking-tight leading-tight">
                Empower Your Community with Circular Economy
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-normal">
                Continuous carbon offset logging, zero-waste checklists, and on-demand pickups of segregated recyclables.
              </p>

              <div className="space-y-4">
                {secondaryFeatures.map((feat, idx) => (
                  <div key={idx} className="flex gap-3">
                    <div className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                      {feat.icon}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{feat.title}</h4>
                      <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{feat.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Graphic/Visual Feature Placeholder */}
            <div className="lg:col-span-7">
              <div className="p-8 bg-white border border-slate-200/80 rounded-2xl shadow-lg space-y-6 text-left relative overflow-hidden">
                <div className="absolute top-0 right-0 w-36 h-36 bg-emerald-50/30 rounded-full blur-2xl" />
                <h3 className="text-lg font-bold text-slate-900">Your Zero-Waste Impact</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Join thousands of citizens scanning daily trash items, composting organic kitchen scraps, and sponsoring verified native forest reforestation projects.
                </p>
                <div className="space-y-3 pt-2">
                  <div className="p-4 bg-emerald-50/30 border border-emerald-100/50 rounded-xl flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-[#3E7BB8] block">Community Composting</span>
                      <span className="text-[10px] text-slate-400">Total organic matter collected</span>
                    </div>
                    <span className="text-lg font-black text-[#3E7BB8]">14,250 kg</span>
                  </div>
                  <div className="p-4 bg-emerald-50/30 border border-emerald-100/50 rounded-xl flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-[#3E7BB8] block">Certified Tree Sponsoring</span>
                      <span className="text-[10px] text-slate-400">Active reforestation offsets</span>
                    </div>
                    <span className="text-lg font-black text-[#3E7BB8]">4,821 Trees</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/60 bg-slate-50/50 py-16 px-6 text-left">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Logo brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#3E7BB8] text-white flex items-center justify-center font-bold text-sm">
                <Sprout className="w-4.5 h-4.5" />
              </div>
              <span className="text-base font-bold tracking-tight text-slate-900">Eco Wise Platform</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed font-normal">
              Smarter waste diagnostics, carbon offset auditing, and localized composting guidance for communities.
            </p>
          </div>

          {/* Links 1 */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Solutions</h4>
            <ul className="space-y-2 text-xs text-slate-600 font-normal">
              <li><a href="#features" className="hover:text-[#3E7BB8] transition">AI Waste Scan</a></li>
              <li><a href="#features" className="hover:text-[#3E7BB8] transition">Composting Coach</a></li>
              <li><a href="#features" className="hover:text-[#3E7BB8] transition">Eco-Rewards</a></li>
            </ul>
          </div>

          {/* Links 2 */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Company</h4>
            <ul className="space-y-2 text-xs text-slate-600 font-normal">
              <li><a href="#features" className="hover:text-[#3E7BB8] transition">About Us</a></li>
              <li><a href="#features" className="hover:text-[#3E7BB8] transition">Sustainability</a></li>
              <li><a href="#features" className="hover:text-[#3E7BB8] transition">Contact</a></li>
            </ul>
          </div>

          {/* Newsletter Box */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Eco Updates</h4>
            <p className="text-xs text-slate-500 leading-relaxed font-normal">
              Receive zero-waste tips, composting guides, and circular economy briefs.
            </p>
            {subSuccess ? (
              <div className="text-xs text-emerald-800 font-semibold bg-emerald-50 p-2.5 rounded-lg border border-emerald-100">
                ✓ Eco Wise updates subscribed successfully!
              </div>
            ) : (
              <div className="flex gap-2">
                <input 
                  type="email" 
                  placeholder="email@ecowise.com" 
                  value={emailSub}
                  onChange={(e) => setEmailSub(e.target.value)}
                  className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs flex-1 text-slate-800 focus:outline-none focus:border-[#3E7BB8]" 
                />
                <Button variant="primary" className="px-3.5 py-2 text-xs rounded-lg bg-[#3E7BB8] hover:bg-emerald-950 text-white" onClick={() => {
                  if (emailSub.includes('@')) setSubSuccess(true);
                }}>
                  Join
                </Button>
              </div>
            )}
          </div>

        </div>

        <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-slate-200/60 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500 font-normal">
          <span>© 2026 Eco Wise. All rights reserved.</span>
          <div className="flex gap-4">
            <a href="#privacy" className="hover:underline">Privacy Policy</a>
            <a href="#terms" className="hover:underline">Terms of Use</a>
          </div>
        </div>
      </footer>

    </div>
  );
};
