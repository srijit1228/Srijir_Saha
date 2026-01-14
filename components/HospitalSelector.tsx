import React, { useState } from 'react';
import { Hospital } from '../types';
import { MOCK_HOSPITALS } from '../constants';
import { MapPin, Navigation, Building2, Search, Star } from 'lucide-react';

interface HospitalSelectorProps {
  onSelect: (hospital: Hospital) => void;
}

const HospitalSelector: React.FC<HospitalSelectorProps> = ({ onSelect }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredHospitals = MOCK_HOSPITALS.filter(h =>
    h.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full p-6 bg-slate-950 text-white animate-fade-in relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/10 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/2"></div>

      <div className="mb-8 z-10">
        <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
           <div className="bg-red-600/20 p-2 rounded-lg border border-red-500/30">
             <Navigation className="text-red-500 animate-pulse" />
           </div>
           Select Destination
        </h2>
        <p className="text-slate-400">Identify the nearest critical care facility for the Green Corridor.</p>
      </div>

      <div className="relative mb-6 z-10">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input
          type="text"
          placeholder="Search for hospitals, trauma centers..."
          className="w-full pl-12 pr-4 py-4 rounded-xl bg-slate-900 border border-slate-800 text-white focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all shadow-inner"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="overflow-y-auto space-y-3 pb-20 pr-2 z-10">
        {filteredHospitals.map((hospital) => (
          <button
            key={hospital.id}
            onClick={() => onSelect(hospital)}
            className="w-full text-left bg-slate-900 hover:bg-slate-800 p-5 rounded-xl border border-slate-800 hover:border-red-500/50 transition-all group flex items-start justify-between shadow-lg relative overflow-hidden"
          >
            {/* Hover Effect Background */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-red-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>

            <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${hospital.type === 'Government' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-purple-500/10 text-purple-400 border-purple-500/20'}`}>
                        {hospital.type.toUpperCase()}
                    </span>
                    <span className="flex items-center gap-1 text-[10px] text-yellow-500">
                        <Star size={10} fill="currentColor" /> {hospital.rating}
                    </span>
                </div>
                <h3 className="font-bold text-lg text-slate-100 group-hover:text-red-400 transition-colors leading-tight">{hospital.name}</h3>
                <div className="flex items-center gap-4 text-sm text-slate-400 mt-2">
                    <span className="flex items-center gap-1.5"><MapPin size={14} className="text-slate-500"/> {hospital.distance} km away</span>
                </div>
            </div>
            
            <div className="flex flex-col items-end pl-4 border-l border-slate-800 ml-4">
                <div className="text-3xl font-bold text-green-400 tabular-nums tracking-tight">{hospital.time}</div>
                <div className="text-xs text-green-500/80 font-medium uppercase">Minutes</div>
                <div className="text-[10px] text-slate-500 mt-1">via Green Corridor</div>
            </div>
          </button>
        ))}
        {filteredHospitals.length === 0 && (
            <div className="text-center py-12 text-slate-500">
                <Building2 size={48} className="mx-auto mb-4 opacity-20" />
                <p>No hospitals found matching "{searchTerm}"</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default HospitalSelector;