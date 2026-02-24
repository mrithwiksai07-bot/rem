
import React, { useState } from 'react';
import { getHelpCenterSupport } from '../services/geminiService';

const guideSteps = [
  { title: 'Clinical Diagnostics', desc: 'Execute formal assessments in the Diagnostics tab for image-based staging and symptomatic analysis.' },
  { title: 'Vitals Management', desc: 'Log weight and BP daily. If unknown, the system can guide you on why these metrics matter.' },
  { title: 'Clinical Trends', desc: 'The monitor tab visualizes your history. Use the engine below to explain any anomalies in your charts.' },
  { title: 'Personalized Limits', desc: 'Intake protocols are updated based on clinical findings. Ask the engine for help with sodium or fluid targets.' }
];

const APP_FEATURES = [
  { id: 'scan', icon: '🩺', title: 'Multimodal Scan', desc: 'Combines text descriptions and clinical photos for accurate staging.' },
  { id: 'tts', icon: '🎙️', title: 'Integrated TTS', desc: 'Voice-narrated briefings using high-fidelity clinical speech engines.' },
  { id: 'fluid', icon: '💧', title: 'Intake Logic', desc: 'Dynamic fluid and salt limits calculated based on your clinical stage.' },
  { id: 'trends', icon: '📊', title: 'Trend Engine', desc: 'Visualizes vitals over time to detect worsening congestive signs.' },
  { id: 'stages', icon: '🏗️', title: 'ACC/AHA Staging', desc: 'Full exploration of Stage A-D heart failure recovery protocols.' },
  { id: 'anatomy', icon: '❤️', title: 'Heart Mapping', desc: 'Interactive anatomical explorer with detailed structural briefings.' }
];

interface HelpCenterProps {
  onSpeak?: (text: string, label: string) => void;
  isSpeaking?: boolean;
  isGeneratingAudio?: boolean;
  isNarratorEnabled?: boolean;
  currentAudioLabel?: string;
}

interface HistoryItem {
  query: string;
  answer: string;
}

