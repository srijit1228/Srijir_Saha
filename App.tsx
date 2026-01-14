import React, { useState, useEffect } from 'react';
import { Siren, Phone, Map, ShieldAlert, ArrowRight, Navigation2, MapPin, LocateFixed, MousePointerClick, Check, Clock, Home, Crosshair } from 'lucide-react';
import HospitalSelector from './components/HospitalSelector';
import SimulationMap from './components/SimulationMap';
import DriverComms from './components/DriverComms';
import PatientMonitor from './components/PatientMonitor';
import { getNavigationContext } from './services/geminiService';
import { AppState, Hospital, SignalState, StartingZone } from './types';
import { STARTING_ZONES } from './constants';
import { fetchRealRoute } from './services/routingService';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);
  const [selectedStartZone, setSelectedStartZone] = useState<StartingZone | null>(null);
  const [simulationProgress, setSimulationProgress] = useState(0);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [activeCorridor, setActiveCorridor] = useState<string>("");
  
  const [navigationInstruction, setNavigationInstruction] = useState<string>("Calculating Route...");
  const [aiRouteAdvice, setAiRouteAdvice] = useState<string>("");
  const [nextSignal, setNextSignal] = useState<{ name: string; state: SignalState } | null>(null);
  const [distanceRemaining, setDistanceRemaining] = useState<number>(0);
  const [tripStats, setTripStats] = useState<{ distance: number, duration: number } | null>(null);

  // Set Default Start Zone on mount (Science City)
  useEffect(() => {
    // Default to Science City if nothing selected yet
    if (!selectedStartZone) {
         setSelectedStartZone(STARTING_ZONES[5]); 
         setUserLocation(STARTING_ZONES[5].location);
    }
  }, []);

  // When start zone changes, update user location
  useEffect(() => {
      if (selectedStartZone) {
          setUserLocation(selectedStartZone.location);
      }
  }, [selectedStartZone]);

  const activateSOS = () => {
    setAppState(AppState.SELECTING_DESTINATION);
  };

  const handleUseLiveLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const liveZone: StartingZone = {
            id: 'live_gps',
            name: 'Live GPS Position',
            district: 'Current Location',
            highwayName: 'Auto-Detecting...',
            location: [latitude, longitude]
          };
          setSelectedStartZone(liveZone);
          setUserLocation([latitude, longitude]);
        },
        (error) => {
          console.error("Location access denied or failed", error);
          alert("Could not access live location. Please check permissions.");
        }
      );
    } else {
      alert("Geolocation is not supported by your browser.");
    }
  };

  const handleHospitalSelect = async (hospital: Hospital) => {
    setSelectedHospital(hospital);
    setAppState(AppState.NAVIGATING);
    setSimulationProgress(0);
    setNavigationInstruction("Initializing Green Corridor...");
    setDistanceRemaining(hospital.distance); 
    
    // Initial estimation
    if (selectedStartZone) {
         setActiveCorridor(selectedStartZone.highwayName);
    }

    // Call Gemini with Maps Grounding
    if (userLocation) {
        setAiRouteAdvice("Calculating fastest highway corridor...");
        const advice = await getNavigationContext(
            { lat: userLocation[0], lng: userLocation[1] },
            hospital.name,
            { lat: hospital.location[0], lng: hospital.location[1] }
        );
        setAiRouteAdvice(advice);
        
        // Double check real route name
        const routeData = await fetchRealRoute(userLocation, hospital.location);
        if (routeData && routeData.primaryRoad) {
            setActiveCorridor(routeData.primaryRoad);
        }
    }
  };

  const resetApp = () => {
    setAppState(AppState.IDLE);
    setSelectedHospital(null);
    setSimulationProgress(0);
    setAiRouteAdvice("");
    setNextSignal(null);
    setActiveCorridor("");
    setTripStats(null);
  };

  const handleTripComplete = () => {
    setAppState(AppState.COMPLETED);
  };

  const handleRouteStatsLoaded = (stats: { distance: number, duration: number }) => {
    setTripStats(stats);
  };

  return (
    <div className="h-screen w-full flex flex-col bg-slate-950 text-white overflow-hidden">
      
      {/* Header */}
      <header className="h-16 flex items-center justify-between px-6 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md z-50">
        <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-red-600 to-red-800 p-2 rounded-lg shadow-lg shadow-red-900/20">
                <Siren className="text-white animate-pulse" size={20} />
            </div>
            <div>
                <h1 className="text-xl font-bold tracking-tight leading-none">NAVODAYA <span className="text-red-500">LIFE-FLOW</span></h1>
                <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">West Bengal Emergency Grid</p>
            </div>
        </div>
        {appState !== AppState.IDLE && (
            <button onClick={resetApp} className="text-xs bg-slate-800 hover:bg-slate-700 text-white px-3 py-1.5 rounded-md transition-colors border border-slate-700">
                Cancel Op
            </button>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 relative">
        
        {/* VIEW: IDLE / SOS START */}
        {appState === AppState.IDLE && (
            <div className="h-full flex flex-col items-center justify-center p-6 animate-fade-in relative overflow-hidden">
                
                {/* Background ambient light */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-red-600/5 rounded-full blur-3xl pointer-events-none"></div>

                {/* Location Selection Panel */}
                <div className="mb-10 w-full max-w-3xl z-20">
                    <h3 className="text-center text-slate-400 text-xs font-bold uppercase tracking-widest mb-4 flex items-center justify-center gap-2">
                        <LocateFixed size={14} className="text-blue-500" />
                        Confirm Ambulance Origin
                    </h3>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {/* Live Location Button */}
                        <button
                            onClick={handleUseLiveLocation}
                            className={`relative p-3 rounded-xl border transition-all text-left group overflow-hidden md:col-span-2 ${
                                selectedStartZone?.id === 'live_gps'
                                ? 'bg-green-600/20 border-green-500 shadow-[0_0_15px_rgba(34,197,94,0.3)]'
                                : 'bg-slate-900/50 border-slate-800 hover:border-slate-600 hover:bg-slate-800'
                            }`}
                        >
                             <div className="absolute top-2 right-2 opacity-50">
                                {selectedStartZone?.id === 'live_gps' ? 
                                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse shadow-[0_0_8px_#4ade80]"></div> :
                                    <Crosshair size={14} className="text-slate-500" />
                                }
                            </div>
                            <div className="text-xs text-slate-500 font-mono mb-1">Satellite Link</div>
                            <div className={`font-bold text-sm ${selectedStartZone?.id === 'live_gps' ? 'text-white' : 'text-slate-300'}`}>Use Live Location</div>
                            <div className="text-[10px] text-green-400 mt-1 flex items-center gap-1">
                                <LocateFixed size={10} /> {selectedStartZone?.id === 'live_gps' ? 'Locked' : 'Auto-Detect'}
                            </div>
                        </button>

                        {/* Preset Zones */}
                        {STARTING_ZONES.map((zone) => (
                            <button
                                key={zone.id}
                                onClick={() => setSelectedStartZone(zone)}
                                className={`relative p-3 rounded-xl border transition-all text-left group overflow-hidden ${
                                    selectedStartZone?.id === zone.id 
                                    ? 'bg-blue-600/20 border-blue-500 shadow-[0_0_15px_rgba(37,99,235,0.3)]' 
                                    : 'bg-slate-900/50 border-slate-800 hover:border-slate-600 hover:bg-slate-800'
                                }`}
                            >
                                <div className="absolute top-2 right-2 opacity-50">
                                    {selectedStartZone?.id === zone.id && <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse shadow-[0_0_8px_cyan]"></div>}
                                </div>
                                <div className="text-xs text-slate-500 font-mono mb-1">{zone.district}</div>
                                <div className={`font-bold text-sm truncate ${selectedStartZone?.id === zone.id ? 'text-white' : 'text-slate-300'}`}>{zone.name}</div>
                                <div className="text-[10px] text-blue-400 mt-1 flex items-center gap-1 truncate">
                                    <MapPin size={10} /> {zone.highwayName}
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="mb-12 relative group cursor-pointer z-10" onClick={activateSOS}>
                    <div className="absolute inset-0 bg-red-600 rounded-full blur-[60px] opacity-20 group-hover:opacity-40 transition-opacity duration-500 animate-pulse"></div>
                    
                    {/* Ripple Effect Circles */}
                    <div className="absolute inset-0 border-2 border-red-500/20 rounded-full animate-[ping_2s_linear_infinite]"></div>
                    <div className="absolute inset-0 border-2 border-red-500/10 rounded-full animate-[ping_2s_linear_infinite_1s]"></div>

                    <div className="relative w-56 h-56 bg-gradient-to-b from-red-600 to-red-900 rounded-full flex flex-col items-center justify-center shadow-[0_0_50px_rgba(220,38,38,0.4)] border-8 border-slate-950 hover:scale-105 active:scale-95 transition-all duration-300">
                        <Siren size={64} className="text-white mb-2 drop-shadow-lg" />
                        <span className="text-3xl font-black text-white tracking-widest drop-shadow-md">SOS</span>
                        <span className="text-[10px] text-red-200 mt-1 uppercase font-semibold tracking-wider bg-red-800/50 px-2 py-0.5 rounded-full border border-red-400/30">Activate Emergency</span>
                    </div>
                </div>
                
                <div className="text-center z-10">
                     <p className="text-slate-500 text-xs font-mono">
                        System Ready. <br/>
                        Selected Origin: <span className="text-white font-bold">{selectedStartZone?.name}</span> via <span className="text-blue-400">{selectedStartZone?.highwayName}</span>
                     </p>
                </div>
            </div>
        )}

        {/* VIEW: HOSPITAL SELECTION */}
        {appState === AppState.SELECTING_DESTINATION && (
            <div className="h-full">
                <HospitalSelector onSelect={handleHospitalSelect} />
            </div>
        )}

        {/* VIEW: NAVIGATION / SIMULATION */}
        {appState === AppState.NAVIGATING && selectedHospital && (
            <div className="h-full flex flex-col lg:flex-row pb-2 lg:pb-0"> 
                {/* Left Panel: Map */}
                <div className="flex-1 p-0 lg:p-4 h-[55%] lg:h-full relative">
                    <SimulationMap 
                        userLocation={userLocation || [22.5395, 88.3960]}
                        destination={selectedHospital}
                        progress={simulationProgress} 
                        onProgressUpdate={setSimulationProgress} 
                        onInstructionUpdate={setNavigationInstruction}
                        onSignalStateChange={setNextSignal}
                        onDistanceUpdate={setDistanceRemaining}
                        onRouteStatsLoaded={handleRouteStatsLoaded}
                        isPaused={false} 
                    />
                    
                    {/* Floating Status Card */}
                    <div className="absolute bottom-6 left-6 right-6 lg:left-8 lg:right-8 bg-slate-900/95 backdrop-blur-xl p-5 rounded-2xl border border-slate-700/50 shadow-2xl flex items-center justify-between z-[1000]">
                         <div className="flex-1 min-w-0 mr-4">
                            <div className="flex items-center gap-2 mb-1">
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">DESTINATION</span>
                            </div>
                            <h3 className="font-bold text-white text-lg truncate leading-tight">{selectedHospital.name}</h3>
                         </div>
                         <div className="text-right pl-4 border-l border-slate-700">
                            <p className="text-xs text-slate-500 uppercase font-semibold">Distance</p>
                            <p className="text-3xl font-mono font-bold text-green-400 leading-none mt-1">
                                {distanceRemaining.toFixed(1)}
                                <span className="text-sm text-green-600 ml-1">km</span>
                            </p>
                         </div>
                    </div>
                </div>

                {/* Right Panel: Controls */}
                <div className="h-[45%] lg:h-full lg:w-[420px] bg-slate-950 border-t lg:border-t-0 lg:border-l border-slate-800 flex flex-col overflow-hidden relative">
                    
                    <div className="p-6 space-y-6 overflow-y-auto flex-1 pb-16">
                        {/* Status Indicators */}
                        <div className="grid grid-cols-2 gap-3">
                            <div className="bg-green-500/10 p-4 rounded-xl border border-green-500/20 relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-2 opacity-20">
                                    <ShieldAlert />
                                </div>
                                <div className="text-[10px] text-green-400 uppercase font-bold tracking-wider mb-1">Signal Status</div>
                                <div className="flex items-center gap-2 text-white font-bold text-lg">
                                    {nextSignal ? (
                                        <>
                                            <div className={`w-2.5 h-2.5 rounded-full animate-pulse ${nextSignal.state === 'GREEN' ? 'bg-green-500' : 'bg-red-500 shadow-[0_0_10px_#ef4444]'}`}></div>
                                            <div className="flex flex-col leading-none">
                                                <span className="text-sm">{nextSignal.state === 'GREEN' ? 'OPEN' : 'LOCKED'}</span>
                                                <span className="text-[10px] text-slate-400 font-normal truncate max-w-[100px]">{nextSignal.name}</span>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></div>
                                            <span className="text-sm">SCANNING...</span>
                                        </>
                                    )}
                                </div>
                            </div>
                            <div className="bg-blue-500/10 p-4 rounded-xl border border-blue-500/20">
                                <div className="text-[10px] text-blue-400 uppercase font-bold tracking-wider mb-1">Active Corridor</div>
                                <div className="text-white font-bold text-lg truncate">
                                    {activeCorridor || "CALCULATING..."}
                                </div>
                            </div>
                        </div>

                        {/* Patient Vitals Monitor */}
                        <PatientMonitor hospitalName={selectedHospital.name} />

                        {/* Navigation Update (Google Map Style) */}
                        <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 shadow-inner">
                             <h4 className="text-slate-400 text-xs font-bold uppercase mb-4 flex items-center gap-2">
                                <Navigation2 size={14} className="text-blue-500" /> Live Guidance
                             </h4>
                             <div className="flex items-start gap-4">
                                 <div className="bg-slate-800 p-3 rounded-lg min-w-[50px] flex items-center justify-center">
                                    <ArrowRight className="text-white" size={24} />
                                 </div>
                                 <div className="flex-1">
                                    <div className="text-xl font-bold text-white mb-1 leading-tight">
                                        {navigationInstruction}
                                    </div>
                                    <div className="text-slate-500 text-xs mt-2 p-2 bg-slate-950 rounded border border-slate-800 flex gap-2">
                                        <div className="min-w-[4px] bg-purple-500 rounded-full"></div>
                                        {aiRouteAdvice || "Optimizing route via AI..."}
                                    </div>
                                 </div>
                             </div>
                        </div>

                        {/* V2V Comms */}
                        <div className="space-y-2">
                             <label className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Driver Broadcast Channel</label>
                             <DriverComms />
                        </div>
                    </div>

                    {simulationProgress >= 100 && (
                        <div className="p-6 bg-slate-900 border-t border-slate-800">
                            <button 
                                onClick={handleTripComplete}
                                className="w-full py-4 bg-green-600 hover:bg-green-500 text-white font-bold rounded-xl shadow-lg shadow-green-900/20 transition-all transform hover:-translate-y-1 active:translate-y-0"
                            >
                                ARRIVED AT DESTINATION
                            </button>
                        </div>
                    )}
                </div>
            </div>
        )}

        {/* VIEW: COMPLETED */}
        {appState === AppState.COMPLETED && selectedHospital && (
            <div className="h-full flex flex-col items-center justify-center p-6 animate-fade-in relative z-10">
                 <div className="absolute inset-0 bg-green-900/10 pointer-events-none"></div>
                 
                 <div className="bg-green-500 rounded-full p-6 shadow-[0_0_60px_#22c55e] mb-8 animate-bounce">
                    <Check size={48} className="text-white" strokeWidth={4} />
                 </div>

                 <h2 className="text-4xl font-black text-white mb-4 tracking-tight text-center">DESTINATION REACHED</h2>
                 <p className="text-xl text-green-400 mb-12 text-center font-medium">The ambulance has arrived destination successfully.</p>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl mb-12">
                     <div className="bg-slate-900/80 backdrop-blur border border-slate-700 p-8 rounded-2xl flex flex-col items-center justify-center shadow-xl">
                         <MapPin className="text-blue-500 mb-3" size={32} />
                         <span className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">Destination</span>
                         <span className="text-xl font-bold text-white text-center">{selectedHospital.name}</span>
                     </div>
                     
                     <div className="bg-slate-900/80 backdrop-blur border border-slate-700 p-8 rounded-2xl flex flex-col items-center justify-center shadow-xl">
                         <Navigation2 className="text-green-500 mb-3" size={32} />
                         <span className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">Total Distance Covered</span>
                         <span className="text-4xl font-mono font-bold text-white">
                            {tripStats ? (tripStats.distance / 1000).toFixed(1) : selectedHospital.distance}
                            <span className="text-lg text-slate-500 ml-2">km</span>
                         </span>
                     </div>
                 </div>

                 <button 
                    onClick={resetApp}
                    className="group relative px-8 py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl border border-slate-600 transition-all flex items-center gap-3"
                 >
                    <Home size={20} />
                    Return to Base
                 </button>
            </div>
        )}

        {/* Global Progress Bar */}
        {appState === AppState.NAVIGATING && (
            <div className="fixed bottom-0 left-0 w-full z-[9999] pointer-events-none">
                 {/* Tooltip */}
                 <div 
                    className="absolute bottom-4 transform -translate-x-1/2 transition-all duration-300 ease-out z-20"
                    style={{ left: `${simulationProgress}%` }}
                 >
                    <div className="bg-slate-900/90 text-white text-[10px] font-bold px-2 py-1 rounded border border-slate-700 shadow-xl backdrop-blur-md whitespace-nowrap mb-1">
                        {Math.floor(simulationProgress)}%
                    </div>
                     <div className="w-2 h-2 bg-slate-900 rotate-45 absolute bottom-[-4px] left-1/2 -translate-x-1/2 border-r border-b border-slate-700"></div>
                 </div>

                 {/* Bar Track */}
                 <div className="h-1.5 w-full bg-slate-800 border-t border-slate-700/50">
                    {/* Bar Fill */}
                    <div 
                        className="h-full bg-gradient-to-r from-green-600 via-green-400 to-emerald-300 shadow-[0_0_15px_#34d399] relative"
                        style={{ width: `${simulationProgress}%`, transition: 'width 0.1s linear' }}
                    >
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-[0_0_10px_white] opacity-50"></div>
                    </div>
                 </div>
            </div>
        )}

      </main>
    </div>
  );
};

export default App;