import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Leaf, Award, Calendar, ChevronRight, TrendingUp, Sparkles, ArrowUpRight, 
  Map, Activity, Send, Truck, BookOpen, Clock
} from 'lucide-react';
import { Card, Badge } from '../UI';
import { WasteItem, Language } from '../../types';
import { Translate, useAutoTranslate } from '../Translate';

interface OverviewProps {
  onNavigate: (tab: any) => void;
  lang: Language;
  t: (key: string) => string;
}

export const Overview: React.FC<OverviewProps> = ({ onNavigate, lang, t }) => {
  const [xp, setXp] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('eco_user_xp');
      return saved ? Number(saved) : 2240;
    } catch {
      return 2240;
    }
  });

  const [hoveredDataPoint, setHoveredDataPoint] = useState<number | null>(null);
  const [aiQuestion, setAiQuestion] = useState('');

  useEffect(() => {
    const handleStorage = () => {
      try {
        const saved = localStorage.getItem('eco_user_xp');
        if (saved) setXp(Number(saved));
      } catch {}
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const recentItems: WasteItem[] = [
    { id: '1', name: 'MacBook Pro 2015', category: 'Electronic Waste', action: 'repair', pointsEarned: 150, date: 'June 28, 2026' },
    { id: '2', name: 'Cotton T-Shirt', category: 'Textile Waste', action: 'donate', pointsEarned: 50, date: 'June 25, 2026' },
    { id: '3', name: 'Glass Milk Bottle', category: 'Glass Waste', action: 'recycle', pointsEarned: 10, date: 'June 24, 2026' },
    { id: '4', name: 'Organic Banana Peels', category: 'Food Waste', action: 'compost', pointsEarned: 15, date: 'June 22, 2026' },
  ];

  const getActionColor = (action: string) => {
    switch (action) {
      case 'reuse': return 'info';
      case 'repair': return 'warning';
      case 'donate': return 'success';
      case 'sell': return 'success';
      case 'recycle': return 'info';
      case 'compost': return 'success';
      default: return 'neutral';
    }
  };

  const weeklyEmissionsSaved = [45, 52, 49, 63, 58, 74, 82];
  const chartDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const aiPlaceholder = useAutoTranslate("Ask about paper composting...", lang);

  return (
    <div className="space-y-6 pb-10 text-gray-900 dark:text-gray-100 text-left">
      
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-950/30 px-2.5 py-1 rounded">
            <Translate lang={lang}>Circular Economy Platform</Translate>
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 dark:text-white mt-1.5">
            {t('welcomeBack')}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
            <Translate lang={lang}>District 4 Ecological Portal. Real-time circular integration system tracking municipal waste diversion, recycling precision, and direct community exchanges.</Translate>
          </p>
        </div>
        
        {/* Real-time System status badge */}
        <div className="flex items-center gap-2.5 bg-white border border-slate-200 p-3 rounded-xl shadow-xs self-start md:self-auto text-gray-900">
          <span className="relative flex h-2 w-2">
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600 animate-pulse"></span>
          </span>
          <div>
            <div className="text-[9px] font-bold text-slate-450 uppercase tracking-wider">
              <Translate lang={lang}>Platform State</Translate>
            </div>
            <div className="text-xs font-bold text-slate-800">
              <Translate lang={lang}>Active & Sync'd</Translate>
            </div>
          </div>
        </div>
      </div>

      {/* Dual Layout Main Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Welcome Callout Card */}
        <div className="lg:col-span-8 rounded-xl bg-green-50 dark:bg-slate-850 p-6 sm:p-8 border border-green-200 dark:border-slate-800 flex flex-col justify-between">
          <div className="space-y-3">
            <Badge variant="success">
              <Translate lang={lang}>Active Circular District</Translate>
            </Badge>
            <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white leading-tight">
              <Translate lang={lang}>You're in the top 8% of waste diversion guardians</Translate>
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm leading-relaxed max-w-xl">
              <Translate lang={lang}>Log items with the high-resolution AI scanner to evaluate materials instantly, dispatch municipal collectors, or list spare parts for neighboring repair nodes.</Translate>
            </p>
          </div>

          <div className="flex flex-wrap gap-3 mt-6">
            <button 
              onClick={() => onNavigate('scanner')}
              className="inline-flex items-center justify-center px-4 py-2 bg-[#3E7BB8] hover:bg-emerald-900 text-white font-bold rounded-lg text-xs transition duration-150 cursor-pointer shadow-sm"
            >
              <Translate lang={lang}>Launch AI Scanner</Translate>
            </button>
          </div>
        </div>

        {/* Circular Eco Score Panel */}
        <div className="lg:col-span-4 rounded-xl bg-white border border-slate-200 p-6 flex flex-col justify-between shadow-xs text-gray-900">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              <Translate lang={lang}>Eco Score Index</Translate>
            </span>
            <span className="text-xs font-bold text-emerald-850 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-100">84 / 100</span>
          </div>

          <div className="flex items-center justify-center py-4 relative">
            <svg className="w-28 h-28 -rotate-90">
              <circle cx="56" cy="56" r="44" className="stroke-gray-100 dark:stroke-slate-800 fill-none" strokeWidth="8" />
              <motion.circle 
                cx="56" 
                cy="56" 
                r="44" 
                className="stroke-green-600 fill-none" 
                strokeWidth="8" 
                strokeDasharray="276" 
                initial={{ strokeDashoffset: 276 }}
                animate={{ strokeDashoffset: 276 - (276 * 0.84) }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                strokeLinecap="round" 
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-bold text-gray-900">84%</span>
              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                <Translate lang={lang}>Optimal</Translate>
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-[10px] text-slate-450 font-bold uppercase tracking-wider">
              <Translate lang={lang}>Plastic Waste Diverted</Translate>
            </div>
            <p className="text-xs text-slate-600 leading-normal">
              <Translate lang={lang}>Your actions kept</Translate> <strong className="text-[#3E7BB8] font-bold">48.5 kg</strong> <Translate lang={lang}>of plastic waste out of marine ecosystems since last quarter.</Translate>
            </p>
          </div>
        </div>
      </div>

      {/* Stats Counters Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Plastic Reduced */}
        <Card className="flex flex-col justify-between border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 rounded-xl hover:border-green-600/30 transition duration-150 cursor-pointer text-left" hoverEffect={false}>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">{t('plasticReduced')}</span>
              <div className="p-2 bg-green-50 dark:bg-green-950/30 text-green-600 dark:text-green-400 rounded-lg">
                <Leaf className="w-4 h-4" />
              </div>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white mt-1">48.5 kg</h2>
          </div>
          <p className="text-xs text-green-600 dark:text-green-400 font-medium flex items-center gap-1 mt-3">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>+8.4% <Translate lang={lang}>this week</Translate></span>
          </p>
        </Card>

        {/* Green Points */}
        <Card className="flex flex-col justify-between border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 rounded-xl hover:border-green-600/30 transition duration-150 cursor-pointer text-left" hoverEffect={false}>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">{t('greenPoints')}</span>
              <div className="p-2 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 rounded-lg">
                <Award className="w-4 h-4" />
              </div>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white mt-1">{xp.toLocaleString()} XP</h2>
          </div>
          <p className="text-xs text-amber-600 dark:text-amber-455 font-medium flex items-center gap-1 mt-3">
            <Award className="w-3.5 h-3.5" />
            <span><Translate lang={lang}>Level 4 Green Guardian</Translate></span>
          </p>
        </Card>

        {/* Trees Saved */}
        <Card className="flex flex-col justify-between border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 rounded-xl hover:border-green-600/30 transition duration-150 cursor-pointer text-left" hoverEffect={false}>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">{t('treesSaved')}</span>
              <div className="p-2 bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 rounded-lg">
                <Leaf className="w-4 h-4" />
              </div>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white mt-1">6.2 Trees</h2>
          </div>
          <p className="text-xs text-blue-600 dark:text-blue-450 font-medium flex items-center gap-1 mt-3">
            <TrendingUp className="w-3.5 h-3.5" />
            <span><Translate lang={lang}>Carbon absorption equivalent</Translate></span>
          </p>
        </Card>

        {/* Waste Recycled */}
        <Card className="flex flex-col justify-between border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 rounded-xl hover:border-green-600/30 transition duration-150 cursor-pointer text-left" hoverEffect={false}>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">{t('wasteRecycled')}</span>
              <div className="p-2 bg-purple-50 dark:bg-purple-950/30 text-purple-600 dark:text-purple-400 rounded-lg">
                <Calendar className="w-4 h-4" />
              </div>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white mt-1">18 Items</h2>
          </div>
          <p className="text-xs text-purple-600 dark:text-purple-400 font-medium flex items-center gap-1 mt-3">
            <ChevronRight className="w-3.5 h-3.5" />
            <span><Translate lang={lang}>98.2% accuracy score</Translate></span>
          </p>
        </Card>

      </div>

      {/* Quick Actions Hub */}
      <div className="space-y-3">
        <h3 className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
          <Translate lang={lang}>Quick Portal Operations</Translate>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button 
            onClick={() => onNavigate('scanner')}
            className="flex flex-col items-center text-center p-5 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 hover:border-green-600/30 hover:bg-green-50/20 dark:hover:bg-slate-800/30 rounded-xl transition duration-150 shadow-xs cursor-pointer"
          >
            <div className="w-10 h-10 rounded bg-green-50 dark:bg-green-950/30 text-green-600 dark:text-green-400 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-gray-900 dark:text-white mt-3">
              <Translate lang={lang}>Scan New Item</Translate>
            </span>
            <span className="text-[10px] text-gray-400 mt-0.5">
              <Translate lang={lang}>Analyze with Gemini</Translate>
            </span>
          </button>

          <button 
            onClick={() => onNavigate('assistant')}
            className="flex flex-col items-center text-center p-5 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 hover:border-green-600/30 hover:bg-green-50/20 dark:hover:bg-slate-800/30 rounded-xl transition duration-150 shadow-xs cursor-pointer"
          >
            <div className="w-10 h-10 rounded bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Send className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-gray-900 dark:text-white mt-3">
              <Translate lang={lang}>Ask Assistant</Translate>
            </span>
            <span className="text-[10px] text-gray-400 mt-0.5">
              <Translate lang={lang}>Instant Composting Help</Translate>
            </span>
          </button>

          <button 
            onClick={() => onNavigate('pickup')}
            className="flex flex-col items-center text-center p-5 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 hover:border-green-600/30 hover:bg-green-50/20 dark:hover:bg-slate-800/30 rounded-xl transition duration-150 shadow-xs cursor-pointer"
          >
            <div className="w-10 h-10 rounded bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Truck className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-gray-900 dark:text-white mt-3">
              <Translate lang={lang}>Request Pickup</Translate>
            </span>
            <span className="text-[10px] text-gray-400 mt-0.5">
              <Translate lang={lang}>E-Waste & Electronics</Translate>
            </span>
          </button>
        </div>
      </div>

      {/* Middle Grid: Items Recycled chart */}
      <div className="grid grid-cols-1 gap-6">
        
        {/* Impact Analytics Chart */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4.5 h-4.5 text-blue-600" />
                <h4 className="text-sm font-bold text-gray-900 dark:text-white">
                  <Translate lang={lang}>Weekly Items Recycled</Translate>
                </h4>
              </div>
              <button 
                onClick={() => onNavigate('reports')}
                className="text-[10px] font-bold text-green-600 uppercase tracking-wider hover:underline flex items-center gap-0.5"
              >
                <span><Translate lang={lang}>Full Audit</Translate></span>
                <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              <Translate lang={lang}>Audit progress of aggregate household waste prevention. Hover columns to view precision metrics.</Translate>
            </p>
          </div>

          {/* Minimalist SVG Bar Chart */}
          <div className="my-6 h-48 relative flex items-end justify-between px-3 pt-6 border-b border-gray-100 dark:border-slate-800">
            {weeklyEmissionsSaved.map((val, idx) => {
              const barHeightPercent = `${(val / 90) * 100}%`;
              const isHovered = hoveredDataPoint === idx;
              return (
                <div 
                  key={idx} 
                  className="flex flex-col items-center flex-1"
                  onMouseEnter={() => setHoveredDataPoint(idx)}
                  onMouseLeave={() => setHoveredDataPoint(null)}
                >
                  {isHovered && (
                    <div className="absolute top-0 bg-gray-900 dark:bg-white dark:text-gray-950 text-white text-[9px] font-mono px-2 py-0.5 rounded shadow-xs z-10">
                      {val} <Translate lang={lang}>Items Recycled</Translate>
                    </div>
                  )}
                  <div className="w-6 sm:w-7 relative rounded-t overflow-hidden cursor-pointer" style={{ height: barHeightPercent }}>
                    <div className={`absolute inset-0 transition-all ${isHovered ? 'bg-green-600' : 'bg-green-600/30 dark:bg-green-600/20'}`} />
                  </div>
                  <span className="text-[10px] font-medium text-gray-400 mt-2 font-mono">{chartDays[idx]}</span>
                </div>
              );
            })}
          </div>

          <div className="bg-slate-50 p-3 rounded-lg flex items-start gap-2.5 border border-gray-150">
            <Sparkles className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
            <p className="text-[11px] text-gray-500 leading-relaxed">
              <Translate lang={lang}>Weekly benchmark targets met. Composting yields contributed to a 14.2% recycling diversion spike on Friday.</Translate>
            </p>
          </div>
        </div>

      </div>

      {/* Bento Grid: Recent Activity, AI Prompt, Marketplace & Challenge */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Recent Circular Logs (Table) */}
        <div className="lg:col-span-8 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-4.5 h-4.5 text-green-600" />
              <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                <Translate lang={lang}>Recent Circular Logs</Translate>
              </h3>
            </div>
            <button 
              onClick={() => onNavigate('reports')} 
              className="text-xs font-semibold text-green-600 dark:text-green-400 hover:underline flex items-center gap-1"
            >
              <span><Translate lang={lang}>View All Logs</Translate></span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <Card className="p-0 overflow-hidden border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 text-gray-500 font-semibold text-[10px] uppercase tracking-wider">
                    <th className="px-6 py-3"><Translate lang={lang}>Item Name</Translate></th>
                    <th className="px-4 py-3"><Translate lang={lang}>Category</Translate></th>
                    <th className="px-4 py-3"><Translate lang={lang}>Action</Translate></th>
                    <th className="px-6 py-3 text-right"><Translate lang={lang}>XP Points</Translate></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                  {recentItems.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-slate-850 transition-colors">
                      <td className="px-6 py-3">
                        <div className="font-semibold text-gray-900 dark:text-white">
                          <Translate lang={lang}>{item.name}</Translate>
                        </div>
                        <div className="text-[10px] text-gray-400 mt-0.5 font-mono">{item.date}</div>
                      </td>
                      <td className="px-4 py-3 text-gray-500 dark:text-gray-400 text-xs">
                        <Translate lang={lang}>{item.category}</Translate>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={getActionColor(item.action)}>
                          <Translate lang={lang}>{item.action}</Translate>
                        </Badge>
                      </td>
                      <td className="px-6 py-3 text-right font-mono font-bold text-amber-600 dark:text-amber-455 text-xs">
                        +{item.pointsEarned} XP
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* AI Assistant Quick Interaction */}
        <div className="lg:col-span-4 space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4.5 h-4.5 text-amber-500" />
                <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                  <Translate lang={lang}>AI Assistant Prompt</Translate>
                </h3>
              </div>
              <Badge variant="info">Gemini-3.5</Badge>
            </div>

            <Card className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 flex flex-col justify-between p-5 min-h-[220px]">
              <div>
                <span className="text-[9px] font-bold uppercase tracking-wider text-green-600 dark:text-green-400">
                  <Translate lang={lang}>Circular AI Node</Translate>
                </span>
                <h4 className="text-xs font-bold text-gray-900 dark:text-white mt-1">
                  <Translate lang={lang}>Stuck on Composting rules?</Translate>
                </h4>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                  <Translate lang={lang}>Our advanced AI model explains material segregation, electronic repairs, or recycling criteria with precise localized guidelines.</Translate>
                </p>

                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (aiQuestion.trim()) {
                      onNavigate('assistant');
                    }
                  }} 
                  className="mt-4 flex gap-2"
                >
                  <input 
                    type="text" 
                    placeholder={aiPlaceholder}
                    value={aiQuestion}
                    onChange={(e) => setAiQuestion(e.target.value)}
                    className="flex-1 px-3 py-2 bg-gray-50 dark:bg-slate-950 text-xs border border-gray-200 dark:border-slate-800 rounded focus:outline-none focus:ring-1 focus:ring-green-600"
                  />
                  <button 
                    type="submit"
                    className="p-2 bg-green-600 hover:bg-green-700 text-white rounded transition cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>

              <div className="pt-4 border-t border-gray-100 dark:border-slate-800">
                <span className="text-[9px] font-bold text-gray-450 uppercase block mb-1.5">
                  <Translate lang={lang}>Common Queries</Translate>
                </span>
                <div className="flex flex-wrap gap-1.5 text-[9px] text-gray-500">
                  <button 
                    onClick={() => { setAiQuestion('How to recycle glass jar?'); onNavigate('assistant'); }}
                    className="px-2 py-1 bg-gray-50 dark:bg-slate-800 rounded hover:bg-green-500/10 hover:text-green-600 transition"
                  >
                    <Translate lang={lang}>Glass recycling?</Translate>
                  </button>
                  <button 
                    onClick={() => { setAiQuestion('Is organic banana skin compostable?'); onNavigate('assistant'); }}
                    className="px-2 py-1 bg-gray-50 dark:bg-slate-800 rounded hover:bg-green-500/10 hover:text-green-600 transition"
                  >
                    <Translate lang={lang}>Banana skins?</Translate>
                  </button>
                </div>
              </div>
            </Card>
          </div>
        </div>

      </div>

      {/* Extra Row: Marketplace Preview & Active District Challenge */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
        
        {/* Marketplace Preview */}
        <Card className="border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between p-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                <Translate lang={lang}>Circular Marketplace</Translate>
              </span>
              <button 
                onClick={() => onNavigate('marketplace')}
                className="text-xs text-green-600 font-bold hover:underline flex items-center gap-0.5"
              >
                <span><Translate lang={lang}>Browse Bazaar</Translate></span>
                <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>
            <h4 className="text-sm font-bold text-gray-900 dark:text-white mt-2">
              <Translate lang={lang}>Trending Spare Materials Nearby</Translate>
            </h4>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              <Translate lang={lang}>Give discardable assets a second lease of life. Check items list available for repair or reuse in your locality.</Translate>
            </p>

            <div className="space-y-3 mt-4">
              <div className="flex items-center justify-between p-2.5 bg-gray-50 border border-gray-150 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-green-50 flex items-center justify-center text-green-600 font-bold text-xs">
                    <Translate lang={lang}>Chair</Translate>
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-gray-900 dark:text-white">
                      <Translate lang={lang}>Vintage Oak Chair</Translate>
                    </h5>
                    <span className="text-[10px] text-gray-400">
                      <Translate lang={lang}>Needs seat cushioning · 0.8 km away</Translate>
                    </span>
                  </div>
                </div>
                <Badge variant="success">
                  <Translate lang={lang}>Free Claim</Translate>
                </Badge>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-gray-50 border border-gray-150 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-xs">
                    <Translate lang={lang}>Tote</Translate>
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-gray-900 dark:text-white">
                      <Translate lang={lang}>Eco Cotton Tote Bag</Translate>
                    </h5>
                    <span className="text-[10px] text-gray-400">
                      <Translate lang={lang}>Brand new from surplus · 2.1 km away</Translate>
                    </span>
                  </div>
                </div>
                <span className="text-xs font-bold text-green-600 font-mono">15 XP</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Active District Challenge Card */}
        <Card className="border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between p-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                <Translate lang={lang}>Ongoing Challenge</Translate>
              </span>
              <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded">
                5 <Translate lang={lang}>Days Left</Translate>
              </span>
            </div>
            <h4 className="text-sm font-bold text-gray-900 dark:text-white mt-2">
              <Translate lang={lang}>Plastic Detox Challenge</Translate>
            </h4>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
              <Translate lang={lang}>Refuse disposable packaging and log at least 5 plastics for direct local high-density recycling.</Translate>
            </p>

            <div className="mt-5 space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-gray-500"><Translate lang={lang}>Your Progress</Translate></span>
                <span className="text-green-600"><Translate lang={lang}>3 of 5 pieces</Translate></span>
              </div>
              <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                <div className="bg-green-600 h-full rounded-full" style={{ width: '60%' }} />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 mt-6 pt-4 border-t border-gray-100">
            <span className="text-xs text-gray-500 font-mono">
              <Translate lang={lang}>Reward:</Translate> <strong className="text-amber-500 font-bold">+250 XP</strong>
            </span>
            <button 
              onClick={() => onNavigate('community')}
              className="inline-flex items-center justify-center px-3.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold rounded text-xs transition cursor-pointer"
            >
              <Translate lang={lang}>View Challenge Group</Translate>
            </button>
          </div>
        </Card>

      </div>

    </div>
  );
};