const HelpCenter: React.FC<HelpCenterProps> = ({ 
  onSpeak, 
  isSpeaking, 
  isGeneratingAudio,
  isNarratorEnabled,
  currentAudioLabel
}) => {
  const [query, setQuery] = useState('');
  const [lastQuery, setLastQuery] = useState<string | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showFeatures, setShowFeatures] = useState(false);

  const handleAskDoubt = async (overrideQuery?: string) => {
    const targetQuery = overrideQuery || query;
    if (!targetQuery.trim()) return;
    setIsAsking(true);
    setAnswer(null);
    setLastQuery(targetQuery);
    setQuery('');
    try {
      const res = await getHelpCenterSupport(targetQuery);
      setAnswer(res);
      setHistory(prev => [{ query: targetQuery, answer: res }, ...prev].slice(0, 5));
      if (isNarratorEnabled && onSpeak) {
        onSpeak(res, "Support Engine Briefing");
      }
    } catch (e) {
      setAnswer("Engine Error: Connection to Clinical Database was interrupted. Please check connectivity.");
    } finally {
      setIsAsking(false);
    }
  };

  const isActiveBriefing = currentAudioLabel === "Support Engine Briefing";

  return (
    <div className="bg-white p-8 rounded-[3.5rem] shadow-xl border gold-border relative overflow-hidden animate-in fade-in zoom-in duration-500">
      <div className="snake-crawling absolute top-0 left-0 right-0 h-1.5 opacity-60 z-20" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-8 flex flex-col">
          <div>
            <div className="flex items-center gap-3 mb-2">
               <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center text-[#D4AF37]">
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z" strokeWidth={2.5}/></svg>
               </div>
               <h3 className="text-2xl font-black text-slate-900 tracking-tight">System Manual</h3>
            </div>
            <p className="text-[10px] text-[#D4AF37] font-black uppercase tracking-widest ml-1">Calibrated Clinical Operations</p>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {guideSteps.map((step, i) => (
              <div key={i} className="flex gap-4 p-5 bg-slate-50 rounded-2xl border border-slate-100 group transition-all hover:bg-white hover:gold-shadow">
                <div className="w-8 h-8 rounded-full bg-[#D4AF37] text-white flex items-center justify-center font-black text-xs shrink-0 shadow-md">{i + 1}</div>
                <div>
                  <h4 className="text-[11px] font-black uppercase tracking-tight text-slate-800">{step.title}</h4>
                  <p className="text-[10px] font-bold text-slate-400 mt-1 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7">
           <div className="bg-slate-900 p-8 rounded-[3rem] shadow-2xl border-2 border-[#D4AF37] h-full flex flex-col relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8">
                 <div className="flex items-center gap-3">
                    {(isSpeaking || isGeneratingAudio) && isActiveBriefing && (
                      <div className="flex items-center gap-1.5 bg-[#D4AF37]/20 px-3 py-1 rounded-full border border-[#D4AF37]/40">
                         <div className="flex gap-1">
                           <div className={`w-0.5 h-3 bg-[#D4AF37] ${isSpeaking ? 'animate-pulse' : 'animate-bounce'}`} />
                         </div>
                         <span className="text-[8px] font-black text-[#D4AF37] uppercase tracking-widest">{isGeneratingAudio ? 'Generating...' : 'Reading...'}</span>
                      </div>
                    )}
                 </div>
              </div>

              <div className="flex items-center gap-4 mb-8">
                <div className="w-14 h-14 rounded-2xl bg-[#D4AF37] flex items-center justify-center text-white shadow-xl">
                   <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0012 18.75c-1.03 0-1.9-.4-2.59-1.177l-.547-.547z" strokeWidth={2.5}/></svg>
                </div>
                <div className="flex items-center gap-4">
                  <h4 className="text-white font-black text-xl tracking-tighter uppercase">Support Engine</h4>
                  <button onClick={() => setShowFeatures(true)} className="px-3 py-1 bg-[#D4AF37]/10 border border-[#D4AF37]/40 text-[#D4AF37] rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-[#D4AF37] hover:text-white transition-all shadow-lg">Features</button>
                </div>
              </div>

              <div className="flex-1 min-h-[350px] mb-8 overflow-y-auto custom-scrollbar space-y-6 px-2">
                {!answer && !isAsking && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {[
                      "How to reduce salt?",
                      "Best exercises for heart?",
                      "DASH diet basics",
                      "Fluid limit tips",
                      "Daily habits for heart"
                    ].map((q, i) => (
                      <button 
                        key={i} 
                        onClick={() => handleAskDoubt(q)}
                        className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-[9px] font-black text-[#D4AF37] uppercase tracking-widest hover:bg-[#D4AF37] hover:text-white transition-all"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}
                {answer && (
                  <div className="flex flex-col items-start animate-in slide-in-from-left-2 duration-500">
                    <div className="bg-white/5 border border-[#D4AF37]/50 p-6 rounded-2xl rounded-tl-none max-w-[95%] shadow-xl relative group">
                      <p className="text-[#F9F3E3] text-[14px] font-medium leading-relaxed whitespace-pre-wrap italic mb-4">{answer}</p>
                      {onSpeak && (
                        <button 
                          onClick={() => onSpeak(answer, "Support Engine Briefing")}
                          disabled={isGeneratingAudio}
                          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all ${isSpeaking && isActiveBriefing ? 'bg-[#D4AF37] border-[#D4AF37] text-white' : 'bg-white/10 border-white/10 text-[#D4AF37] hover:bg-[#D4AF37]/10 disabled:opacity-50'}`}
                        >
                          <svg className={`w-3 h-3 ${isSpeaking && isActiveBriefing ? 'animate-pulse' : ''}`} fill="currentColor" viewBox="0 0 20 20"><path d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217z" /></svg>
                          <span className="text-[9px] font-black uppercase tracking-widest">{isGeneratingAudio && isActiveBriefing ? 'Generating...' : (isSpeaking && isActiveBriefing ? 'Speaking...' : 'Play Audio')}</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
                {isAsking && <div className="p-4"><div className="w-8 h-8 border-4 border-[#D4AF37] border-t-transparent rounded-full animate-spin" /></div>}
              </div>

              <div className="relative mt-auto">
                <input type="text" value={query} onChange={e => setQuery(e.target.value)} onKeyPress={e => e.key === 'Enter' && handleAskDoubt()} placeholder="Ask a question..." className="w-full bg-white/5 border-2 border-white/10 rounded-2xl px-6 py-5 text-sm font-bold text-white outline-none focus:border-[#D4AF37] pr-16 transition-all" />
                <button onClick={() => handleAskDoubt()} disabled={isAsking || !query.trim()} className="absolute right-3 top-3 bottom-3 px-5 bg-[#D4AF37] text-white rounded-xl shadow-xl disabled:opacity-30"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M14 5l7 7m0 0l-7 7m7-7H3" strokeWidth={3}/></svg></button>
              </div>
           </div>
        </div>
      </div>

      {showFeatures && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-md" onClick={() => setShowFeatures(false)} />
          <div className="bg-white w-full max-w-4xl rounded-[4rem] shadow-3xl relative overflow-hidden animate-in zoom-in duration-500 border-4 gold-border">
             <div className="bg-slate-900 p-8 flex justify-between items-center text-white">
                <h4 className="text-xl font-black uppercase tracking-tight">System Capabilities</h4>
                <button onClick={() => setShowFeatures(false)}><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth={3} /></svg></button>
             </div>
             <div className="p-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {APP_FEATURES.map(f => (
                  <div key={f.id} onClick={() => onSpeak?.(`${f.title}. ${f.desc}`, "Feature Briefing")} className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 hover:border-[#D4AF37] transition-all cursor-pointer group">
                    <div className="text-4xl mb-6 group-hover:scale-110 transition-transform">{f.icon}</div>
                    <h5 className="text-[12px] font-black uppercase tracking-tight text-slate-900 mb-2">{f.title}</h5>
                    <p className="text-[10px] font-bold text-slate-400 leading-relaxed uppercase">{f.desc}</p>
                  </div>
                ))}
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HelpCenter;
