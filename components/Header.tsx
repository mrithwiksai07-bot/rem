
import React, { useState } from 'react';

const heartParts = [
  { name: 'Left Ventricle', detail: 'The heart\'s primary pumping chamber, thick-walled and powerful for systemic circulation.' },
  { name: 'Right Atrium', detail: 'The entry point for deoxygenated blood returning via the superior and inferior vena cava.' },
  { name: 'Myocardium', detail: 'Specialized heart muscle tissue that performs the synchronized contraction for the entire organ.' },
  { name: 'Aorta', detail: 'The master artery branching off the left ventricle to supply oxygen-rich blood to the entire body.' },
  { name: 'Pulmonary Artery', detail: 'Carries oxygen-poor blood to the lungs; crucial for the respiratory exchange circuit.' }
];

interface HeaderProps {
  onSpeak?: (text: string, label: string) => void;
  onStopSpeak?: () => void;
  isSpeaking?: boolean;
  isNarratorEnabled?: boolean;
  onToggleNarrator?: () => void;
  onOpenSettings?: () => void;
}

const Header: React.FC<HeaderProps> = ({ 
  onSpeak, 
  onStopSpeak,
  isSpeaking, 
  isNarratorEnabled, 
  onToggleNarrator, 
  onOpenSettings 
}) => {
  const [isAnatomyOpen, setIsAnatomyOpen] = useState(false);

  return (
    <header className="bg-white border-b gold-border sticky top-0 z-[100] shadow-sm overflow-hidden">
      <div className="snake-crawling absolute top-0 left-0 right-0 h-0.5 opacity-20" />
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="bg-[#D4AF37] p-2.5 rounded-xl shadow-lg shadow-[#F9F3E3]">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-black tracking-tighter text-gray-900 leading-none">HeartPulse<span className="text-[#D4AF37]">Gold</span></span>
              <span className="text-[8px] font-black uppercase tracking-[0.2em] text-gray-400 mt-1">Staged Diagnostics</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2 sm:gap-6">
          {/* STOP BUTTON - Highest Priority User Control */}
          {isSpeaking && (
            <button 
              onClick={onStopSpeak}
              className="px-4 py-2 bg-red-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-red-500/30 animate-in slide-in-from-right-2 flex items-center gap-2 hover:bg-red-700 active:scale-95 transition-all"
            >
              <div className="w-2 h-2 bg-white rounded-sm" />
              Stop Audio
            </button>
          )}

          <div className="flex items-center gap-1 sm:gap-2">
            <button 
              onClick={onToggleNarrator}
              className={`p-2 sm:px-3 sm:py-2 rounded-xl border transition-all flex items-center gap-2 text-[9px] font-black uppercase tracking-widest ${isNarratorEnabled ? 'bg-slate-900 border-[#D4AF37] text-[#D4AF37] shadow-lg shadow-[#D4AF37]/20' : 'bg-slate-50 border-slate-200 text-slate-400'}`}
              title={isNarratorEnabled ? "Disable Auto-Narrator" : "Enable Auto-Narrator"}
            >
              <svg className={`w-4 h-4 ${isNarratorEnabled ? 'animate-pulse' : ''}`} fill="currentColor" viewBox="0 0 20 20"><path d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217z" /></svg>
              <span className="hidden sm:inline">Narrator {isNarratorEnabled ? 'ON' : 'OFF'}</span>
            </button>
            <button 
              onClick={onOpenSettings}
              className="p-2 sm:px-3 sm:py-2 bg-slate-50 border border-slate-200 text-slate-600 rounded-xl hover:bg-white hover:border-[#D4AF37] hover:text-[#D4AF37] transition-all"
              title="Audio Configuration"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>
            </button>
          </div>

          <button 
            onClick={() => setIsAnatomyOpen(true)}
            className="hidden lg:flex items-center gap-2 px-4 py-2 bg-slate-900 text-[#D4AF37] rounded-xl border border-[#D4AF37] text-[10px] font-black uppercase tracking-widest hover:bg-[#D4AF37] hover:text-white transition-all active:scale-95 group"
          >
            <svg className="w-4 h-4 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
            </svg>
            Heart Anatomy
          </button>
        </div>
      </div>

      {/* Anatomy Pop-up Modal */}
      {isAnatomyOpen && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" onClick={() => setIsAnatomyOpen(false)} />
          <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-3xl relative overflow-hidden animate-in zoom-in slide-in-from-top-10 duration-500 border-4 gold-border">
            <div className="bg-slate-900 p-6 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#D4AF37] flex items-center justify-center text-white">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-white font-black text-sm uppercase tracking-widest">Biological Heart Map</h3>
                  <p className="text-[#D4AF37] text-[9px] font-black uppercase tracking-widest opacity-80">Anatomically Accurate Schematic</p>
                </div>
              </div>
              <button onClick={() => setIsAnatomyOpen(false)} className="text-white hover:text-[#D4AF37] transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div className="flex justify-center">
                <div className="relative w-full max-w-[240px]">
                  <svg viewBox="0 0 200 240" className="w-full h-auto">
                    <path d="M85,50 C85,20 145,20 145,70 L145,100 L125,100 L125,70 C125,45 105,45 105,70 Z" fill="#e63946" stroke="#b91c1c" strokeWidth="1" />
                    <path d="M55,20 C55,10 75,10 75,20 L75,70 C75,80 55,80 55,70 Z" fill="#457b9d" stroke="#1d3557" strokeWidth="1" />
                    <path 
                      d="M100,230 C40,190 20,140 20,100 C20,60 50,50 80,70 C90,80 110,80 120,70 C150,50 180,60 180,100 C180,140 160,190 100,230" 
                      fill="#fca5a5" 
                      stroke="#ef4444" 
                      strokeWidth="2"
                    />
                    <path d="M45,115 C45,95 75,90 85,110 C85,135 55,140 45,115" fill="#60a5fa" fillOpacity="0.4" />
                    <path d="M115,130 C155,130 165,180 105,220 C65,180 75,130 115,130" fill="#dc2626" fillOpacity="0.2" />
                  </svg>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                    <div className="w-12 h-12 bg-[#D4AF37] rounded-full animate-ping opacity-20" />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center border-b pb-2">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Biological Structures</h4>
                  <span className="text-[7px] font-black text-[#D4AF37] uppercase tracking-widest animate-pulse">Read Enabled</span>
                </div>
                <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
                  {heartParts.map((part, i) => (
                    <div 
                      key={i} 
                      onClick={() => onSpeak?.(`${part.name}. ${part.detail}`, `Anatomy: ${part.name}`)}
                      className="group p-3 rounded-2xl bg-[#F9F3E3]/20 border border-transparent hover:border-[#D4AF37] transition-all cursor-pointer relative"
                    >
                      <div className="flex justify-between items-start">
                        <p className="text-[11px] font-black text-slate-900 uppercase tracking-tight mb-1 group-hover:text-[#D4AF37]">{part.name}</p>
                        <svg className="w-3 h-3 text-slate-300 group-hover:text-[#D4AF37] opacity-0 group-hover:opacity-100 transition-all" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217z" />
                        </svg>
                      </div>
                      <p className="text-[10px] text-slate-500 font-bold leading-tight italic">"{part.detail}"</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-50 border-t flex flex-col sm:flex-row items-center justify-between gap-4">
               <p className="text-[9px] font-bold text-slate-400 max-w-xs text-center sm:text-left leading-relaxed">
                 *Tapping any structure above will trigger a clinical voice briefing.
               </p>
               <button 
                onClick={() => setIsAnatomyOpen(false)}
                className="w-full sm:w-auto bg-slate-900 text-[#D4AF37] px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl"
               >
                 Close Anatomy View
               </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
