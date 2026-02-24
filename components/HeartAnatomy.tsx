
import React from 'react';

interface HeartAnatomyProps {
  onSpeak?: (text: string) => void;
  isSpeaking?: boolean;
}

const heartHotspots = [
  { id: 'lv', name: 'Left Ventricle', x: 120, y: 160, detail: 'The primary pumping chamber. In CHF, this chamber often dilates or thickens, reducing ejection fraction.' },
  { id: 'rv', name: 'Right Ventricle', x: 60, y: 150, detail: 'Pumps blood to the lungs. Right-sided failure often leads to systemic edema and JVP elevation.' },
  { id: 'la', name: 'Left Atrium', x: 110, y: 90, detail: 'Receives oxygenated blood. Enlargement here is common in chronic heart failure and atrial fibrillation.' },
  { id: 'ra', name: 'Right Atrium', x: 50, y: 100, detail: 'Receives deoxygenated blood from the body. High pressure here reflects back into the neck veins.' },
  { id: 'aorta', name: 'Aorta', x: 100, y: 40, detail: 'The main artery. High blood pressure in the aorta increases the workload (afterload) on the heart.' }
];

const HeartAnatomy: React.FC<HeartAnatomyProps> = ({ onSpeak, isSpeaking }) => {
  return (
    <div className="bg-white p-8 rounded-[3.5rem] shadow-xl border-4 gold-border relative overflow-hidden group transition-all hover:gold-shadow">
      <div className="snake-crawling absolute top-0 left-0 right-0 h-1.5 opacity-20" />
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h3 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <div className="bg-[#D4AF37] p-2 rounded-xl shadow-lg">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
              </svg>
            </div>
            Interactive Heart Anatomy
          </h3>
          <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1.5 ml-1">
            Clinical Pathology Visualization
          </p>
        </div>
        <div className="bg-slate-900 text-[#D4AF37] px-6 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest animate-pulse">
          Bioscan Link Active
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div className="relative flex justify-center py-10 bg-[#F9F3E3]/10 rounded-[3rem] border-2 border-dashed border-[#E5C366]/30">
          <svg viewBox="0 0 200 240" className="w-full max-w-[280px] h-auto filter drop-shadow-2xl">
            <path d="M85,50 C85,20 145,20 145,70 L145,100 L125,100 L125,70 C125,45 105,45 105,70 Z" fill="#e63946" stroke="#b91c1c" strokeWidth="1" />
            <path d="M55,20 C55,10 75,10 75,20 L75,70 C75,80 55,80 55,70 Z" fill="#457b9d" stroke="#1d3557" strokeWidth="1" />
            <path 
              d="M100,230 C40,190 20,140 20,100 C20,60 50,50 80,70 C90,80 110,80 120,70 C150,50 180,60 180,100 C180,140 160,190 100,230" 
              fill="#fca5a5" 
              stroke="#ef4444" 
              strokeWidth="2"
            />
            {heartHotspots.map((spot) => (
              <g 
                key={spot.id} 
                className="cursor-pointer group/spot" 
                onClick={() => onSpeak?.(`${spot.name}. ${spot.detail}`)}
              >
                <circle cx={spot.x} cy={spot.y} r="8" className="fill-[#D4AF37] opacity-40 group-hover/spot:opacity-80 transition-opacity animate-pulse" />
                <circle cx={spot.x} cy={spot.y} r="4" className="fill-white group-hover/spot:fill-[#D4AF37] transition-colors" />
                <rect x={spot.x - 20} y={spot.y - 25} width="40" height="12" rx="4" className="fill-slate-900 opacity-0 group-hover/spot:opacity-100 transition-opacity" />
                <text x={spot.x} y={spot.y - 17} textAnchor="middle" fontSize="6" fontWeight="900" className="fill-white opacity-0 group-hover/spot:opacity-100 uppercase tracking-tighter">View</text>
              </g>
            ))}
          </svg>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center border-b gold-border pb-3">
            <h4 className="text-[12px] font-black text-slate-900 uppercase tracking-widest">Anatomy Details</h4>
            <span className="text-[8px] font-black text-[#D4AF37] uppercase tracking-widest animate-pulse">Tap hotspots to read</span>
          </div>
          <div className="space-y-3 max-h-[320px] overflow-y-auto pr-3 custom-scrollbar">
            {heartHotspots.map((spot) => (
              <div 
                key={spot.id} 
                onClick={() => onSpeak?.(`${spot.name}. ${spot.detail}`)}
                className="p-4 rounded-2xl bg-[#F9F3E3]/20 border border-transparent hover:border-[#D4AF37] hover:bg-white transition-all cursor-pointer group shadow-sm active:scale-95"
              >
                <div className="flex justify-between items-center mb-1">
                  <h5 className="text-[11px] font-black text-slate-900 uppercase tracking-tight group-hover:text-[#D4AF37]">{spot.name}</h5>
                </div>
                <p className="text-[10px] text-slate-500 font-bold leading-relaxed italic line-clamp-2">"{spot.detail}"</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeartAnatomy;
