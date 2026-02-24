
import React, { useState } from 'react';

interface ProtocolStep {
  text: string;
  reason: string;
  type: 'med' | 'diet' | 'monitor' | 'lifestyle';
}

interface StageInfo {
  stage: 'A' | 'B' | 'C' | 'D';
  title: string;
  description: string;
  trigger: string; // What causes someone to be in this stage
  methods: ProtocolStep[];
  color: string;
  accent: string;
}

const preventionSteps: StageInfo[] = [
  {
    stage: 'A',
    title: 'Stage A: At Risk',
    description: 'High risk of heart failure but no structural heart disease or symptoms.',
    trigger: 'History of Hypertension, Diabetes, or Coronary Artery Disease.',
    methods: [
      { text: 'Strict BP control < 130/80', reason: 'Prevents initial structural damage to heart muscle.', type: 'monitor' },
      { text: 'Metabolic management', reason: 'Reducing blood sugar levels lowers inflammatory stress on the heart.', type: 'med' },
      { text: 'Smoking & Alcohol Cessation', reason: 'Removes direct toxins that weaken cardiac tissue.', type: 'lifestyle' },
      { text: 'Daily Sodium < 2300mg', reason: 'Reduces fluid retention before it starts.', type: 'diet' }
    ],
    color: 'bg-white border-slate-200 text-slate-900',
    accent: 'bg-blue-500'
  },
  {
    stage: 'B',
    title: 'Stage B: Structural',
    description: 'Structural heart disease (e.g. reduced EF) but without symptoms.',
    trigger: 'Previous MI (Heart Attack), Valve disease, or LV Hypertrophy.',
    methods: [
      { text: 'Initiate Beta-Blockers', reason: 'Slows heart rate to allow more filling time and recovery.', type: 'med' },
      { text: 'ACE-I or ARB therapy', reason: 'Blocks hormones that cause heart remodeling/stiffening.', type: 'med' },
      { text: 'Daily Weight Monitoring', reason: 'Early detection of silent fluid accumulation.', type: 'monitor' },
      { text: 'Echo follow-ups', reason: 'Ensures structural changes are not accelerating.', type: 'monitor' }
    ],
    color: 'bg-white border-[#E5C366] text-[#856404]',
    accent: 'bg-[#D4AF37]'
  },
  {
    stage: 'C',
    title: 'Stage C: Symptomatic',
    description: 'Structural heart disease with prior or current symptoms.',
    trigger: 'Shortness of breath, fatigue, or reduced exercise tolerance.',
    methods: [
      { text: 'Diuretic management', reason: 'Actively removes excess fluid to reduce breathing distress.', type: 'med' },
      { text: 'Strict Fluid Limit < 1.5L', reason: 'Directly controls the volume workload of the heart.', type: 'diet' },
      { text: 'Daily JVP/Edema Check', reason: 'Physical monitoring of right-sided heart pressure.', type: 'monitor' },
      { text: 'Sodium < 1500mg', reason: 'Critical for preventing fluid re-accumulation.', type: 'diet' }
    ],
    color: 'bg-white border-[#D4AF37] text-[#856404]',
    accent: 'bg-[#D4AF37]'
  },
  {
    stage: 'D',
    title: 'Stage D: Advanced',
    description: 'Refractory heart failure requiring specialized interventions.',
    trigger: 'Symptoms at rest or frequent hospitalizations despite max therapy.',
    methods: [
      { text: 'Inotropic support discussion', reason: 'Uses specialized meds to increase heart contraction force.', type: 'med' },
      { text: 'VAD or Transplant evaluation', reason: 'Consideration for mechanical assistance or organ replacement.', type: 'med' },
      { text: 'Fluid < 1.0L / Critical focus', reason: 'Highest level of volume control to prevent congestion.', type: 'diet' },
      { text: 'Hospice/Palliative planning', reason: 'Ensures quality of life and comfort in advanced stages.', type: 'lifestyle' }
    ],
    color: 'bg-[#F9F3E3] border-[#D4AF37] text-[#856404]',
    accent: 'bg-[#856404]'
  }
];

interface PreventionGuideProps {
  onSelectStage: (stage: 'A' | 'B' | 'C' | 'D') => void;
  activeStage?: string | null;
  onPlayVoice?: (text: string, label: string) => void;
  onGoToMonitor?: () => void;
  isSpeaking?: boolean;
  isGeneratingAudio?: boolean;
  currentAudioLabel?: string;
}

