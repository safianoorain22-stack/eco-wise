import React, { useState } from 'react';
import { Leaf, Award, Compass, Calculator, Sparkles, Droplet, ArrowUpRight } from 'lucide-react';
import { Card, Badge, Input } from '../UI';
import { Language } from '../../types';
import { Translate, useAutoTranslate } from '../Translate';

interface ReportsProps {
  lang: Language;
}

export const Reports: React.FC<ReportsProps> = ({ lang }) => {
  // Calculator quantities
  const [bottles, setBottles] = useState('10');
  const [cans, setCans] = useState('5');
  const [paper, setPaper] = useState('20');
  const [phones, setPhones] = useState('1');

  // Math conversions (coefficients)
  const numBottles = Number(bottles) || 0;
  const numCans = Number(cans) || 0;
  const numPaper = Number(paper) || 0;
  const numPhones = Number(phones) || 0;

  const totalWaste = (numBottles * 0.05) + (numCans * 0.015) + (numPaper * 0.005) + (numPhones * 0.2);
  const totalWater = (numBottles * 3) + (numCans * 10) + (numPaper * 1) + (numPhones * 500);
  const totalPoints = (numBottles * 15) + (numCans * 25) + (numPaper * 5) + (numPhones * 120);

  // Dynamic translated labels for inputs
  const labelBottles = useAutoTranslate("Recycled Plastic Bottles", lang);
  const labelCans = useAutoTranslate("Recycled Aluminum Cans", lang);
  const labelPaper = useAutoTranslate("Separated Paper Sheets (A4)", lang);
  const labelPhones = useAutoTranslate("Refurbished/Repaired Smartphones", lang);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* Overview Headings */}
      <div className="text-left">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white font-display">
          <Translate lang={lang}>Impact Analytics</Translate>
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          <Translate lang={lang}>Audit carbon conservation metrics, municipal waste-diversion indexes, and organic garden compost returns.</Translate>
        </p>
      </div>

      {/* Visual Progress Dials */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Landfill Deflection Gauge */}
        <Card hoverEffect={false} className="flex flex-col items-center text-center py-8 border border-slate-200 dark:border-slate-800">
          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90">
              <circle cx="72" cy="72" r="60" className="stroke-slate-100 dark:stroke-slate-900 fill-none" strokeWidth="8" />
              <circle 
                cx="72" 
                cy="72" 
                r="60" 
                className="stroke-eco-500 fill-none" 
                strokeWidth="8" 
                strokeDasharray="376.8" 
                strokeDashoffset="75.3" 
                strokeLinecap="round" 
              />
            </svg>
            <div className="absolute flex flex-col">
              <span className="text-2xl font-extrabold text-slate-900 dark:text-white font-display">80%</span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                <Translate lang={lang}>Deflected</Translate>
              </span>
            </div>
          </div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white font-display mt-4">
            <Translate lang={lang}>Landfill Deflection Index</Translate>
          </h4>
          <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
            <Translate lang={lang}>Percent of scanned items completely separated into circular flows instead of trash bins.</Translate>
          </p>
        </Card>

        {/* Sorting Precision Gauge */}
        <Card hoverEffect={false} className="flex flex-col items-center text-center py-8 border border-slate-200 dark:border-slate-800">
          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90">
              <circle cx="72" cy="72" r="60" className="stroke-slate-100 dark:stroke-slate-900 fill-none" strokeWidth="8" />
              <circle 
                cx="72" 
                cy="72" 
                r="60" 
                className="stroke-amber-500 fill-none" 
                strokeWidth="8" 
                strokeDasharray="376.8" 
                strokeDashoffset="18.8" 
                strokeLinecap="round" 
              />
            </svg>
            <div className="absolute flex flex-col">
              <span className="text-2xl font-extrabold text-slate-900 dark:text-white font-display">95%</span>
              <span className="text-[10px] text-amber-500 font-bold uppercase tracking-wider">
                <Translate lang={lang}>Precision</Translate>
              </span>
            </div>
          </div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white font-display mt-4">
            <Translate lang={lang}>AI Sorting Precision</Translate>
          </h4>
          <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
            <Translate lang={lang}>Average correctness score when segregating metals, plastics, and household composts.</Translate>
          </p>
        </Card>

        {/* Annual Water targets */}
        <Card hoverEffect={false} className="flex flex-col items-center text-center py-8 border border-slate-200 dark:border-slate-800">
          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90">
              <circle cx="72" cy="72" r="60" className="stroke-slate-100 dark:stroke-slate-900 fill-none" strokeWidth="8" />
              <circle 
                cx="72" 
                cy="72" 
                r="60" 
                className="stroke-sky-500 fill-none" 
                strokeWidth="8" 
                strokeDasharray="376.8" 
                strokeDashoffset="143" 
                strokeLinecap="round" 
              />
            </svg>
            <div className="absolute flex flex-col">
              <span className="text-2xl font-extrabold text-slate-900 dark:text-white font-display">62%</span>
              <span className="text-[10px] text-sky-500 font-bold uppercase tracking-wider">
                <Translate lang={lang}>Goal Met</Translate>
              </span>
            </div>
          </div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white font-display mt-4">
            <Translate lang={lang}>Annual Water Target</Translate>
          </h4>
          <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
            <Translate lang={lang}>Overall target to conserve 10,000 Liters of fresh water through circular waste actions before June 2027.</Translate>
          </p>
        </Card>

      </div>

      {/* Calculator Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Dynamic Calculator Inputs */}
        <div className="lg:col-span-5 text-left space-y-4">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-eco-600" />
            <h4 className="text-base font-bold text-slate-900 dark:text-white font-display">
              <Translate lang={lang}>Simulated Savings Estimator</Translate>
            </h4>
          </div>

          <Card hoverEffect={false}>
            <div className="space-y-4">
              <Input 
                label={labelBottles} 
                type="number"
                value={bottles}
                onChange={(e) => setBottles(e.target.value)}
                min="0"
              />
              <Input 
                label={labelCans} 
                type="number"
                value={cans}
                onChange={(e) => setCans(e.target.value)}
                min="0"
              />
              <Input 
                label={labelPaper} 
                type="number"
                value={paper}
                onChange={(e) => setPaper(e.target.value)}
                min="0"
              />
              <Input 
                label={labelPhones} 
                type="number"
                value={phones}
                onChange={(e) => setPhones(e.target.value)}
                min="0"
              />
            </div>
          </Card>
        </div>

        {/* Dynamic Calculator Results */}
        <div className="lg:col-span-7 text-left flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-1.5">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <Translate lang={lang}>Simulated Ecological Impact</Translate>
            </h4>
            
            <Card hoverEffect={false} className="bg-white border border-slate-200 text-slate-800 min-h-[220px] flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 w-48 h-48 bg-eco-500/5 rounded-full blur-2xl pointer-events-none" />
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold flex items-center gap-1.5">
                    <Leaf className="w-3.5 h-3.5 text-eco-600" /> <Translate lang={lang}>Landfill Waste Diverted</Translate>
                  </span>
                  <div className="text-3xl sm:text-4xl font-extrabold font-display font-mono text-eco-600">
                    {totalWaste.toFixed(3)} kg
                  </div>
                  <p className="text-[10px] text-slate-500 font-light leading-normal">
                    <Translate lang={lang}>Prevents physical garbage accumulation in landfills and oceans.</Translate>
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold flex items-center gap-1.5">
                    <Droplet className="w-3.5 h-3.5 text-sky-600" /> <Translate lang={lang}>Pure Water Conserved</Translate>
                  </span>
                  <div className="text-3xl sm:text-4xl font-extrabold font-display font-mono text-sky-600">
                    {totalWater.toLocaleString()} L
                  </div>
                  <p className="text-[10px] text-slate-500 font-light leading-normal">
                    <Translate lang={lang}>Conserves water resources otherwise consumed during raw extraction.</Translate>
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600 font-mono">
                <span><Translate lang={lang}>Equivalent Eco Points Awarded:</Translate></span>
                <strong className="text-sm text-eco-600">+{totalPoints} XP</strong>
              </div>
            </Card>
          </div>

          {/* Educational Note */}
          <p className="text-[10px] text-slate-400 leading-normal mt-4">
            <Translate lang={lang}>Emissions and water multipliers are calibrated off the EPA (Environmental Protection Agency) WARM standards and localized resource consumption indexes.</Translate>
          </p>
        </div>

      </div>

    </div>
  );
};
