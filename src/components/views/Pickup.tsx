import React, { useState, useEffect, useRef } from 'react';
import { 
  Calendar, MapPin, Truck, AlertTriangle, CheckCircle2, ChevronRight, 
  Clock, Map as MapIcon, Compass, Sparkles, RefreshCw, Key
} from 'lucide-react';
import { Card, Button, Badge, Input } from '../UI';
import { APIProvider, Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import { Language } from '../../types';
import { Translate, useAutoTranslate } from '../Translate';

interface Booking {
  id: string;
  date: string;
  timeSlot: string;
  categories: string[];
  address: string;
  status: 'pending' | 'dispatched' | 'completed';
}

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';

const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

interface PickupProps {
  lang: Language;
}

export const Pickup: React.FC<PickupProps> = ({ lang }) => {
  const [bookings, setBookings] = useState<Booking[]>([
    { id: 'b1', date: '2026-07-04', timeSlot: '09:00 AM - 12:00 PM', categories: ['Electronic Waste'], address: 'Flat 402, Green Meadows, Mumbai', status: 'pending' },
    { id: 'b2', date: '2026-06-20', timeSlot: '02:00 PM - 05:00 PM', categories: ['Hazardous Waste', 'Textile Waste'], address: 'Flat 402, Green Meadows, Mumbai', status: 'completed' }
  ]);

  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('09:00 AM - 12:00 PM');
  const [address, setAddress] = useState('Flat 402, Green Meadows, Mumbai');
  const [selectedCats, setSelectedCats] = useState<string[]>([]);
  const [bookedSuccess, setBookedSuccess] = useState(false);

  // Map state
  const [truckLoc, setTruckLoc] = useState({ lat: 19.1200, lng: 72.8800 }); // Green Plaza Depot
  const [userLoc, setUserLoc] = useState({ lat: 19.0760, lng: 72.8777 }); // Mumbai Center
  const [isSimulating, setIsSimulating] = useState(false);
  const [simMessage, setSimMessage] = useState('Truck #09 is waiting at Green Plaza Depot');
  const [mapAuthError, setMapAuthError] = useState(false);
  const simInterval = useRef<NodeJS.Timeout | null>(null);

  const categories = [
    'Household Segregates',
    'Electronic Waste',
    'Medical Waste',
    'Hazardous / Paint Waste',
    'Garden & Landscaping Compost',
    'Textile Surplus'
  ];

  // Auto-translate values for inputs and simulation statuses
  const addressLabel = useAutoTranslate("Pickup Address", lang);
  const translatedSimMessage = useAutoTranslate(simMessage, lang);

  const handleCatToggle = (cat: string) => {
    setSelectedCats(prev => 
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || selectedCats.length === 0 || !address) return;

    const newBooking: Booking = {
      id: `b-${Date.now()}`,
      date,
      timeSlot,
      categories: selectedCats,
      address,
      status: 'pending'
    };

    setBookings(prev => [newBooking, ...prev]);
    setBookedSuccess(true);
    
    // Move truck simulation initial state
    setSimMessage('Truck #09 is scheduled to route to your address!');

    setTimeout(() => {
      setBookedSuccess(false);
      setDate('');
      setSelectedCats([]);
    }, 2000);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending': return <Badge variant="warning"><Translate lang={lang}>Scheduled</Translate></Badge>;
      case 'dispatched': return <Badge variant="info"><Translate lang={lang}>Dispatched</Translate></Badge>;
      case 'completed': return <Badge variant="success"><Translate lang={lang}>Completed</Translate></Badge>;
      default: return null;
    }
  };

  // Dispatch Truck animation
  const startSimulation = () => {
    if (isSimulating) return;
    setIsSimulating(true);
    setSimMessage('Truck #09 is dispatched and navigating to your address...');
    
    let step = 0;
    const maxSteps = 15;
    const startLat = 19.1200;
    const startLng = 72.8800;
    const targetLat = 19.0760;
    const targetLng = 72.8777;

    if (simInterval.current) clearInterval(simInterval.current);

    simInterval.current = setInterval(() => {
      step++;
      const ratio = step / maxSteps;
      const currentLat = startLat + (targetLat - startLat) * ratio;
      const currentLng = startLng + (targetLng - startLng) * ratio;
      
      setTruckLoc({ lat: currentLat, lng: currentLng });

      if (step >= maxSteps) {
        if (simInterval.current) clearInterval(simInterval.current);
        setIsSimulating(false);
        setSimMessage('Truck #09 has arrived at Flat 402, Green Meadows! Waste loaded.');
        
        // Update first booking status to completed
        setBookings(prev => 
          prev.map((b, i) => i === 0 ? { ...b, status: 'completed' } : b)
        );
      }
    }, 800);
  };

  const resetSimulation = () => {
    if (simInterval.current) clearInterval(simInterval.current);
    setIsSimulating(false);
    setTruckLoc({ lat: 19.1200, lng: 72.8800 });
    setSimMessage('Truck #09 is waiting at Green Plaza Depot');
  };

  useEffect(() => {
    (window as any).gm_authFailure = () => {
      setMapAuthError(true);
    };
    return () => {
      if (simInterval.current) clearInterval(simInterval.current);
      (window as any).gm_authFailure = null;
    };
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Header section */}
      <div className="text-left">
        <span className="text-[10px] font-bold uppercase tracking-wider text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-950/30 px-2.5 py-1 rounded">
          <Translate lang={lang}>Fleet Routing & GPS Sync</Translate>
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 dark:text-white mt-1.5 font-display">
          <Translate lang={lang}>Smart Pickup Dispatch</Translate>
        </h2>
        <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm mt-1 max-w-3xl leading-relaxed">
          <Translate lang={lang}>Request specialized curbside circular logging for electronics, chemicals, composts, and high-volume recyclables. Use the interactive live map to coordinate real-time collection.</Translate>
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Column 1: Scheduling Form */}
        <div className="lg:col-span-4 text-left space-y-4">
          <Card hoverEffect={false} className="border border-slate-200 dark:border-slate-800 p-5 rounded-xl bg-white dark:bg-slate-900">
            <h4 className="text-sm font-bold text-gray-900 dark:text-white font-display mb-3">
              <Translate lang={lang}>Schedule Curbside Service</Translate>
            </h4>
            {bookedSuccess ? (
              <div className="py-12 text-center flex flex-col items-center justify-center">
                <div className="p-3.5 bg-eco-500/10 text-eco-600 rounded-full mb-4 animate-bounce">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white font-display">
                  <Translate lang={lang}>Smart Pickup Scheduled!</Translate>
                </h4>
                <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
                  <Translate lang={lang}>A localized EcoWise collection vehicle has reserved your date. Place segregated items outside by 8:00 AM on your pickup morning.</Translate>
                </p>
              </div>
            ) : (
              <form onSubmit={handleSchedule} className="space-y-4">
                
                {/* Category selectors */}
                <div className="w-full">
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 mb-2 uppercase tracking-wider">
                    <Translate lang={lang}>Select Material Types to Discard</Translate>
                  </label>
                  <div className="grid grid-cols-1 gap-1.5 max-h-36 overflow-y-auto pr-1">
                    {categories.map((cat) => {
                      const isSelected = selectedCats.includes(cat);
                      return (
                        <button
                          type="button"
                          key={cat}
                          onClick={() => handleCatToggle(cat)}
                          className={`w-full px-3 py-1.5 text-left text-xs font-medium rounded-lg border transition cursor-pointer flex justify-between items-center
                            ${isSelected 
                              ? 'border-green-500 bg-green-50 dark:bg-green-950/20 text-green-600 dark:text-green-400' 
                              : 'border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/10'}`}
                        >
                          <span><Translate lang={lang}>{cat}</Translate></span>
                          {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Date & timeslot */}
                <div className="space-y-3">
                  <div className="w-full text-left">
                    <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 mb-1 uppercase tracking-wider">
                      <Translate lang={lang}>Pickup Date</Translate>
                    </label>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      required
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-green-500 text-slate-900 dark:text-slate-100"
                    />
                  </div>

                  <div className="w-full text-left">
                    <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 mb-1 uppercase tracking-wider">
                      <Translate lang={lang}>Preferred Time Slot</Translate>
                    </label>
                    <select
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-green-500 text-slate-900 dark:text-slate-100 cursor-pointer"
                    >
                      <option value="09:00 AM - 12:00 PM">09:00 AM - 12:00 PM</option>
                      <option value="12:00 PM - 03:00 PM">12:00 PM - 03:00 PM</option>
                      <option value="03:00 PM - 06:00 PM">03:00 PM - 06:00 PM</option>
                    </select>
                  </div>
                </div>

                {/* Pickup location */}
                <Input
                  label={addressLabel}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  icon={<MapPin className="w-4 h-4 text-slate-450" />}
                  required
                />

                {/* Disclaimer */}
                <div className="p-3 bg-amber-500/5 rounded-lg border border-amber-500/10 text-[10px] text-amber-800 dark:text-amber-400 flex items-start gap-2 text-left">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                  <p className="leading-relaxed font-light">
                    <strong><Translate lang={lang}>Notice:</Translate></strong> <Translate lang={lang}>Ensure paint cans, chemicals, and alkaline batteries are placed in cardboard containers.</Translate>
                  </p>
                </div>

                <Button type="submit" variant="primary" className="w-full text-xs py-2 bg-green-600 hover:bg-green-700 text-white" icon={<Truck className="w-4 h-4" />}>
                  <Translate lang={lang}>Schedule Smart Pickup</Translate>
                </Button>

              </form>
            )}
          </Card>
        </div>

        {/* Column 2: Live Dispatch Map */}
        <div className="lg:col-span-5 text-left space-y-4">
          <Card hoverEffect={false} className="border border-slate-200 dark:border-slate-800 p-5 rounded-xl bg-white dark:bg-slate-900 flex flex-col h-full justify-between min-h-[460px]">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-bold text-gray-900 dark:text-white font-display flex items-center gap-1.5">
                  <MapIcon className="w-4 h-4 text-green-600" /> <Translate lang={lang}>Live GPS Dispatch</Translate>
                </h4>
                <Badge variant={isSimulating ? 'info' : 'success'}>
                  {isSimulating ? <Translate lang={lang}>Route Active</Translate> : <Translate lang={lang}>Synced</Translate>}
                </Badge>
              </div>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 mb-4">
                <Translate lang={lang}>Track collection vehicles and nearby depots on Google Maps.</Translate>
              </p>
            </div>

            {/* Google Map Container */}
            <div className="w-full grow bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl relative overflow-hidden min-h-[240px] flex items-center justify-center">
              {hasValidKey && !mapAuthError ? (
                <APIProvider apiKey={API_KEY} version="weekly">
                  <Map
                    defaultCenter={{ lat: 19.0980, lng: 72.8790 }}
                    defaultZoom={11.8}
                    mapId="DEMO_MAP_ID"
                    internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                    style={{ width: '100%', height: '100%' }}
                    onDblclick={(e) => {
                      if (e.detail.latLng) {
                        setUserLoc(e.detail.latLng);
                      }
                    }}
                  >
                    {/* User Pickup Location */}
                    <AdvancedMarker position={userLoc} title="My Pickup Location">
                      <Pin background="#ea4335" glyphColor="#fff" scale={1.1} />
                    </AdvancedMarker>

                    {/* Dispatch Truck */}
                    <AdvancedMarker position={truckLoc} title="EcoWise Dispatch Truck #09">
                      <Pin background="#f9ab00" glyphColor="#fff" scale={1.2}>
                        <span className="text-[10px]">🚚</span>
                      </Pin>
                    </AdvancedMarker>

                    {/* Green Plaza Depot */}
                    <AdvancedMarker position={{ lat: 19.1200, lng: 72.8800 }} title="Green Plaza Depot">
                      <Pin background="#16a34a" glyphColor="#fff">
                        <span className="text-[8px]">🏢</span>
                      </Pin>
                    </AdvancedMarker>
                  </Map>
                </APIProvider>
              ) : mapAuthError ? (
                /* Google Maps API Activation Error (ApiNotActivatedMapError) handling */
                <div className="p-6 text-center max-w-sm space-y-4">
                  <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-955/30 text-red-600 dark:text-red-450 flex items-center justify-center mx-auto">
                    <AlertTriangle className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-red-600 dark:text-red-400">
                      <Translate lang={lang}>Maps API Not Activated</Translate>
                    </h5>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                      <Translate lang={lang}>Your GOOGLE_MAPS_PLATFORM_KEY is set, but the "Maps JavaScript API" is not activated on your Google Cloud Console project.</Translate>
                    </p>
                  </div>
                  <div className="bg-slate-100 dark:bg-slate-900 p-3 rounded-lg text-[9px] text-left text-slate-600 dark:text-slate-400 font-mono space-y-1.5 border border-slate-150 dark:border-slate-800">
                    <div>1. Go to: <a href="https://console.cloud.google.com/apis/library/maps-backend.googleapis.com" target="_blank" rel="noopener" className="text-blue-600 dark:text-blue-400 underline font-semibold"><Translate lang={lang}>Google API Library</Translate></a></div>
                    <div>2. Select your project in the top dropdown</div>
                    <div>3. Click the blue <strong className="text-green-600 dark:text-green-400"><Translate lang={lang}>Enable</Translate></strong> button</div>
                    <div>4. Re-open or refresh the app (propagation may take 1-2 minutes)</div>
                  </div>
                </div>
              ) : (
                /* Splash screen / Setup instructions inside the map container */
                <div className="p-6 text-center max-w-sm space-y-4">
                  <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 flex items-center justify-center mx-auto">
                    <Key className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-gray-900 dark:text-white">
                      <Translate lang={lang}>Live Maps API Key Required</Translate>
                    </h5>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                      <Translate lang={lang}>Enable real-time truck routing, neighborhood collection depot overlays, and distance-based scheduling.</Translate>
                    </p>
                  </div>
                  <div className="bg-slate-100 dark:bg-slate-900 p-3 rounded-lg text-[9px] text-left text-slate-600 dark:text-slate-400 font-mono space-y-1.5 border border-slate-150 dark:border-slate-800">
                    <div>1. Open <strong className="text-green-600"><Translate lang={lang}>Settings</Translate></strong> (⚙️ <Translate lang={lang}>top right</Translate>)</div>
                    <div>2. Choose <strong className="text-green-600"><Translate lang={lang}>Secrets</Translate></strong> <Translate lang={lang}>panel</Translate></div>
                    <div>3. Add name: <code className="bg-slate-200 dark:bg-slate-800 px-1 rounded font-bold text-amber-600">GOOGLE_MAPS_PLATFORM_KEY</code></div>
                    <div>4. Paste Google Maps API key & Save</div>
                  </div>
                </div>
              )}
            </div>

            {/* Telemetry Status & Controls */}
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-start gap-2.5 bg-slate-50 dark:bg-slate-950 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 mb-3.5">
                <Compass className="w-4 h-4 text-green-600 mt-0.5 shrink-0 animate-spin" style={{ animationDuration: isSimulating ? '3s' : '0s' }} />
                <div className="text-left">
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">
                    <Translate lang={lang}>Telemetry Feed</Translate>
                  </span>
                  <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 leading-normal line-clamp-1">
                    {translatedSimMessage}
                  </span>
                </div>
              </div>

              {hasValidKey && !mapAuthError && (
                <div className="flex gap-2">
                  <Button 
                    onClick={startSimulation} 
                    disabled={isSimulating}
                    variant="primary"
                    className="flex-1 text-[11px] py-1.5 bg-green-600 text-white font-medium hover:bg-green-700 rounded-lg"
                    icon={<Truck className="w-3.5 h-3.5" />}
                  >
                    <Translate lang={lang}>Simulate Route</Translate>
                  </Button>
                  <Button 
                    onClick={resetSimulation}
                    disabled={isSimulating}
                    variant="neutral"
                    className="p-1.5 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-lg"
                    icon={<RefreshCw className="w-3.5 h-3.5" />}
                  />
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Column 3: Active Bookings */}
        <div className="lg:col-span-3 text-left space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-gray-900 dark:text-white font-display">
              <Translate lang={lang}>Active Pickups</Translate>
            </h4>
            <Badge variant="success">
              {bookings.length} <Translate lang={lang}>Registered</Translate>
            </Badge>
          </div>
          
          <div className="space-y-3.5 overflow-y-auto max-h-[460px] pr-1">
            {bookings.map((booking) => (
              <Card key={booking.id} className="relative border border-slate-150 dark:border-slate-855 bg-white dark:bg-slate-900 p-4.5 rounded-xl text-left" hoverEffect={false}>
                <div className="flex items-start justify-between gap-1">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold font-mono">
                      <Calendar className="w-3 h-3 text-green-600" />
                      <span>{booking.date}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[9px] text-slate-400 font-mono">
                      <Clock className="w-3 h-3" />
                      <span>{booking.timeSlot}</span>
                    </div>
                  </div>
                  {getStatusBadge(booking.status)}
                </div>

                <div className="mt-3">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    <Translate lang={lang}>Materials:</Translate>
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {booking.categories.map((c) => (
                      <span key={c} className="text-[9px] font-medium bg-slate-50 dark:bg-slate-950 px-2 py-0.5 rounded text-slate-600 dark:text-slate-350 border border-slate-100 dark:border-slate-900/60">
                        <Translate lang={lang}>{c}</Translate>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-3.5 pt-2.5 border-t border-slate-100 dark:border-slate-900/50 text-[9px] text-slate-450 font-mono flex items-center gap-1 text-slate-400">
                  <MapPin className="w-3 h-3 text-red-500/70" />
                  <span className="line-clamp-1">
                    <Translate lang={lang}>{booking.address}</Translate>
                  </span>
                </div>
              </Card>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
