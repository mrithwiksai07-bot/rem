
import React, { useState, useEffect } from 'react';

const MEDITATION_STEPS = [
  { title: 'Inhale', text: 'Breathe in slowly through your nose...', duration: 4, voice: 'Breathe in slowly.' },
  { title: 'Hold', text: 'Hold your breath gently...', duration: 2, voice: 'Hold.' },
  { title: 'Exhale', text: 'Exhale through your mouth...', duration: 6, voice: 'Exhale slowly.' },
  { title: 'Pause', text: 'Rest for a moment...', duration: 2, voice: 'And relax.' }
];

const LIFESTYLE_TIPS = [
  { id: 'salt', title: 'Sodium (Salt) Reduction', advice: 'Limit salt to less than 1 teaspoon (2,300mg) per day.', impact: 'Reduces fluid retention and lowers blood pressure immediately.', icon: '🧂' },
  { id: 'dash', title: 'DASH Diet Pattern', advice: 'Focus on fruits, vegetables, whole grains, and lean proteins.', impact: 'Provides essential minerals like Potassium and Magnesium for heart rhythm.', icon: '🥗' },
  { id: 'walk', title: 'Daily Walking', advice: 'Aim for 30 minutes of brisk walking most days of the week.', impact: 'Strengthens the heart muscle and improves circulation efficiency.', icon: '👟' },
  { id: 'fluid', title: 'Fluid Monitoring', advice: 'If you have swelling, limit fluids to 1.5 - 2.0 liters per day.', impact: 'Prevents the heart from being overwhelmed by excess volume.', icon: '💧' },
  { id: 'weight', title: 'Weight Tracking', advice: 'Weigh yourself every morning after using the bathroom.', impact: 'A sudden gain (2kg in 2 days) is the earliest sign of fluid buildup.', icon: '⚖️' },
  { id: 'stress', title: 'Stress Management', advice: 'Practice 5 minutes of deep breathing or meditation daily.', impact: 'Lowers cortisol and adrenaline, reducing heart strain.', icon: '🧘', interactive: true }
];

const TOTAL_SESSION_SECONDS = 300; // 5 minutes

interface LifestyleMedicineProps {
  onPlayVoice?: (text: string, label: string) => void;
  onStartLiveCoach?: (context: string) => void;
}

