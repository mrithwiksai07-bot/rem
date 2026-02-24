
import React, { useState } from 'react';

interface NodeInfo {
  id: string;
  label: string;
  detail: string;
  clinicalLogic: string[];
}

const nodeDetails: Record<string, NodeInfo> = {
  input: {
    id: 'input',
    label: 'Symptom Journal',
    detail: 'User inputs clinical signs such as breathing problems, palpitations (VT), or visual symptoms.',
    clinicalLogic: [
      'Self-reported dyspnea (shortness of breath)',
      'Observed JVP (Jugular Venous Pressure) elevation',
      'Blood pressure readings (Hypertension focus)'
    ]
  },
  ai: {
    id: 'ai',
    label: 'Diagnostic Engine',
    detail: 'Multimodal analysis cross-references symptoms with chronic risks like Diabetes and history of MI.',
    clinicalLogic: [
      'JVP > 3-4cm = Increased Right Atrial Pressure',
      'VT Detection: Ventricular Tachycardia risk scoring',
      'Parasympathetic/Sympathetic balance assessment'
    ]
  },
  output: {
    id: 'output',
    label: 'Clinical Guidance',
    detail: 'Generated voice and image output providing staged diagnosis (NYHA A-D) and smart fluid management.',
    clinicalLogic: [
      'Staging based on activity tolerance (NYHA)',
      'Salt restriction recommendations (<1500mg)',
      'Cost-benefit analysis for preventative care'
    ]
  }
};

