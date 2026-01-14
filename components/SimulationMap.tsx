import React, { useEffect, useState, useRef, useMemo } from 'react';
import L from 'leaflet';
import { TrafficSignal, SignalState, Hospital } from '../types';
import { ShieldCheck, Navigation } from 'lucide-react';
import { fetchRealRoute } from '../services/routingService';

interface SimulationMapProps {
  userLocation: [number, number];
  destination: Hospital;
  progress: number; // 0 to 100
  onProgressUpdate: React.Dispatch<React.SetStateAction<number>>;
  onInstructionUpdate: (instruction: string) => void;
  onSignalStateChange?: (signalInfo: { name: string; state: SignalState } | null) => void;
  onDistanceUpdate?: (distanceKm: number) => void;
  onRouteStatsLoaded?: (stats: { distance: number, duration: number }) => void;
  isPaused: boolean;
}

const SimulationMap: React.FC<SimulationMapProps> = ({ 
  userLocation, 
  destination, 
  progress, 
  onProgressUpdate, 
  onInstructionUpdate,
  onSignalStateChange,
  onDistanceUpdate,
  onRouteStatsLoaded,
  isPaused 
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const ambulanceMarkerRef = useRef<L.Marker | null>(null);
  const destMarkerRef = useRef<L.Marker | null>(null);
  const routePolylineRef = useRef<L.Polyline | null>(null);
  const signalMarkersRef = useRef<Map<string, L.Marker>>(new Map());
  const crossTrafficLinesRef = useRef<Map<string, L.Polyline>>(new Map());
  const prevSignalStatesRef = useRef<Map<string, SignalState>>(new Map());
  const flashingExpiryRef = useRef<Map<string, number>>(new Map());
  
  const [realRoute, setRealRoute] = useState<[number, number][]>([]);
  const [totalRouteDistance, setTotalRouteDistance] = useState<number>(0);
  const [isLoadingRoute, setIsLoadingRoute] = useState(false);
  const [signals, setSignals] = useState<TrafficSignal[]>([]);
  const [showCelebration, setShowCelebration] = useState(false);

  // 1. Fetch Real Route on Mount
  useEffect(() => {
    const getRoute = async () => {
        setIsLoadingRoute(true);
        const data = await fetchRealRoute(userLocation, destination.location);
        
        if (data) {
            setRealRoute(data.coordinates);
            setTotalRouteDistance(data.distance);
            
            if (onRouteStatsLoaded) {
                onRouteStatsLoaded({ distance: data.distance, duration: data.duration });
            }
            
            // Generate Signals along the REAL route
            const generatedSignals: TrafficSignal[] = [];
            const intervals = [0.2, 0.45, 0.75, 0.9]; // Percentage along route
            
            intervals.forEach((t, i) => {
                const idx = Math.floor(t * (data.coordinates.length - 1));
                if (data.coordinates[idx]) {
                    generatedSignals.push({
                        id: `real_sig_${i}`,
                        name: `Intersection ${i + 1}`,
                        location: data.coordinates[idx],
                        state: SignalState.RED,
                        distanceFromStart: t
                    });
                }
            });
            setSignals(generatedSignals);
        } else {
            // Fallback to straight line if API fails
            setRealRoute([userLocation, destination.location]);
        }
        setIsLoadingRoute(false);
    };

    getRoute();
  }, [userLocation, destination]);


  // 2. Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
    }

    // Initialize Map with zoom level 14 (approx 1cm = 500m on standard screens)
    // providing a "2000ft" elevation feel (helicopter view)
    const map = L.map(mapContainerRef.current, {
        zoomControl: false,
        attributionControl: false,
        center: userLocation,
        zoom: 14 
    });

    // Dark Mode Map Style
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 20
    }).addTo(map);

    // Add scale control to show 1cm ~= 500m (depends on screen DPI, but logic holds for zoom 14)
    L.control.scale({ position: 'bottomright', metric: true, imperial: false }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [userLocation]); 

  // 3. Render Route & Static Markers
  useEffect(() => {
    if (!mapInstanceRef.current || realRoute.length === 0) return;
    const map = mapInstanceRef.current;

    // Clear previous layers
    if (routePolylineRef.current) routePolylineRef.current.remove();
    signalMarkersRef.current.forEach(m => m.remove());
    crossTrafficLinesRef.current.forEach(p => p.remove());
    if (destMarkerRef.current) destMarkerRef.current.remove();
    if (ambulanceMarkerRef.current) ambulanceMarkerRef.current.remove();

    // Draw Route - High Visibility Neon Blue
    const polyline = L.polyline(realRoute, {
        color: '#0ea5e9', // Sky-500
        weight: 6,
        opacity: 0.9,
        lineCap: 'round',
        lineJoin: 'round',
        className: 'route-path'
    }).addTo(map);
    routePolylineRef.current = polyline;

    // Route Glow Effect (Outer blurry line)
    L.polyline(realRoute, {
        color: '#0ea5e9',
        weight: 12,
        opacity: 0.3,
        className: 'route-glow'
    }).addTo(map);

    // Initial Fit Bounds (with padding to show context)
    map.fitBounds(polyline.getBounds(), { padding: [100, 100] });

    // Destination Marker
    const destIcon = createDestinationIcon(false, destination.name);
    destMarkerRef.current = L.marker(destination.location, { icon: destIcon }).addTo(map);

    // Ambulance Marker
    const ambulanceIcon = createAmbulanceIcon(0);
    ambulanceMarkerRef.current = L.marker(realRoute[0], { icon: ambulanceIcon, zIndexOffset: 1000 }).addTo(map);

    // Signal Markers
    signals.forEach(signal => {
        prevSignalStatesRef.current.set(signal.id, signal.state);
        const icon = createSignalIcon(signal.state);
        const marker = L.marker(signal.location, { icon, zIndexOffset: 100 }).addTo(map);
        signalMarkersRef.current.set(signal.id, marker);

        // Cross Traffic visual
        const center = L.latLng(signal.location);
        const crossLineCoords = [
          [center.lat - 0.0004, center.lng + 0.0004],
          [center.lat + 0.0004, center.lng - 0.0004]
        ] as [number, number][];

        const crossPolyline = L.polyline(crossLineCoords, {
          color: '#eab308',
          weight: 4,
          opacity: 0.4,
          dashArray: '5, 8'
        }).addTo(map);
        crossTrafficLinesRef.current.set(signal.id, crossPolyline);
    });

  }, [realRoute, signals, destination]);


  // 4. Animation Loop
  const requestRef = useRef<number>(0);
  useEffect(() => {
    const animate = () => {
      if (!isPaused && progress < 100 && !isLoadingRoute) {
        // Increment
        onProgressUpdate(prev => Math.min(prev + 0.04, 100));
      }
      requestRef.current = requestAnimationFrame(animate);
    };
    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, [isPaused, progress, onProgressUpdate, isLoadingRoute]);


  // 5. Update Logic (Movement & Camera Follow)
  useEffect(() => {
    if (!mapInstanceRef.current || realRoute.length === 0) return;

    // Trigger Arrival Celebration
    if (progress >= 100 && !showCelebration) {
        setShowCelebration(true);
        // Add giant pulse effect on map at destination
        const pulseIcon = L.divIcon({
             className: 'success-pulse-ring',
             iconSize: [0,0],
             html: '<div class="ring-1"></div><div class="ring-2"></div><div class="ring-3"></div>'
        });
        L.marker(destination.location, { icon: pulseIcon, zIndexOffset: -10 }).addTo(mapInstanceRef.current);
        
        // Zoom in slightly to the destination
        mapInstanceRef.current.setView(destination.location, 16, { animate: true, duration: 1.5 });
    }

    // A. Calculate Current Position on Polyline
    const { position, heading, index } = getInterpolatedPosition(realRoute, progress / 100);
    
    // B. Update Ambulance Marker
    if (ambulanceMarkerRef.current) {
        ambulanceMarkerRef.current.setLatLng(position);
        ambulanceMarkerRef.current.setIcon(createAmbulanceIcon(heading));
    }

    // C. Camera Follow (Helicopter View / 2000ft View)
    // Keep zoom at 14 to maintain 1cm=500m scale context, but stop following if arrived (to show pulse)
    if (progress < 99.5 && progress > 0) {
        mapInstanceRef.current.setView(position, 14, { animate: true, duration: 0.5 });
    }

    // D. Distance Calculation
    if (onDistanceUpdate) {
        const remainingKm = (totalRouteDistance * (1 - progress / 100)) / 1000;
        onDistanceUpdate(remainingKm);
    }

    // E. Signal Logic
    let currentInstruction = `Navigating to ${destination.name}`;
    let nearestSignal: { name: string; state: SignalState } | null = null;
    let minSignalDist = Infinity;
    
    const updatedSignals = signals.map((signal) => {
      const signalProgress = signal.distanceFromStart * 100;
      const distanceToSignal = signalProgress - progress; 

      let newState = SignalState.RED;

      if (distanceToSignal <= 15 && distanceToSignal > -5) {
        newState = SignalState.GREEN;
      }
      
      if (distanceToSignal > 0 && distanceToSignal < 15) {
          currentInstruction = `Approaching ${signal.name}. Preempting Signal...`;
      } else if (distanceToSignal <= 0 && distanceToSignal > -5) {
          currentInstruction = `Passing ${signal.name}. Green Corridor Active.`;
      }

      if (distanceToSignal > -5 && distanceToSignal < minSignalDist) {
          minSignalDist = distanceToSignal;
          nearestSignal = { name: signal.name, state: newState };
      }

      return { ...signal, state: newState };
    });
    
    if (progress >= 99) currentInstruction = `ARRIVED at ${destination.name}.`;
    
    onInstructionUpdate(currentInstruction);
    if (onSignalStateChange) onSignalStateChange(nearestSignal);

    // F. Update Signal Visuals
    updatedSignals.forEach(signal => {
        const prevState = prevSignalStatesRef.current.get(signal.id);
        if (prevState !== signal.state) {
            if (signal.state === SignalState.GREEN) {
                flashingExpiryRef.current.set(signal.id, Date.now() + 2000);
            }
            prevSignalStatesRef.current.set(signal.id, signal.state);
        }

        const marker = signalMarkersRef.current.get(signal.id);
        if (marker) marker.setIcon(createSignalIcon(signal.state));

        const crossLine = crossTrafficLinesRef.current.get(signal.id);
        if (crossLine) {
            const isFlashing = (flashingExpiryRef.current.get(signal.id) || 0) > Date.now();
            if (isFlashing) {
                crossLine.setStyle({ color: '#ef4444', weight: 8, opacity: 1, dashArray: '' });
                crossLine.getElement()?.classList.add('animate-flash-stroke');
            } else if (signal.state === SignalState.GREEN) {
                crossLine.setStyle({ color: '#ef4444', weight: 6, opacity: 0.9, dashArray: '' });
                crossLine.getElement()?.classList.remove('animate-flash-stroke');
            } else {
                crossLine.setStyle({ color: '#eab308', weight: 4, opacity: 0.4, dashArray: '5, 8' });
                crossLine.getElement()?.classList.remove('animate-flash-stroke');
            }
        }
    });

    if (destMarkerRef.current) {
        destMarkerRef.current.setIcon(createDestinationIcon(progress >= 99, destination.name));
    }
    
  }, [progress, realRoute, signals, destination, totalRouteDistance, showCelebration]);

  // --- Helpers ---

  const getInterpolatedPosition = (route: [number, number][], t: number) => {
     if (t <= 0) return { position: route[0], heading: 0, index: 0 };
     if (t >= 1) return { position: route[route.length - 1], heading: 0, index: route.length -1 };

     const totalPoints = route.length;
     const exactIndex = t * (totalPoints - 1);
     const index = Math.floor(exactIndex);
     const nextIndex = Math.min(index + 1, totalPoints - 1);
     const segmentT = exactIndex - index; 
     
     const start = route[index];
     const end = route[nextIndex];

     const lat = start[0] + (end[0] - start[0]) * segmentT;
     const lng = start[1] + (end[1] - start[1]) * segmentT;

     const startLatRad = start[0] * Math.PI / 180;
     const endLatRad = end[0] * Math.PI / 180;
     const dLonRad = (end[1] - start[1]) * Math.PI / 180;
     const y = Math.sin(dLonRad) * Math.cos(endLatRad);
     const x = Math.cos(startLatRad) * Math.sin(endLatRad) - Math.sin(startLatRad) * Math.cos(endLatRad) * Math.cos(dLonRad);
     const brng = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;

     return { position: [lat, lng] as [number, number], heading: brng, index };
  };

  const createSignalIcon = (state: SignalState) => {
    const isGreen = state === SignalState.GREEN;
    return L.divIcon({
        className: 'custom-signal-pole-icon',
        html: `
            <div class="relative group" style="transform: translate(25%, -90%) scale(0.8)">
                <div class="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-8 bg-slate-400 rounded-sm z-0"></div>
                <div class="relative z-10 bg-slate-800 border-2 border-slate-600 rounded-md p-0.5 flex flex-col gap-0.5 shadow-xl">
                    <div class="w-2.5 h-2.5 rounded-full ${!isGreen ? 'bg-red-500 shadow-[0_0_12px_#ef4444] animate-pulse' : 'bg-red-900/50'}"></div>
                    <div class="w-2.5 h-2.5 rounded-full bg-yellow-900/30"></div>
                    <div class="w-2.5 h-2.5 rounded-full ${isGreen ? 'bg-green-500 shadow-[0_0_12px_#22c55e] animate-pulse' : 'bg-green-900/50'}"></div>
                </div>
            </div>
        `,
        iconSize: [0, 0]
    });
  };

  const createDestinationIcon = (arrived: boolean, name: string) => {
      const colorClass = arrived ? 'bg-green-500 animate-bounce' : 'bg-red-600';
      return L.divIcon({
        className: 'custom-dest-icon',
        html: `
            <div class="flex flex-col items-center group">
                <div class="w-8 h-8 ${colorClass} rounded-full border-2 border-white flex items-center justify-center shadow-lg transition-all duration-500">
                    <span class="text-white font-bold text-[10px]">${arrived ? '✓' : 'H'}</span>
                </div>
                <div class="bg-slate-900/90 text-white text-[9px] px-2 py-0.5 rounded mt-1 border border-slate-700 shadow-xl backdrop-blur-sm">
                    ${name}
                </div>
            </div>
        `,
        iconSize: [120, 80],
        iconAnchor: [60, 50]
    });
  };

  const createAmbulanceIcon = (rotation: number) => {
    return L.divIcon({
        className: 'custom-ambulance-icon',
        html: `
            <div class="relative w-12 h-12 flex items-center justify-center origin-center transition-transform duration-300 ease-linear" style="transform: rotate(${rotation}deg);">
                <div class="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-20"></div>
                <div class="relative z-10 w-4 h-8 bg-slate-100 border border-slate-400 rounded-sm shadow-2xl flex flex-col items-center justify-between py-0.5 overflow-hidden">
                    <div class="w-full h-1 flex gap-0.5 px-0.5">
                       <div class="flex-1 bg-red-600 animate-pulse"></div>
                       <div class="flex-1 bg-blue-600 animate-pulse"></div>
                    </div>
                    <div class="text-[6px] font-bold text-slate-400">AMB</div>
                </div>
            </div>
        `,
        iconSize: [48, 48],
        iconAnchor: [24, 24]
    });
  };

  return (
    <div className="relative w-full h-full bg-slate-900 rounded-2xl overflow-hidden border-2 border-slate-700 shadow-2xl">
      <style>{`
        .animate-flash-stroke { animation: flashStroke 0.5s infinite; }
        @keyframes flashStroke {
          0% { stroke: #ef4444; stroke-opacity: 1; stroke-width: 8px; }
          50% { stroke: #7f1d1d; stroke-opacity: 0.5; stroke-width: 6px; }
          100% { stroke: #ef4444; stroke-opacity: 1; stroke-width: 8px; }
        }
        .route-glow { filter: blur(4px); }
        
        .success-pulse-ring { position: relative; }
        .success-pulse-ring div {
            position: absolute;
            top: 50%; left: 50%;
            transform: translate(-50%, -50%);
            border-radius: 50%;
            border: 4px solid #4ade80;
            box-shadow: 0 0 20px #22c55e;
            opacity: 0;
            pointer-events: none;
        }
        .ring-1 { animation: expandRing 2s ease-out infinite; }
        .ring-2 { animation: expandRing 2s ease-out infinite 0.5s; }
        .ring-3 { animation: expandRing 2s ease-out infinite 1s; }
        @keyframes expandRing {
            0% { width: 0px; height: 0px; opacity: 1; border-width: 10px; }
            100% { width: 300px; height: 300px; opacity: 0; border-width: 0px; }
        }
        @keyframes confettiFall {
            0% { transform: translateY(-100%) rotate(0deg); opacity: 1; }
            100% { transform: translateY(100vh) rotate(360deg); opacity: 0; }
        }
        .confetti {
            position: absolute;
            top: -20px;
            width: 10px;
            height: 10px;
            animation: confettiFall 3s linear forwards;
            border-radius: 2px;
        }
      `}</style>
      <div ref={mapContainerRef} className="absolute inset-0 z-0" />
      
      {isLoadingRoute && (
          <div className="absolute inset-0 bg-slate-900/80 z-[1002] flex flex-col items-center justify-center">
              <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-2"></div>
              <span className="text-blue-400 text-xs font-bold animate-pulse">CALCULATING REAL-TIME ROUTE...</span>
          </div>
      )}

      {showCelebration && (
        <div className="absolute inset-0 pointer-events-none z-[2000] overflow-hidden">
            {[...Array(30)].map((_, i) => (
                <div key={i} className="confetti" style={{
                    left: `${Math.random() * 100}%`,
                    animationDelay: `${Math.random() * 2}s`,
                    backgroundColor: ['#22c55e', '#3b82f6', '#eab308', '#ef4444'][Math.floor(Math.random() * 4)]
                }} />
            ))}
        </div>
      )}

      <div className="absolute top-4 right-4 bg-black/80 backdrop-blur-md p-3 rounded-lg border border-slate-700 text-xs text-slate-300 z-[1001] pointer-events-none">
        <div className="flex items-center gap-2 mb-1">
            <div className={`w-2 h-2 rounded-full ${showCelebration ? 'bg-green-500' : 'bg-green-500 animate-pulse'}`}></div>
            <span className="font-bold text-green-400">LIVE SATELLITE</span>
        </div>
        <div className="flex items-center gap-2">
            <Navigation size={12} className="text-blue-400"/>
            <span>Corridor Sync {showCelebration ? 'Completed' : 'Active'}</span>
        </div>
      </div>
    </div>
  );
};

export default SimulationMap;