const PreventionGuide: React.FC<PreventionGuideProps> = ({ 
  onSelectStage, 
  activeStage, 
  onPlayVoice, 
  onGoToMonitor, 
  isSpeaking, 
  isGeneratingAudio,
  currentAudioLabel
}) => {
  const [showModal, setShowModal] = useState<StageInfo | null>(null);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const handleStageClick = (step: StageInfo) => {
    setShowModal(step);
    onSelectStage(step.stage);
  };

  const generateBriefingText = (info: StageInfo) => {
    let briefing = `Clinical briefing for ${info.title}. `;
    briefing += `This stage entails ${info.description} typical of ${info.trigger}. `;
    briefing += `Protocol highlights include: `;
    info.methods.forEach((method, index) => {
      briefing += `Checkpoint ${index + 1}, ${method.text}, intended to ensure that it ${method.reason} `;
    });
    return briefing;
  };

  const handleBriefingRequest = () => {
    if (showModal && onPlayVoice) {
      const text = generateBriefingText(showModal);
      onPlayVoice(text, `Stage ${showModal.stage} Briefing`);
    }
  };

  const toggleCheck = (id: string) => {
    setCheckedItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const progress = showModal 
    ? (showModal.methods.filter((_, i) => checkedItems[`${showModal.stage}-${i}`]).length / showModal.methods.length) * 100
    : 0;

  const isActiveBriefing = currentAudioLabel === `Stage ${showModal?.stage} Briefing`;

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border gold-border relative overflow-hidden group">
      <div className="snake-crawling absolute top-0 left-0 right-0 h-1.5 opacity-20" />
      <div className="flex justify-between items-center mb-8">
        <h3 className="text-xl font-black flex items-center gap-3 text-slate-900">
          <div className="bg-slate-900 p-2 rounded-xl text-[#D4AF37] shadow-lg">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          Clinical Staging Explorer
        </h3>
        <div className="flex items-center gap-2">
            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">AHA/ACC Standards</span>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {preventionSteps.map((step) => {
          const isUserStage = activeStage === step.stage;
          return (
            <button 
              key={step.stage} 
              onClick={() => handleStageClick(step)}
              className={`${step.color} p-6 rounded-[2.5rem] border-2 flex flex-col h-full text-left transition-all relative overflow-hidden active:scale-95 group/btn ${
                isUserStage ? 'ring-4 ring-offset-2 ring-[#D4AF37] scale-[1.05] shadow-2xl' : 'hover:scale-[1.02] shadow-sm'
              }`}
            >
              {isUserStage && (
                <div className="absolute top-4 right-4 flex items-center gap-1.5">
                   <div className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
                   <span className="text-[8px] font-black text-green-600 uppercase tracking-widest bg-green-50 px-2 py-0.5 rounded-full border border-green-200">Current</span>
                </div>
              )}
              <div className="flex justify-between items-start mb-4">
                <span className="text-3xl font-black opacity-10 tracking-tighter">NYHA {step.stage}</span>
              </div>
              <h4 className="font-black text-lg mb-2 leading-tight">{step.title}</h4>
              <p className="text-[9px] font-bold text-slate-400 mb-4 leading-relaxed uppercase tracking-wider">{step.description}</p>
              
              <div className="mt-auto pt-4 border-t border-slate-100">
                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Key Diagnostic Sign</p>
                <p className="text-[10px] font-bold text-slate-700 leading-tight italic line-clamp-2">{step.trigger}</p>
              </div>
            </button>
          );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" onClick={() => setShowModal(null)} />
          <div className="bg-white w-full max-w-2xl rounded-[3.5rem] shadow-3xl relative overflow-hidden animate-in zoom-in slide-in-from-bottom-10 duration-500 border-4 gold-border">
            <div className={`${showModal.accent} h-2 w-full`} />
            
            <div className="p-10">
              <div className="flex justify-between items-start mb-10">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black text-white uppercase ${showModal.accent}`}>Stage {showModal.stage}</span>
                    <h4 className="text-3xl font-black text-slate-900 tracking-tighter">Clinical Protocol</h4>
                  </div>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">{showModal.description}</p>
                </div>
                <button onClick={() => setShowModal(null)} className="p-3 bg-slate-50 text-slate-400 rounded-2xl hover:bg-slate-100 transition-all">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="mb-8 bg-slate-50 rounded-3xl p-6 border border-slate-100">
                 <div className="flex justify-between items-center mb-4 px-1">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Protocol Completion</span>
                    <span className="text-xs font-black text-slate-900">{Math.round(progress)}%</span>
                 </div>
                 <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                    <div className={`h-full transition-all duration-700 ${showModal.accent}`} style={{ width: `${progress}%` }} />
                 </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 border-b pb-2">Treatment & Monitoring</h5>
                  {showModal.methods.map((method, i) => (
                    <div 
                      key={i} 
                      className={`flex flex-col p-4 rounded-2xl border transition-all cursor-pointer group ${checkedItems[`${showModal.stage}-${i}`] ? 'bg-green-50 border-green-200' : 'bg-white border-slate-100 hover:border-[#D4AF37]'}`}
                      onClick={() => toggleCheck(`${showModal.stage}-${i}`)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${checkedItems[`${showModal.stage}-${i}`] ? 'bg-green-500 border-green-500 text-white' : 'bg-white border-slate-300'}`}>
                            {checkedItems[`${showModal.stage}-${i}`] && <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 13l4 4L19 7" /></svg>}
                          </div>
                          <p className={`text-[11px] font-black uppercase ${checkedItems[`${showModal.stage}-${i}`] ? 'text-green-700 line-through' : 'text-slate-700'}`}>{method.text}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-6">
                  <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden h-full flex flex-col justify-center border-2 border-[#D4AF37]">
                    <h5 className="text-[10px] font-black text-[#D4AF37] uppercase tracking-widest mb-4">Briefing System</h5>
                    <p className="text-xs font-bold leading-relaxed mb-6 opacity-80 italic">"Listen to an automated clinical explanation of the Stage {showModal.stage} recovery path."</p>
                    <button 
                      onClick={handleBriefingRequest}
                      disabled={isGeneratingAudio}
                      className={`w-full text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl flex items-center justify-center gap-3 hover:scale-105 active:scale-95 transition-all ${isActiveBriefing && isSpeaking ? 'bg-orange-500 animate-pulse' : 'bg-[#D4AF37] disabled:opacity-50'}`}
                    >
                      <svg className={`w-4 h-4 ${(isActiveBriefing && isSpeaking) || (isActiveBriefing && isGeneratingAudio) ? 'animate-spin' : ''}`} fill="currentColor" viewBox="0 0 20 20"><path d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217z" /></svg>
                      {isActiveBriefing && isGeneratingAudio ? 'Generating...' : (isActiveBriefing && isSpeaking ? 'Speaking...' : 'Read Full Briefing')}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PreventionGuide;
