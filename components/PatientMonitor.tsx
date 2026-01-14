import React, { useState, useEffect, useRef } from 'react';
import { Activity, Heart, Wind, Thermometer, Wifi, FileText, Settings2, RefreshCw } from 'lucide-react';
import { generatePatientProtocol } from '../services/geminiService';

interface PatientMonitorProps {
  hospitalName: string;
}

const PatientMonitor: React.FC<PatientMonitorProps> = ({ hospitalName }) => {
  // Initial Simulation State
  const [vitals, setVitals] = useState({
    hr: 112,
    spo2: 94,
    bpSys: 145,
    bpDia: 92,
    temp: 99.1
  });

  const [isManual, setIsManual] = useState(false);
  const [protocolStatus, setProtocolStatus] = useState("Initializing Stream...");
  const [protocolText, setProtocolText] = useState("");
  const [showProtocol, setShowProtocol] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Debounce Ref
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Simulate Vital Fluctuations (Only when NOT manual)
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (!isManual) {
        interval = setInterval(() => {
        setVitals(prev => ({
            hr: Math.max(100, Math.min(130, prev.hr + Math.floor(Math.random() * 5) - 2)),
            spo2: Math.max(90, Math.min(98, prev.spo2 + Math.floor(Math.random() * 3) - 1)),
            bpSys: Math.max(130, Math.min(160, prev.bpSys + Math.floor(Math.random() * 5) - 2)),
            bpDia: Math.max(85, Math.min(100, prev.bpDia + Math.floor(Math.random() * 3) - 1)),
            temp: prev.temp
        }));
        }, 2000);
    }
    return () => clearInterval(interval);
  }, [isManual]);

  // Handle AI Protocol Generation
  const fetchProtocol = async (currentVitals: typeof vitals) => {
      setIsAnalyzing(true);
      setProtocolStatus("AI Analyzing...");
      const text = await generatePatientProtocol(currentVitals);
      setProtocolText(text);
      setProtocolStatus("Protocol Transmitted");
      setShowProtocol(true);
      setIsAnalyzing(false);
  };

  // Initial Fetch on Mount (simulated delay)
  useEffect(() => {
    const timer = setTimeout(() => {
        fetchProtocol(vitals);
    }, 2000);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle Manual Input Changes
  const handleInputChange = (field: keyof typeof vitals, value: string) => {
      const numValue = parseFloat(value) || 0;
      const newVitals = { ...vitals, [field]: numValue };
      setVitals(newVitals);

      // Debounce API call for protocol update
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
      debounceTimer.current = setTimeout(() => {
          fetchProtocol(newVitals);
      }, 1500); // Wait 1.5s after typing stops
  };

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden relative shadow-lg">
      
      {/* Header with Connectivity Status & Controls */}
      <div className="bg-slate-950/50 p-3 border-b border-slate-800 flex justify-between items-center">
         <div className="flex items-center gap-2">
            <Activity className="text-red-500 animate-pulse" size={16} />
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Patient Telemetry</span>
         </div>
         <div className="flex items-center gap-3">
             <button 
                onClick={() => setIsManual(!isManual)}
                className={`text-[10px] px-2 py-1 rounded flex items-center gap-1 transition-colors ${isManual ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
             >
                <Settings2 size={12} />
                {isManual ? 'MANUAL' : 'AUTO'}
             </button>
            <div className="flex items-center gap-1">
                <span className={`text-[10px] font-mono animate-pulse ${isManual ? 'text-yellow-500' : 'text-green-400'}`}>
                    {isManual ? 'LOCAL' : 'LIVE'}
                </span>
                <Wifi size={14} className={isManual ? 'text-yellow-500' : 'text-green-500'} />
            </div>
         </div>
      </div>

      {/* Vitals Grid */}
      <div className="p-4 grid grid-cols-3 gap-2">
        
        {/* Heart Rate */}
        <div className="bg-slate-800/50 rounded-lg p-2 border border-slate-700/50 flex flex-col items-center justify-center relative overflow-hidden group">
            <div className="absolute inset-0 bg-red-500/5 group-hover:bg-red-500/10 transition-colors pointer-events-none"></div>
            <Heart size={16} className="text-red-500 mb-1 animate-bounce" style={{ animationDuration: '0.8s' }} />
            {isManual ? (
                 <input 
                    type="number"
                    value={vitals.hr}
                    onChange={(e) => handleInputChange('hr', e.target.value)}
                    className="bg-transparent text-2xl font-black text-white text-center w-full focus:outline-none border-b border-transparent focus:border-red-500 transition-colors appearance-none p-0"
                 />
            ) : (
                <span className="text-2xl font-black text-white tabular-nums leading-none">{vitals.hr}</span>
            )}
            <span className="text-[10px] text-slate-500 uppercase font-bold mt-1">BPM</span>
        </div>

        {/* SpO2 */}
        <div className="bg-slate-800/50 rounded-lg p-2 border border-slate-700/50 flex flex-col items-center justify-center relative overflow-hidden">
             <Wind size={16} className="text-blue-400 mb-1" />
             {isManual ? (
                <input 
                    type="number"
                    value={vitals.spo2}
                    onChange={(e) => handleInputChange('spo2', e.target.value)}
                    className="bg-transparent text-2xl font-black text-blue-400 text-center w-full focus:outline-none border-b border-transparent focus:border-blue-500 transition-colors p-0"
                />
             ) : (
                 <span className="text-2xl font-black text-blue-400 tabular-nums leading-none">{vitals.spo2}<span className="text-sm align-top">%</span></span>
             )}
             <span className="text-[10px] text-slate-500 uppercase font-bold mt-1">SpO2</span>
        </div>

        {/* BP */}
        <div className="bg-slate-800/50 rounded-lg p-2 border border-slate-700/50 flex flex-col items-center justify-center relative overflow-hidden">
             <Activity size={16} className="text-yellow-500 mb-1" />
             <div className="flex flex-col items-center leading-none w-full">
                {isManual ? (
                    <div className="flex items-center justify-center gap-1 w-full">
                        <input 
                            type="number" 
                            value={vitals.bpSys} 
                            onChange={(e) => handleInputChange('bpSys', e.target.value)}
                            className="bg-transparent text-sm font-bold text-white text-right w-10 focus:outline-none border-b border-transparent focus:border-yellow-500 p-0" 
                        />
                        <span className="text-slate-500">/</span>
                        <input 
                            type="number" 
                            value={vitals.bpDia} 
                            onChange={(e) => handleInputChange('bpDia', e.target.value)}
                            className="bg-transparent text-sm font-bold text-slate-300 text-left w-10 focus:outline-none border-b border-transparent focus:border-yellow-500 p-0" 
                        />
                    </div>
                ) : (
                    <>
                        <span className="text-sm font-bold text-white tabular-nums">{vitals.bpSys}</span>
                        <div className="h-px w-6 bg-slate-600 my-0.5"></div>
                        <span className="text-sm font-bold text-slate-300 tabular-nums">{vitals.bpDia}</span>
                    </>
                )}
             </div>
             <span className="text-[10px] text-slate-500 uppercase font-bold mt-1">mmHg</span>
        </div>
      </div>
      
      {/* Temperature Input (If Manual) or just hidden in grid if not needed prominent? 
          Actually let's add it below briefly or just leave it simulated in background/used by AI.
          Wait, prompt asked to "add input fields for Heart Rate, SpO2, Systolic BP, Diastolic BP, and Temperature". 
          I need to display Temp somewhere visible.
      */}
      <div className="px-4 pb-2 flex justify-center">
        <div className="bg-slate-800/30 px-3 py-1 rounded-full border border-slate-700/50 flex items-center gap-2">
            <Thermometer size={12} className="text-orange-400"/>
            <span className="text-[10px] text-slate-400 uppercase font-bold">TEMP</span>
            {isManual ? (
                <input 
                    type="number"
                    value={vitals.temp}
                    onChange={(e) => handleInputChange('temp', e.target.value)}
                    className="bg-transparent text-xs font-bold text-orange-400 w-12 text-center focus:outline-none border-b border-slate-700 focus:border-orange-400 p-0"
                />
            ) : (
                <span className="text-xs font-bold text-orange-400">{vitals.temp.toFixed(1)}°F</span>
            )}
        </div>
      </div>

      {/* AI Protocol Section */}
      <div className="px-4 pb-4">
        <div className="bg-slate-950 rounded-lg border border-slate-800 p-3 relative min-h-[80px]">
            {/* Scanning Line Animation */}
            {isAnalyzing && (
                <div className="absolute top-0 left-0 w-1 h-full bg-green-500/50 shadow-[0_0_10px_#22c55e] animate-[scan_1s_linear_infinite]"></div>
            )}
            
            <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] text-slate-500 font-bold uppercase flex items-center gap-1">
                    {isAnalyzing ? <RefreshCw size={10} className="animate-spin" /> : <FileText size={10} />}
                    {protocolStatus}
                </span>
                {showProtocol && !isAnalyzing && <span className="text-[10px] text-green-500 bg-green-900/30 px-1.5 py-0.5 rounded border border-green-800">SENT TO {hospitalName.split(' ')[0]}...</span>}
            </div>

            <div className="text-xs text-slate-300 font-mono leading-relaxed">
                {showProtocol ? (
                    protocolText.split('ALERT:').length > 1 ? (
                         <>
                            <span className="text-red-400 font-bold">ALERT:</span>
                            {protocolText.split('ALERT:')[1]}
                         </>
                    ) : (
                        protocolText
                    )
                ) : (
                    <span className="text-slate-600">Waiting for biometric data stream...</span>
                )}
            </div>
        </div>
      </div>

      <style>{`
        @keyframes scan {
            0% { left: 0; opacity: 0; }
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { left: 100%; opacity: 0; }
        }
        /* Remove number spinner arrows */
        input[type=number]::-webkit-inner-spin-button, 
        input[type=number]::-webkit-outer-spin-button { 
            -webkit-appearance: none; 
            margin: 0; 
        }
      `}</style>
    </div>
  );
};

export default PatientMonitor;