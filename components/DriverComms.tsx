import React, { useState, useEffect } from 'react';
import { Mic, Send, Radio } from 'lucide-react';
import { refineDriverMessage } from '../services/geminiService';

const DriverComms: React.FC = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [lastBroadcast, setLastBroadcast] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  // Mock speech recognition setup
  useEffect(() => {
    // Fix: Use ReturnType<typeof setTimeout> instead of NodeJS.Timeout to avoid namespace error
    let timeout: ReturnType<typeof setTimeout>;
    if (isListening) {
        // Simulate listening delay
        timeout = setTimeout(() => {
            setTranscript("Move left immediately heavy traffic ahead");
            setIsListening(false);
        }, 3000);
    }
    return () => clearTimeout(timeout);
  }, [isListening]);

  useEffect(() => {
    if (transcript && !isListening) {
        handleSendMessage();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transcript, isListening]);


  const toggleListening = () => {
    setIsListening(!isListening);
    if (!isListening) setTranscript(''); 
  };

  const handleSendMessage = async () => {
    if (!transcript) return;
    setProcessing(true);
    const refined = await refineDriverMessage(transcript);
    setLastBroadcast(refined);
    setProcessing(false);
    setTranscript('');
    
    // Auto clear after 5 seconds
    setTimeout(() => setLastBroadcast(null), 8000);
  };

  return (
    <div className="bg-slate-800 rounded-xl p-4 shadow-lg border border-slate-700">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
            <Radio size={16} className="text-blue-400"/> V2V Smart Broadcast
        </h3>
        <span className="text-xs px-2 py-1 bg-green-500/20 text-green-400 rounded-full animate-pulse">
            Connected to 14 vehicles
        </span>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={toggleListening}
          className={`h-12 w-12 rounded-full flex items-center justify-center transition-all ${
            isListening 
              ? 'bg-red-500 animate-pulse ring-4 ring-red-500/30' 
              : 'bg-slate-700 hover:bg-slate-600'
          }`}
        >
          <Mic className="text-white" size={24} />
        </button>
        
        <div className="flex-1 h-12 bg-slate-900 rounded-lg flex items-center px-4 overflow-hidden relative">
            {isListening ? (
                <span className="text-slate-400 italic animate-pulse">Listening...</span>
            ) : processing ? (
                 <span className="text-yellow-400 text-sm flex items-center gap-2">
                    AI Processing...
                 </span>
            ) : (
                <span className="text-slate-500 text-sm">Tap mic to speak to nearby drivers</span>
            )}
        </div>
      </div>

      {lastBroadcast && (
        <div className="mt-4 bg-blue-600/20 border border-blue-500/50 p-3 rounded-lg">
            <p className="text-xs text-blue-300 mb-1">Broadcast sent:</p>
            <p className="text-white font-medium text-lg leading-tight">"{lastBroadcast}"</p>
        </div>
      )}
    </div>
  );
};

export default DriverComms;