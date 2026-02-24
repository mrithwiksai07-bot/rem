
import React, { useState } from 'react';

interface FlowNode {
  id: string;
  title: string;
  type: 'risk' | 'symptom' | 'condition' | 'treatment';
  description: string;
  cures: string[];
  precautions: string[];
  connections: string[];
}

const flowData: FlowNode[] = [
  {
    id: 'risk',
    title: 'Risk Origins',
    type: 'risk',
    description: 'Diabetes, Hypertension (BP), and Lifestyle factors (Smoking/Alcohol).',
    cures: ['Metformin', 'Statins', 'ACE Inhibitors'],
    precautions: ['Blood Sugar < 140', 'BP < 130/80', 'Tobacco Cessation'],
    connections: ['structural']
  },
  {
    id: 'structural',
    title: 'Structural Changes',
    type: 'condition',
    description: 'LV Hypertrophy or Myocardial Infarction (MI) damage.',
    cures: ['Beta Blockers', 'Revascularization'],
    precautions: ['Monitor Heart Rate', 'Cardiac Rehab', 'ECG Monitoring'],
    connections: ['symptoms']
  },
  {
    id: 'symptoms',
    title: 'Clinical Presentation',
    type: 'symptom',
    description: 'JVP > 4cm, Breathing Problems, VT (Ventricular Tachycardia).',
    cures: ['Diuretics', 'Anti-arrhythmics'],
    precautions: ['Fluid < 1.5L/day', 'Salt < 1.5g/day', 'JVP Check daily'],
    connections: ['advanced']
  },
  {
    id: 'advanced',
    title: 'Advanced CHF',
    type: 'treatment',
    description: 'Stage D heart failure requiring intensive intervention.',
    cures: ['VAD Support', 'Transplant', 'IV Inotropes'],
    precautions: ['ICU Monitoring', 'Oxygen Support', 'Palliative Discussion'],
    connections: []
  }
];

const DiseaseFlowChart: React.FC = () => {
  const [activeNode, setActiveNode] = useState<string>(flowData[0].id);

  const currentNode = flowData.find(n => n.id === activeNode) || flowData[0];

  return (
    <div className="bg-white p-8 rounded-[3.5rem] shadow-xl border gold-border relative overflow-hidden group transition-all hover:gold-shadow min-h-[500px] flex flex-col">
      <div className="snake-crawling absolute top-0 left-0 right-0 h-1.5 opacity-20" />
      
      <div className="mb-8">
        <h3 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
          <div className="bg-[#D4AF37] p-2 rounded-xl shadow-lg text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          Disease Intelligence Flow
        </h3>
        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-2 ml-1">
          Pathophysiological Progression & Recovery Map
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 flex-1">
        {/* Flow visualization */}
        <div className="lg:col-span-5 flex flex-col justify-between py-4 relative">
          {flowData.map((node, index) => (
            <div key={node.id} className="relative z-10">
              <button
                onClick={() => setActiveNode(node.id)}
                className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center gap-4 group/node ${
                  activeNode === node.id 
                  ? 'bg-slate-900 border-slate-900 text-white shadow-xl' 
                  : 'bg-[#F9F3E3]/30 border-transparent hover:gold-border text-slate-700'
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs ${
                  activeNode === node.id ? 'bg-[#D4AF37] text-white' : 'bg-white text-[#D4AF37] border border-[#E5C366]/30'
                }`}>
                  {index + 1}
                </div>
                <div>
                  <h4 className="font-black text-[11px] uppercase tracking-wider">{node.title}</h4>
                  <p className={`text-[9px] font-bold ${activeNode === node.id ? 'text-gray-400' : 'text-gray-500'}`}>
                    {node.type.toUpperCase()}
                  </p>
                </div>
              </button>
              
              {index < flowData.length - 1 && (
                <div className="absolute left-8 top-full h-8 w-0.5 bg-[#F9F3E3] -translate-x-1/2">
                   <div className={`w-full bg-[#D4AF37] transition-all duration-700 ${activeNode === flowData[index+1].id ? 'h-full' : 'h-0'}`} />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Detailed Node Information */}
        <div className="lg:col-span-7 bg-[#F9F3E3]/10 rounded-[2.5rem] p-8 border gold-border animate-in fade-in zoom-in slide-in-from-right-10 duration-500">
           <div className="flex justify-between items-start mb-6">
              <div>
                <h4 className="text-2xl font-black text-[#856404] tracking-tighter">{currentNode.title}</h4>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">{currentNode.type} Analysis</p>
              </div>
              <div className="px-3 py-1 bg-[#D4AF37] text-white text-[9px] font-black uppercase tracking-widest rounded-lg">
                Clinical Focus
              </div>
           </div>

           <p className="text-sm font-bold text-slate-700 leading-relaxed mb-8 bg-white/50 p-4 rounded-2xl border border-[#E5C366]/20">
             {currentNode.description}
           </p>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Treatments */}
              <div className="space-y-4">
                <h5 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500" /> Cures & Treatments
                </h5>
                <ul className="space-y-2">
                  {currentNode.cures.map((cure, i) => (
                    <li key={i} className="bg-white p-3 rounded-xl border gold-border text-[10px] font-black uppercase tracking-tight text-slate-600 flex items-center gap-2 shadow-sm">
                      <svg className="w-3 h-3 text-green-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                      {cure}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Precautions */}
              <div className="space-y-4">
                <h5 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-orange-500" /> Vital Precautions
                </h5>
                <ul className="space-y-2">
                  {currentNode.precautions.map((pre, i) => (
                    <li key={i} className="bg-white p-3 rounded-xl border gold-border text-[10px] font-black uppercase tracking-tight text-slate-600 flex items-center gap-2 shadow-sm">
                      <svg className="w-3 h-3 text-orange-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                      {pre}
                    </li>
                  ))}
                </ul>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default DiseaseFlowChart;