const SystemFlowChart: React.FC = () => {
  const [activeNode, setActiveNode] = useState<NodeInfo | null>(null);

  return (
    <div className="bg-white p-8 rounded-[3.5rem] shadow-xl border gold-border relative overflow-hidden group transition-all hover:gold-shadow min-h-[600px] flex flex-col">
      <div className="snake-crawling absolute top-0 left-0 right-0 h-1.5 opacity-40 z-10" />
      
      <div className="mb-8 text-center">
        <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase">
          Disease Detection Architecture
        </h3>
        <p className="text-[10px] text-[#D4AF37] font-black uppercase tracking-[0.3em] mt-2">
          Click nodes to reveal clinical logic
        </p>
      </div>

      <div className="relative flex-1 flex flex-col items-center justify-between py-6">
        <div className="absolute top-0 right-0 sm:right-10 bg-white p-4 rounded-3xl border gold-border shadow-lg z-20">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#D4AF37] flex items-center justify-center text-white">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" /></svg>
            </div>
            <div>
              <p className="text-[8px] font-black uppercase tracking-widest text-slate-400">Memory Storage</p>
              <p className="text-[10px] font-bold text-slate-800">Long-term Health Trends</p>
            </div>
          </div>
        </div>

        <button 
          onClick={() => setActiveNode(nodeDetails.input)}
          className={`group/node relative z-20 transition-all ${activeNode?.id === 'input' ? 'scale-110' : 'hover:scale-105'}`}
        >
          <div className={`px-8 py-5 rounded-2xl border-2 shadow-2xl transition-colors ${activeNode?.id === 'input' ? 'bg-slate-900 text-white border-[#D4AF37]' : 'bg-white text-slate-900 border-slate-200'}`}>
            <p className="text-[11px] font-black uppercase tracking-widest">User Symptom Journal</p>
            <div className="flex justify-center mt-2 gap-1">
              {[...Array(3)].map((_, i) => <div key={i} className="w-1 h-1 rounded-full bg-[#D4AF37] animate-pulse" style={{ animationDelay: `${i * 0.2}s` }} />)}
            </div>
          </div>
          <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 w-0.5 h-12 bg-gradient-to-b from-[#D4AF37] to-[#F9F3E3] animate-pulse" />
        </button>

        <button 
          onClick={() => setActiveNode(nodeDetails.ai)}
          className={`group/node relative z-20 transition-all my-8 ${activeNode?.id === 'ai' ? 'scale-110' : 'hover:scale-105'}`}
        >
          <div className={`px-12 py-8 rounded-[2.5rem] border-4 shadow-2xl flex flex-col items-center gap-3 transition-colors ${activeNode?.id === 'ai' ? 'bg-slate-900 text-white border-[#D4AF37]' : 'bg-white text-slate-900 gold-border'}`}>
            <div className="w-14 h-14 rounded-2xl bg-[#D4AF37] flex items-center justify-center text-white shadow-lg relative">
               <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
               <div className="absolute -inset-2 border border-[#D4AF37] rounded-3xl animate-ping opacity-20" />
            </div>
            <div className="text-center">
              <p className="text-[14px] font-black uppercase tracking-tighter">Diagnostic Analysis Engine</p>
              <p className="text-[8px] font-bold text-[#D4AF37] mt-1">CROSS-PATHOLOGY ANALYSIS</p>
            </div>
          </div>
          <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 w-0.5 h-12 bg-gradient-to-b from-[#F9F3E3] to-[#D4AF37] animate-pulse" />
        </button>

        <button 
          onClick={() => setActiveNode(nodeDetails.output)}
          className={`group/node relative z-20 transition-all ${activeNode?.id === 'output' ? 'scale-110' : 'hover:scale-105'}`}
        >
          <div className={`px-8 py-5 rounded-2xl border-2 shadow-2xl transition-colors ${activeNode?.id === 'output' ? 'bg-slate-900 text-white border-[#D4AF37]' : 'bg-white text-slate-900 border-slate-200'}`}>
            <p className="text-[11px] font-black uppercase tracking-widest">Multi-Modal Output</p>
            <div className="flex justify-center mt-2 gap-4">
              <svg className="w-4 h-4 text-[#D4AF37]" fill="currentColor" viewBox="0 0 20 20"><path d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217z" /></svg>
              <svg className="w-4 h-4 text-[#D4AF37]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" /></svg>
            </div>
          </div>
        </button>

        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 800 600" preserveAspectRatio="none">
           <path 
            d="M 400,520 C 650,520 750,400 750,250 C 750,100 650,50 400,50" 
            fill="none" 
            stroke="#D4AF37" 
            strokeWidth="3" 
            strokeDasharray="10,10"
            className="animate-dash"
           />
        </svg>
        <div className="absolute right-10 top-1/2 -translate-y-1/2 z-30">
           <p className="text-[10px] font-black uppercase text-[#D4AF37] tracking-[0.4em] [writing-mode:vertical-rl] animate-pulse">
             Query Refinement Feedback Loop
           </p>
        </div>
      </div>

      {activeNode && (
        <div className="absolute inset-x-8 bottom-8 z-50 animate-in fade-in slide-in-from-bottom-10">
          <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-3xl border-2 border-[#D4AF37] relative overflow-hidden">
            <div className="snake-crawling absolute top-0 left-0 right-0 h-1" />
            <button 
              onClick={() => setActiveNode(null)}
              className="absolute top-6 right-6 p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h4 className="text-xl font-black uppercase tracking-tight text-[#D4AF37] mb-2">{activeNode.label}</h4>
                <p className="text-sm font-bold text-slate-300 leading-relaxed">{activeNode.detail}</p>
              </div>
              <div className="space-y-4">
                <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Critical Diagnostic Factors</h5>
                <ul className="grid grid-cols-1 gap-2">
                  {activeNode.clinicalLogic.map((logic, i) => (
                    <li key={i} className="flex items-center gap-3 bg-white/5 p-3 rounded-xl border border-white/10 text-[11px] font-bold">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />
                      {logic}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mt-8 flex items-center justify-between p-4 bg-slate-50 rounded-3xl border gold-border">
         <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Medical Logic Integrity: Verified</p>
         </div>
         <div className="px-3 py-1 bg-white rounded-lg border gold-border text-[8px] font-black text-[#D4AF37] uppercase tracking-widest">
           Automated Clinical Monitoring
         </div>
      </div>

      <style>{`
        @keyframes dash {
          to { stroke-dashoffset: -200; }
        }
        .animate-dash {
          animation: dash 15s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default SystemFlowChart;
