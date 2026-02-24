
import React, { useState, useEffect } from 'react';
import { DiagnosisResult, ClinicalRecord } from '../types';

interface FluidManagerProps {
  diagnosis: DiagnosisResult;
  clinicalHistory: ClinicalRecord[];
  onDeleteRecord?: (id: string) => void;
}

const FluidManager: React.FC<FluidManagerProps> = ({ diagnosis, clinicalHistory, onDeleteRecord }) => {
  const [fluidIntake, setFluidIntake] = useState(0);
  const [saltIntake, setSaltIntake] = useState(0);

  const fluidLimit = diagnosis.personalizedFluidLimit || (diagnosis.stage === 'D' ? 1200 : diagnosis.stage === 'C' ? 1500 : 2000);
  const saltLimit = diagnosis.personalizedSaltLimit || (diagnosis.stage === 'D' ? 1000 : diagnosis.stage === 'C' ? 1500 : 2300);
  const isPersonalized = !!diagnosis.personalizedFluidLimit;

  useEffect(() => {
    setFluidIntake(0);
    setSaltIntake(0);
  }, [diagnosis.stage, diagnosis.personalizedFluidLimit]);

  const getStatusColor = (status: ClinicalRecord['status']) => {
    switch (status) {
      case 'Improving': return 'bg-green-100 text-green-700 border-green-200';
      case 'Worsening': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  return (
    <div className="space-y-12">
      <div className="bg-white p-8 rounded-[3.5rem] shadow-xl border gold-border relative overflow-hidden">
        <div className="snake-crawling absolute top-0 left-0 right-0 h-1.5 opacity-20" />
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h3 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                <div className="bg-[#D4AF37] p-2 rounded-xl shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                Intake Protocol
              </h3>
              {isPersonalized && (
                <span className="bg-[#F9F3E3] text-[#856404] px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border border-[#D4AF37]/30 flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                  Smart Sync
                </span>
              )}
            </div>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest ml-1">Stage {diagnosis.stage || 'N/A'} Restrictions</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-[2.5rem] border gold-border space-y-4 shadow-sm hover:gold-shadow transition-all group">
            <div className="flex justify-between items-end">
              <div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Daily Fluid</span>
                <span className="text-[11px] font-bold text-[#856404]">Goal: {fluidLimit}ml</span>
              </div>
              <span className={`text-3xl font-black tracking-tighter ${fluidIntake > fluidLimit ? 'text-red-500 animate-pulse' : 'text-slate-900'}`}>{fluidIntake}<span className="text-[10px] opacity-40 ml-1">ml</span></span>
            </div>
            <div className="w-full bg-slate-50 rounded-full h-4 overflow-hidden border border-slate-100"><div className={`h-full transition-all duration-1000 ${fluidIntake > fluidLimit ? 'bg-red-500' : 'bg-[#D4AF37]'}`} style={{ width: `${Math.min((fluidIntake / fluidLimit) * 100, 100)}%` }} /></div>
            <div className="grid grid-cols-2 gap-3">
              {[250, 500].map(amount => (<button key={amount} onClick={() => setFluidIntake(p => p + amount)} className="bg-slate-900 text-white text-[10px] font-black uppercase py-3 rounded-2xl hover:bg-[#D4AF37] transition-all active:scale-95 shadow-lg">+ {amount}ml</button>))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-[2.5rem] border gold-border space-y-4 shadow-sm hover:gold-shadow transition-all group">
            <div className="flex justify-between items-end">
              <div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Sodium Cap</span>
                <span className="text-[11px] font-bold text-[#856404]">Goal: {saltLimit}mg</span>
              </div>
              <span className={`text-3xl font-black tracking-tighter ${saltIntake > saltLimit ? 'text-red-500 animate-pulse' : 'text-slate-900'}`}>{saltIntake}<span className="text-[10px] opacity-40 ml-1">mg</span></span>
            </div>
            <div className="w-full bg-slate-50 rounded-full h-4 overflow-hidden border border-slate-100"><div className={`h-full transition-all duration-1000 ${saltIntake > saltLimit ? 'bg-red-500' : 'bg-[#D4AF37]'}`} style={{ width: `${Math.min((saltIntake / saltLimit) * 100, 100)}%` }} /></div>
            <div className="grid grid-cols-2 gap-3">
              {[100, 250].map(amount => (<button key={amount} onClick={() => setSaltIntake(p => p + amount)} className="bg-slate-900 text-white text-[10px] font-black uppercase py-3 rounded-2xl hover:bg-[#D4AF37] transition-all active:scale-95 shadow-lg">+ {amount}mg</button>))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-[3.5rem] shadow-xl border gold-border relative overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-700">
        <div className="flex justify-between items-center mb-8">
           <div>
             <h3 className="text-xl font-black text-slate-900 tracking-tight">Clinical Records Table</h3>
             <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mt-1">Accurate Multi-Parameter History</p>
           </div>
           <span className="px-4 py-2 bg-slate-50 text-slate-400 text-[9px] font-black uppercase rounded-xl border border-slate-100">Live Sync Enabled</span>
        </div>

        <div className="overflow-x-auto -mx-8 px-8">
          <table className="w-full text-left border-separate border-spacing-y-4">
            <thead>
              <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <th className="px-6 pb-2">Date</th>
                <th className="px-6 pb-2">Vital Signs</th>
                <th className="px-6 pb-2 text-center">Score</th>
                <th className="px-6 pb-2">Diagnostic Notes</th>
                <th className="px-6 pb-2 text-right">Status</th>
                <th className="px-6 pb-2 text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {clinicalHistory.slice().reverse().map((rec, idx) => (
                <tr key={rec.id} className="bg-slate-50/50 hover:bg-[#F9F3E3]/20 transition-all group">
                  <td className="px-6 py-5 first:rounded-l-3xl border-y border-l border-slate-100 group-hover:border-[#E5C366]/40">
                    <span className="text-xs font-black text-slate-900">{rec.date}</span>
                  </td>
                  <td className="px-6 py-5 border-y border-slate-100 group-hover:border-[#E5C366]/40">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2"><span className="text-[8px] font-black text-slate-400 uppercase">BP:</span><span className="text-xs font-bold text-slate-700">{rec.bp === "Unknown" ? "—" : rec.bp}</span></div>
                      <div className="flex items-center gap-2"><span className="text-[8px] font-black text-slate-400 uppercase">HR:</span><span className="text-xs font-bold text-slate-700">{rec.hr === 0 ? "—" : rec.hr}</span></div>
                      <div className="flex items-center gap-2"><span className="text-[8px] font-black text-slate-400 uppercase">WT:</span><span className="text-xs font-bold text-slate-700">{rec.weight === 0 ? "—" : `${rec.weight}kg`}</span></div>
                    </div>
                  </td>
                  <td className="px-6 py-5 border-y border-slate-100 group-hover:border-[#E5C366]/40 text-center">
                    <span className={`text-xl font-black ${rec.symptomScore > 7 ? 'text-red-500' : 'text-[#D4AF37]'}`}>{rec.symptomScore}</span>
                  </td>
                  <td className="px-6 py-5 border-y border-slate-100 group-hover:border-[#E5C366]/40">
                    <p className="text-[10px] font-bold text-slate-500 italic leading-tight max-w-[200px] line-clamp-2">{rec.notes}</p>
                  </td>
                  <td className="px-6 py-5 border-y border-slate-100 group-hover:border-[#E5C366]/40 text-right">
                    <span className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase border ${getStatusColor(rec.status)}`}>{rec.status}</span>
                  </td>
                  <td className="px-6 py-5 last:rounded-r-3xl border-y border-r border-slate-100 group-hover:border-[#E5C366]/40 text-center">
                    <button 
                      onClick={() => onDeleteRecord?.(rec.id)}
                      className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                      title="Remove record"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </td>
                </tr>
              ))}
              {clinicalHistory.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-[10px] font-black text-slate-300 uppercase tracking-widest">No accurate records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default FluidManager;