const LifestyleMedicine: React.FC<LifestyleMedicineProps> = ({ onPlayVoice, onStartLiveCoach }) => {
  const [activePractice, setActivePractice] = useState<string | null>(null);
  const [meditationStep, setMeditationStep] = useState(0);
  const [timer, setTimer] = useState(0);
  const [totalTimer, setTotalTimer] = useState(TOTAL_SESSION_SECONDS);
  const [isPracticing, setIsPracticing] = useState(false);
  const [showCheckIn, setShowCheckIn] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPracticing && activePractice === 'stress') {
      interval = setInterval(() => {
        setTotalTimer(t => {
          if (t <= 1) {
            setIsPracticing(false);
            setShowCheckIn(true);
            return 0;
          }
          return t - 1;
        });

        setTimer(prev => {
          if (prev <= 1) {
            const nextStep = (meditationStep + 1) % MEDITATION_STEPS.length;
            setMeditationStep(nextStep);
            if (onPlayVoice) {
              onPlayVoice(MEDITATION_STEPS[nextStep].voice, "Meditation Guide");
            }
            return MEDITATION_STEPS[nextStep].duration;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPracticing, meditationStep, activePractice, onPlayVoice]);

  const handleStartMeditation = () => {
    setMeditationStep(0);
    setTimer(MEDITATION_STEPS[0].duration);
    setTotalTimer(TOTAL_SESSION_SECONDS);
    setIsPracticing(true);
    setShowCheckIn(false);
    if (onPlayVoice) {
      onPlayVoice("Starting your 5-minute heart-calm session. Breathe in.", "Meditation Session");
    }
  };

  const handleStartCoach = () => {
    if (onStartLiveCoach) {
      onStartLiveCoach("The user just finished a 5-minute meditation session. Ask them if they faced any problems or discomfort during the practice and explain the clinical impact on their heart.");
      setActivePractice(null);
      setShowCheckIn(false);
    }
  };

  const handleListenAll = () => {
    if (onPlayVoice) {
      const text = LIFESTYLE_TIPS.map(tip => `${tip.title}: ${tip.advice} This ${tip.impact}`).join(' ');
      onPlayVoice(`Heart Health Lifestyle Guide: ${text}`, "Lifestyle Briefing");
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white p-8 rounded-[3rem] shadow-xl border-4 gold-border relative overflow-hidden">
      <div className="snake-crawling absolute top-0 left-0 right-0 h-1.5 opacity-20" />
      
      <div className="flex justify-between items-center mb-8">
        <div>
          <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Lifestyle Medicine</h3>
          <p className="text-[10px] font-black text-[#D4AF37] uppercase tracking-[0.2em] mt-1">Evidence-Based Prevention & Home Care</p>
        </div>
        <button 
          onClick={handleListenAll}
          className="p-3 bg-slate-900 text-[#D4AF37] rounded-2xl hover:scale-110 transition-all shadow-lg"
          title="Listen to Guide"
        >
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217z" />
          </svg>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {LIFESTYLE_TIPS.map((tip, i) => (
          <div 
            key={i} 
            onClick={() => tip.interactive && setActivePractice(tip.id)}
            className={`bg-slate-50 p-6 rounded-[2.5rem] border-2 transition-all group cursor-pointer ${tip.interactive ? 'border-[#D4AF37] bg-[#F9F3E3]/30' : 'border-slate-100 hover:border-[#D4AF37]'}`}
          >
            <div className="flex justify-between items-start mb-4">
              <div className="text-3xl group-hover:scale-110 transition-transform">{tip.icon}</div>
              {tip.interactive && (
                <span className="text-[8px] font-black bg-[#D4AF37] text-white px-2 py-1 rounded-full uppercase tracking-widest animate-pulse">Interactive</span>
              )}
            </div>
            <h4 className="text-sm font-black text-slate-900 uppercase mb-2">{tip.title}</h4>
            <p className="text-xs font-bold text-slate-600 leading-relaxed mb-3">{tip.advice}</p>
            <div className="pt-3 border-t border-slate-200">
              <p className="text-[9px] font-black text-[#D4AF37] uppercase tracking-widest mb-1">Clinical Impact</p>
              <p className="text-[10px] font-medium text-slate-400 italic leading-tight">{tip.impact}</p>
            </div>
          </div>
        ))}
      </div>

      {activePractice === 'stress' && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-xl" onClick={() => setActivePractice(null)} />
          <div className="bg-white w-full max-w-xl rounded-[4rem] shadow-3xl relative overflow-hidden animate-in zoom-in duration-500 border-4 gold-border">
            <div className="p-12 text-center">
              {!showCheckIn ? (
                <>
                  <div className="flex justify-center mb-8">
                    <div className={`w-32 h-32 rounded-full bg-[#F9F3E3] flex items-center justify-center border-4 border-[#D4AF37] relative ${isPracticing ? 'animate-pulse scale-110' : ''}`}>
                      <span className="text-5xl">🧘</span>
                      {isPracticing && (
                        <div className="absolute inset-0 rounded-full border-4 border-[#D4AF37] animate-ping opacity-20" />
                      )}
                    </div>
                  </div>
                  
                  <h4 className="text-2xl font-black text-slate-900 uppercase tracking-tight mb-2">Stress Management Session</h4>
                  <p className="text-[10px] font-black text-[#D4AF37] uppercase tracking-[0.2em] mb-8">Guided Heart-Calm Meditation</p>

                  {!isPracticing ? (
                    <div className="space-y-6">
                      <p className="text-slate-500 text-sm font-medium leading-relaxed">
                        This session uses rhythmic breathing to lower your heart rate and reduce cardiac strain.
                      </p>
                      <button 
                        onClick={handleStartMeditation}
                        className="w-full bg-slate-900 text-[#D4AF37] py-5 rounded-3xl font-black uppercase tracking-widest shadow-xl hover:scale-105 transition-all"
                      >
                        Start 5-Minute Practice
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-8 animate-in fade-in duration-700">
                      <div className="flex justify-between items-center px-4">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Session Time</span>
                        <span className="text-xl font-black text-slate-900">{formatTime(totalTimer)}</span>
                      </div>

                      <div className="space-y-2">
                        <h5 className="text-xl font-black text-slate-900 uppercase">{MEDITATION_STEPS[meditationStep].title}</h5>
                        <p className="text-slate-600 font-bold text-sm italic">"{MEDITATION_STEPS[meditationStep].text}"</p>
                      </div>
                      
                      <div className="flex justify-center items-center gap-4">
                        <div className="text-4xl font-black text-[#D4AF37]">{timer}s</div>
                      </div>

                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-[#D4AF37] transition-all duration-1000 ease-linear"
                          style={{ width: `${((TOTAL_SESSION_SECONDS - totalTimer) / TOTAL_SESSION_SECONDS) * 100}%` }}
                        />
                      </div>

                      <button 
                        onClick={() => setIsPracticing(false)}
                        className="text-[10px] font-black text-slate-400 uppercase tracking-widest underline"
                      >
                        End Session
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-8 animate-in slide-in-from-bottom-10 duration-500">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600">
                    <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                  </div>
                  <div>
                    <h4 className="text-2xl font-black text-slate-900 uppercase mb-2">Session Complete</h4>
                    <p className="text-slate-500 text-sm font-medium">Your heart rate should be more stable now. Let's check in on how you feel.</p>
                  </div>
                  <button 
                    onClick={handleStartCoach}
                    className="w-full bg-[#D4AF37] text-white py-5 rounded-3xl font-black uppercase tracking-widest shadow-xl hover:scale-105 transition-all flex items-center justify-center gap-3"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" /></svg>
                    Talk to Health Coach
                  </button>
                </div>
              )}
            </div>
            <button 
              onClick={() => setActivePractice(null)}
              className="absolute top-8 right-8 p-3 bg-slate-50 rounded-2xl text-slate-400 hover:text-slate-900"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth={3}/></svg>
            </button>
          </div>
        </div>
      )}

      <div className="mt-10 p-6 bg-slate-900 rounded-[2.5rem] border-2 border-[#D4AF37] flex flex-col md:flex-row items-center gap-6">
        <div className="bg-[#D4AF37] p-4 rounded-2xl text-slate-900">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div>
          <h4 className="text-white font-black uppercase tracking-widest text-sm mb-1">The "Easy Cure" Philosophy</h4>
          <p className="text-slate-400 text-xs font-medium leading-relaxed">
            Most heart complications are preventable through consistent daily habits. By managing your salt, weight, and activity, you can significantly reduce the need for emergency clinical interventions. 
            <span className="text-[#D4AF37] block mt-2 font-black italic">Always consult a doctor if you experience chest pain or severe breathlessness.</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LifestyleMedicine;

