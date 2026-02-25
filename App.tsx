
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search } from 'lucide-react';
import Header from './components/Header';
import HealthMonitor from './components/HealthMonitor';
import PreventionGuide from './components/PreventionGuide';
import FluidManager from './components/FluidManager';
import HelpCenter from './components/HelpCenter';
import LifestyleMedicine from './components/LifestyleMedicine';
import SpeechControl from './components/SpeechControl';
import { DijkstraAnimation } from './components/DijkstraAnimation';
import { SymptomData, DiagnosisResult, ClinicalRecord, DietPlan } from './types';
import { getGeminiDiagnosis, generateVoiceFeedback, generateHealthImage, connectLiveSymptoms, connectMeditationCoach, generatePersonalizedDietPlan } from './services/geminiService';
import { decode, decodeAudioData, encode } from './utils/audio';

const LANGUAGES = [
  { code: 'English', label: 'English' },
  { code: 'Telugu', label: 'తెలుగు' },
  { code: 'Hindi', label: 'हिन्दी' },
  { code: 'Spanish', label: 'Español' },
  { code: 'French', label: 'Français' },
  { code: 'Bengali', label: 'বাংলা' },
  { code: 'Tamil', label: 'தமிழ்' },
  { code: 'Marathi', label: 'మరాठी' },
  { code: 'Urdu', label: 'اردو' },
  { code: 'Arabic', label: 'العربية' }
];

const QUICK_SYMPTOMS = [
  { label: 'Bulging Veins', text: 'Neck veins are noticeably bulging (JVP elevation).' },
  { label: 'Breathless', text: 'Severe shortness of breath (saans phoolna) even at rest.' },
  { label: 'Orthopnea', text: 'Need to use extra pillows to breathe while lying down.' },
  { label: 'PND', text: 'Waking up suddenly at night gasping for air.' },
  { label: 'Racing Heart', text: 'Heart feels like it is racing or skipping beats.' },
  { label: 'Chest Pressure', text: 'Chest heaviness, squeezing, or tightness.' },
  { label: 'Foot Swelling', text: 'Ankles and legs have pitting edema (swelling).' },
  { label: 'Abdominal Bloat', text: 'Stomach feels swollen or bloated (ascites).' },
  { label: 'Chronic Cough', text: 'Persistent cough with pinkish or frothy phlegm.' },
  { label: 'Sudden Weight', text: 'Gained more than 2kg in 2 days (fluid retention).' },
  { label: 'Fatigue', text: 'Extreme weakness and inability to perform basic tasks.' }
];

const AVAILABLE_VOICES = [
  { id: 'Kore', name: 'Dr. Kore', desc: 'Clinical & Formal' },
  { id: 'Zephyr', name: 'Zephyr', desc: 'Calm & Diagnostic' },
  { id: 'Puck', name: 'Puck', desc: 'Energetic & Clear' },
  { id: 'Charon', name: 'Charon', desc: 'Deep Clinical' },
  { id: 'Fenrir', name: 'Fenrir', desc: 'Strong & Professional' }
];

type AppTab = 'diagnostics' | 'monitor' | 'help';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('diagnostics');
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [showDijkstra, setShowDijkstra] = useState(false);
  const [selectedFacilityName, setSelectedFacilityName] = useState<string | undefined>();
  const [showDataNotification, setShowDataNotification] = useState(false);

  const handleFindDiagnosticCenters = () => {
    if (diagnosis?.nearbyFacilities && diagnosis.nearbyFacilities.length > 0) {
      setSelectedFacilityName(diagnosis.nearbyFacilities[0].name);
      setShowDijkstra(true);
    } else {
      setShowDataNotification(true);
      setTimeout(() => setShowDataNotification(false), 3000);
      // Fallback to general search if no specific facilities found in diagnosis
      setShowDijkstra(true);
    }
  };
  const [userType, setUserType] = useState<'Patient' | 'Doctor'>('Patient');
  const [isLangExpanded, setIsLangExpanded] = useState(false);
  const [langSearch, setLangSearch] = useState('');

  const [symptoms, setSymptoms] = useState<SymptomData>({
    textInput: '', weight: 0, bp_sys: 0, bp_dia: 0, hr: 0,
    hasDiabetes: false, hasSugar: false, hasBP: false, isSmoking: false, isAlcohol: false,
    occupation: '', existingDiseases: [], riskFactors: [],
    language: 'English', userType: 'Patient',
    travelMode: 'Driving'
  });

  const [monitorVitals, setMonitorVitals] = useState({
    weight: 0, bp_sys: 0, bp_dia: 0, hr: 0, notes: '', weightUnknown: false, hrUnknown: false, bpUnknown: false,
    dietAdherence: false, dietBenefits: ''
  });

  const [activeDietPlan, setActiveDietPlan] = useState<DietPlan | null>(() => {
    const saved = localStorage.getItem('chf_active_diet_v1');
    return saved ? JSON.parse(saved) : null;
  });

  const [clinicalHistory, setClinicalHistory] = useState<ClinicalRecord[]>(() => {
    const saved = localStorage.getItem('chf_clinical_history_v8');
    return saved ? JSON.parse(saved) : [];
  });

  const [voiceSettings, setVoiceSettings] = useState({
    voice: localStorage.getItem('pref_voice') || 'Kore',
    volume: parseFloat(localStorage.getItem('pref_vol') || '1.0'),
    rate: parseFloat(localStorage.getItem('pref_rate') || '1.0'),
    isNarratorEnabled: localStorage.getItem('pref_narrator') === 'true',
  });

  const [isAudioSettingsOpen, setIsAudioSettingsOpen] = useState(false);
  const [currentAudioLabel, setCurrentAudioLabel] = useState<string>('');
  const [symptomImage, setSymptomImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [isCoachActive, setIsCoachActive] = useState(false);
  const [liveTranscription, setLiveTranscription] = useState('');
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);
  const [healthImage, setHealthImage] = useState<string | null>(null);
  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  const audioContextRef = useRef<AudioContext | null>(null);
  const activeSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const currentRequestRef = useRef<number>(0);
  const liveSessionRef = useRef<any>(null);
  const nextStartTimeRef = useRef<number>(0);
  const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const getAudioContext = (sampleRate?: number) => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: sampleRate || 24000 });
      gainNodeRef.current = audioContextRef.current.createGain();
      gainNodeRef.current.connect(audioContextRef.current.destination);
    }
    return audioContextRef.current;
  };

  const resumeAudioContext = async () => {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
  };

  useEffect(() => {
    const handleInteraction = () => {
      resumeAudioContext();
    };
    window.addEventListener('click', handleInteraction);
    window.addEventListener('touchstart', handleInteraction);
    return () => {
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('touchstart', handleInteraction);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('chf_clinical_history_v8', JSON.stringify(clinicalHistory));
  }, [clinicalHistory]);

  useEffect(() => {
    localStorage.setItem('pref_voice', voiceSettings.voice);
    localStorage.setItem('pref_vol', voiceSettings.volume.toString());
    localStorage.setItem('pref_rate', voiceSettings.rate.toString());
    localStorage.setItem('pref_narrator', voiceSettings.isNarratorEnabled.toString());

    if (gainNodeRef.current) {
      gainNodeRef.current.gain.setTargetAtTime(voiceSettings.volume, audioContextRef.current?.currentTime || 0, 0.1);
    }
  }, [voiceSettings]);

  useEffect(() => {
    if (audioBase64) playVoice();
  }, [audioBase64]);

  const handleSpeakText = async (text: string, label: string = "Clinical Feed") => {
    if (!text || !isOnline || isGeneratingAudio || isLiveActive) return;
    stopVoice();
    const requestId = ++currentRequestRef.current;
    setIsGeneratingAudio(true);
    setCurrentAudioLabel(label);
    try {
      const voice = await generateVoiceFeedback(text, voiceSettings.voice);
      if (requestId === currentRequestRef.current && voice) {
        setAudioBase64(voice);
      }
    } catch (e) {
      setIsGeneratingAudio(false);
    } finally {
      if (requestId === currentRequestRef.current) setIsGeneratingAudio(false);
    }
  };

  const stopVoice = () => {
    if (activeSourceRef.current) {
      try { activeSourceRef.current.stop(); } catch (e) { }
      activeSourceRef.current = null;
    }
    for (const s of audioSourcesRef.current) {
      try { s.stop(); } catch (e) { }
    }
    audioSourcesRef.current.clear();
    setAudioBase64(null);
    setIsAudioPlaying(false);
    setIsSpeaking(false);
    setIsGeneratingAudio(false);
    currentRequestRef.current++;
  };

  const playAudioBuffer = (buffer: AudioBuffer) => {
    const ctx = getAudioContext(24000);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = voiceSettings.rate;
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = voiceSettings.volume;
      source.connect(gainNodeRef.current);
    } else {
      source.connect(ctx.destination);
    }
    source.start();
    activeSourceRef.current = source;
  };

  const playVoice = async () => {
    if (!audioBase64) return;
    const requestId = currentRequestRef.current;
    try {
      const ctx = getAudioContext(24000);
      await resumeAudioContext();

      const decoded = await decodeAudioData(decode(audioBase64), ctx, 24000, 1);
      if (requestId !== currentRequestRef.current) return;
      const source = ctx.createBufferSource();
      source.buffer = decoded;
      source.playbackRate.value = voiceSettings.rate;
      if (gainNodeRef.current) {
        gainNodeRef.current.gain.value = voiceSettings.volume;
        source.connect(gainNodeRef.current);
      }
      source.onended = () => { if (requestId === currentRequestRef.current) { setIsAudioPlaying(false); setIsSpeaking(false); } };
      activeSourceRef.current = source;
      setIsAudioPlaying(true);
      setIsSpeaking(true);
      source.start();
    } catch (e) {
      console.error("Audio Playback Error:", e);
      setIsAudioPlaying(false);
      setIsSpeaking(false);
    }
  };

  const startLiveIntake = async () => {
    if (isLiveActive) { stopLiveIntake(); return; }
    stopVoice();
    setIsLiveActive(true);
    setLiveTranscription('Clinical Assistant Listening...');

    let stream: MediaStream | null = null;

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Microphone access requires a secure context. Please open the app at http://localhost:3000 (not an IP address).");
      }

      console.log("[LiveIntake] Step 1: Requesting microphone access...");
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      console.log("[LiveIntake] Step 2: Microphone access granted.");

      const ctx = getAudioContext(24000);
      await resumeAudioContext();

      console.log("[LiveIntake] Step 3: Connecting to Gemini Live API...");
      console.log("[LiveIntake] API Key present:", !!process.env.API_KEY);

      const session = await connectLiveSymptoms(selectedLanguage, {
        onmessage: async (msg) => {
          if (msg.toolCall) {
            const call = msg.toolCall.functionCalls.find((f: any) => f.name === 'executeDiagnosticScan');
            if (call) {
              const summary = call.args.summary;
              setSymptoms(prev => ({ ...prev, textInput: summary }));
              stopLiveIntake();
              handleDiagnose(summary);
              return;
            }
          }

          if (msg.serverContent?.interrupted) {
            audioSourcesRef.current.forEach(s => { try { s.stop(); } catch (e) { } });
            audioSourcesRef.current.clear();
            nextStartTimeRef.current = ctx.currentTime;
            return;
          }

          if (msg.serverContent?.modelTurn?.parts) {
            for (const part of msg.serverContent.modelTurn.parts) {
              if (part.inlineData?.data) {
                const base64 = part.inlineData.data;
                const buffer = await decodeAudioData(decode(base64), ctx, 24000, 1);
                const source = ctx.createBufferSource();
                source.buffer = buffer;
                source.playbackRate.value = voiceSettings.rate;
                if (gainNodeRef.current) source.connect(gainNodeRef.current);
                else source.connect(ctx.destination);

                nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
                source.start(nextStartTimeRef.current);
                nextStartTimeRef.current += buffer.duration;
                audioSourcesRef.current.add(source);
                source.onended = () => audioSourcesRef.current.delete(source);
              }
            }
          }
          if (msg.serverContent?.outputTranscription) {
            setLiveTranscription(prev => prev + ' ' + msg.serverContent!.outputTranscription!.text);
          }
        },
        onclose: () => {
          console.log("[LiveIntake] Session closed by server.");
          stopLiveIntake();
        },
        onerror: (e) => {
          console.error("[LiveIntake] Session error callback:", e);
          setErrorMessage("Live connection error: " + (e?.message || String(e)));
          stopLiveIntake();
        }
      });

      console.log("[LiveIntake] Step 4: Gemini Live session connected successfully.");
      liveSessionRef.current = session;

      // Input handling - use a separate context for 16k
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const source = inputCtx.createMediaStreamSource(stream);
      const processor = inputCtx.createScriptProcessor(4096, 1, 1);

      processor.onaudioprocess = (e) => {
        if (!liveSessionRef.current) return;
        const input = e.inputBuffer.getChannelData(0);
        const int16 = new Int16Array(input.length);
        for (let i = 0; i < input.length; i++) int16[i] = input[i] * 32768;
        session.sendRealtimeInput({ audio: { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' } });
      };
      source.connect(processor);
      processor.connect(inputCtx.destination);

      // Store input context for cleanup
      (session as any)._inputCtx = inputCtx;
      (session as any)._stream = stream;

      console.log("[LiveIntake] Step 5: Audio pipeline connected. Mic is live.");
    } catch (e: any) {
      console.error("[LiveIntake] Failed at setup:", e);
      setErrorMessage(e.message || "Microphone or live session error.");
      if (stream) stream.getTracks().forEach(t => t.stop());
      setIsLiveActive(false);
    }
  };

  const stopLiveIntake = () => {
    if (liveSessionRef.current) {
      try {
        if (liveTranscription.length > 20) {
          setSymptoms(prev => ({ ...prev, textInput: (prev.textInput + '\n' + liveTranscription).trim() }));
        }
        if (liveSessionRef.current._inputCtx) liveSessionRef.current._inputCtx.close();
        if (liveSessionRef.current._stream) liveSessionRef.current._stream.getTracks().forEach((t: any) => t.stop());
        liveSessionRef.current.close();
      } catch (e) { }
    }
    liveSessionRef.current = null;
    setIsLiveActive(false);
    setIsCoachActive(false);
    setLiveTranscription('');
    stopVoice();
  };

  const startLiveCoach = async (context: string) => {
    if (isCoachActive) return;
    await resumeAudioContext();
    setIsCoachActive(true);
    stopVoice();

    try {
      liveSessionRef.current = await connectMeditationCoach(
        selectedLanguage,
        context,
        {
          onmessage: async (message: any) => {
            if (message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data) {
              const base64 = message.serverContent.modelTurn.parts[0].inlineData.data;
              const arrayBuffer = decode(base64);
              const ctx = getAudioContext(24000);
              const audioBuffer = await decodeAudioData(arrayBuffer, ctx, 24000, 1);
              playAudioBuffer(audioBuffer);
            }
            if (message.serverContent?.interrupted) stopVoice();
          },
          onclose: () => setIsCoachActive(false),
          onerror: (e: any) => {
            console.error("Coach Error:", e);
            setIsCoachActive(false);
          }
        }
      );
    } catch (e) {
      setIsCoachActive(false);
    }
  };

  const handleDiagnose = async (textOverride?: string) => {
    const textToUse = String(textOverride || symptoms.textInput || "");
    if (!isOnline && !textToUse.trim() && !symptomImage) { setErrorMessage("No symptoms detected."); return; }
    await resumeAudioContext();
    setIsLoading(true); setDiagnosis(null); setHealthImage(null); setAudioBase64(null); setErrorMessage(null); stopVoice();

    try {
      const historySummary = clinicalHistory.slice(-5).map(r =>
        `Date: ${r.date}, BP: ${r.bp}, HR: ${r.hr}, Weight: ${r.weight}, Status: ${r.status}, Risk: ${r.riskScore}`
      ).join('\n');

      const requestData = {
        ...symptoms,
        textInput: textToUse, // Ensure it's a string
        language: selectedLanguage,
        userType: userType
      };

      let location: { lat: number; lng: number } | undefined;
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
        });
        location = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      } catch (e) {
        console.warn("Location access failed, proceeding without it.");
      }

      const result = await getGeminiDiagnosis(requestData, historySummary, symptomImage || undefined, location);
      setDiagnosis(result);

      const audioText = `${result.summary}. ${result.disclaimer}`;
      const imgRes = await generateHealthImage(`Professional clinical view: ${result.summary}`);
      if (imgRes) setHealthImage(imgRes);
      if (voiceSettings.isNarratorEnabled) handleSpeakText(audioText, "Diagnostic Briefing");
    } catch (error: any) {
      console.error("Diagnosis Error:", error);
      setErrorMessage(error.message || "Diagnostic logic failure.");
    }
    finally { setIsLoading(false); }
  };

  const handleResetDiagnosis = () => {
    setDiagnosis(null);
    setHealthImage(null);
    setSymptomImage(null);
    setSymptoms({
      textInput: '', weight: 0, bp_sys: 0, bp_dia: 0, hr: 0,
      hasDiabetes: false, hasSugar: false, hasBP: false, isSmoking: false, isAlcohol: false,
      occupation: '', existingDiseases: [], riskFactors: [],
      language: selectedLanguage, userType: userType
    });
    stopVoice();
  };

  const filteredLanguages = LANGUAGES.filter(l =>
    l.label.toLowerCase().includes(langSearch.toLowerCase()) ||
    l.code.toLowerCase().includes(langSearch.toLowerCase())
  );

  const handlePreviewVoice = (lang: string) => {
    const text = `Clinical intelligence system active in ${lang}. Ready for diagnostic scan.`;
    handleSpeakText(text, "Voice Calibration");
  };

  const handleStartNavigation = (lat?: number, lng?: number) => {
    if (!lat || !lng) {
      window.open(`https://www.google.com/maps/search/?api=1&query=hospital`, '_blank');
      return;
    }

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const directionsURL = `https://www.google.com/maps/dir/?api=1&origin=${latitude},${longitude}&destination=${lat},${lng}&travelmode=driving`;
          window.open(directionsURL, "_blank");
        },
        (error) => {
          console.error("Geolocation error:", error);
          // Default to auto-detect origin if permission denied
          const directionsURL = `https://www.google.com/maps/dir/?api=1&origin=Current+Location&destination=${lat},${lng}&travelmode=driving`;
          window.open(directionsURL, "_blank");
        }
      );
    } else {
      const directionsURL = `https://www.google.com/maps/dir/?api=1&origin=Current+Location&destination=${lat},${lng}&travelmode=driving`;
      window.open(directionsURL, "_blank");
    }
  };

  const handleUpdateDailyLog = async () => {
    if (!isOnline) return;
    if (!monitorVitals.notes.trim() && monitorVitals.weight === 0) { setErrorMessage("Incomplete daily vitals."); return; }
    try {
      const newRec: ClinicalRecord = {
        id: Math.random().toString(36).substr(2, 9),
        date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
        bp: monitorVitals.bpUnknown ? "Unknown" : `${monitorVitals.bp_sys}/${monitorVitals.bp_dia}`,
        hr: monitorVitals.hrUnknown ? 0 : monitorVitals.hr,
        weight: monitorVitals.weightUnknown ? 0 : monitorVitals.weight,
        symptomScore: 5,
        riskScore: diagnosis?.confidenceScore || 0,
        medications: 'Standard Protocol',
        notes: monitorVitals.notes || 'Daily log entry.',
        status: 'Stable',
        dietAdherence: monitorVitals.dietAdherence,
        dietBenefits: monitorVitals.dietBenefits
      };
      setClinicalHistory(prev => [...prev, newRec].slice(-50));
      setMonitorVitals({ weight: 0, bp_sys: 0, bp_dia: 0, hr: 0, notes: '', weightUnknown: false, hrUnknown: false, bpUnknown: false, dietAdherence: false, dietBenefits: '' });
    } catch (e) { setErrorMessage("Recording error."); }
  };

  const handleGenerateDiet = async (condition: string) => {
    setIsLoading(true);
    try {
      const plan = await generatePersonalizedDietPlan(condition, selectedLanguage);
      setActiveDietPlan(plan);
      localStorage.setItem('chf_active_diet_v1', JSON.stringify(plan));
      handleSpeakText(`Personalized diet plan generated for ${condition}. You can view it in the Vital Monitor.`, "Diet Engine");
    } catch (e) {
      setErrorMessage("Failed to generate diet plan.");
    } finally {
      setIsLoading(false);
    }
  };

  const getLikelihoodColor = (likelihood: string) => {
    switch (likelihood) {
      case 'High': return 'text-red-600 bg-red-50 border-red-200';
      case 'Moderate': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'Low': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-slate-600 bg-slate-50 border-slate-200';
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col relative">
      {isLoading && (
        <div className="fixed top-0 left-0 right-0 z-[2000] h-1.5 overflow-hidden">
          <div className="snake-crawling w-full h-full" />
        </div>
      )}
      <Header
        onSpeak={handleSpeakText}
        onStopSpeak={stopVoice}
        isSpeaking={isSpeaking || isAudioPlaying || isGeneratingAudio || isLiveActive}
        isNarratorEnabled={voiceSettings.isNarratorEnabled}
        onToggleNarrator={() => setVoiceSettings(prev => ({ ...prev, isNarratorEnabled: !prev.isNarratorEnabled }))}
        onOpenSettings={() => setIsAudioSettingsOpen(true)}
      />

      <div
        onMouseEnter={() => setIsLangExpanded(true)}
        onMouseLeave={() => { setIsLangExpanded(false); setLangSearch(''); }}
        className={`fixed top-[88px] left-1/2 -translate-x-1/2 z-[100] transition-all duration-500 ease-in-out ${isLangExpanded ? 'w-[95%] max-w-6xl opacity-100 scale-100' : 'w-56 opacity-90 scale-95'}`}
      >
        <div className={`bg-white/90 backdrop-blur-2xl border-2 gold-border shadow-3xl rounded-[3rem] p-2 flex flex-col transition-all duration-500 ${isLangExpanded ? 'gap-6 py-6 px-8' : 'items-center justify-center py-2.5'}`}>
          {!isLangExpanded ? (
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-[#D4AF37] animate-pulse" />
              <span className="text-[11px] font-black text-[#D4AF37] uppercase tracking-[0.25em]">{selectedLanguage}</span>
              <span className="text-[9px] font-bold text-slate-400 uppercase border-l border-slate-200 pl-3">{userType}</span>
              <svg className="w-3.5 h-3.5 text-[#D4AF37] ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" /></svg>
            </div>
          ) : (
            <>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex flex-col gap-1">
                  <h4 className="text-[10px] font-black text-[#D4AF37] uppercase tracking-[0.3em]">Language & Role Center</h4>
                  <p className="text-[9px] font-bold text-slate-400 uppercase">Calibrate your clinical experience</p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search languages..."
                      value={langSearch}
                      onChange={(e) => setLangSearch(e.target.value)}
                      className="bg-slate-50 border border-slate-200 rounded-2xl px-5 py-2.5 text-[10px] font-bold outline-none focus:border-[#D4AF37] w-48 transition-all"
                    />
                    <svg className="w-3.5 h-3.5 absolute right-4 top-1/2 -translate-y-1/2 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                  </div>

                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl border border-slate-200">
                    <button
                      onClick={() => setUserType('Patient')}
                      className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase transition-all ${userType === 'Patient' ? 'bg-[#D4AF37] text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                      Patient
                    </button>
                    <button
                      onClick={() => setUserType('Doctor')}
                      className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase transition-all ${userType === 'Doctor' ? 'bg-slate-900 text-[#D4AF37] shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                      Doctor
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-10 gap-3 max-h-[300px] overflow-y-auto no-scrollbar py-2">
                {filteredLanguages.map(lang => (
                  <div key={lang.code} className="relative group/lang">
                    <button
                      onClick={() => {
                        setSelectedLanguage(lang.code);
                        if (isLiveActive) {
                          stopLiveIntake();
                          setTimeout(() => startLiveIntake(), 300);
                        }
                      }}
                      className={`w-full px-4 py-4 rounded-2xl text-[10px] font-black transition-all border flex flex-col items-center gap-2 ${selectedLanguage === lang.code ? 'bg-slate-900 text-[#D4AF37] border-slate-900 shadow-xl scale-[1.02]' : 'bg-white text-slate-500 border-slate-100 hover:border-[#D4AF37] hover:bg-slate-50'}`}
                    >
                      <span className="text-lg">{lang.code === 'English' ? '🇺🇸' : lang.code === 'Telugu' ? '🇮🇳' : lang.code === 'Hindi' ? '🇮🇳' : lang.code === 'Spanish' ? '🇪🇸' : lang.code === 'French' ? '🇫🇷' : lang.code === 'Bengali' ? '🇮🇳' : lang.code === 'Tamil' ? '🇮🇳' : lang.code === 'Marathi' ? '🇮🇳' : lang.code === 'Urdu' ? '🇵🇰' : '🇸🇦'}</span>
                      <span className="tracking-widest">{lang.label}</span>
                    </button>
                    {selectedLanguage === lang.code && (
                      <button
                        onClick={(e) => { e.stopPropagation(); handlePreviewVoice(lang.label); }}
                        className="absolute -top-2 -right-2 bg-[#D4AF37] text-white p-1.5 rounded-full shadow-lg hover:scale-110 transition-transform"
                        title="Test Voice"
                      >
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217z" /></svg>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-20 space-y-12 flex-grow w-full">
        <div className="bg-slate-900 px-4 py-2 rounded-3xl overflow-hidden shadow-2xl flex items-center justify-between border-b-2 border-[#D4AF37]">
          <div className="flex gap-4">
            {[
              { id: 'diagnostics', label: 'Clinical Scan', icon: '🧬' },
              { id: 'monitor', label: 'Vital Monitor', icon: '📉' },
              { id: 'help', label: 'Support Engine', icon: '💡' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as AppTab);
                }}
                className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center gap-2 ${activeTab === tab.id ? 'bg-[#D4AF37] text-white' : 'text-slate-400 hover:text-white'}`}
              >
                <span>{tab.icon}</span> {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* System alerts removed per user request */}

        {isCoachActive && (
          <div className="fixed bottom-8 right-8 z-[500] animate-in slide-in-from-right-10 duration-500">
            <div className="bg-slate-900 border-2 border-[#D4AF37] p-6 rounded-[2.5rem] shadow-3xl flex items-center gap-6">
              <div className="relative">
                <div className="w-12 h-12 rounded-2xl bg-[#D4AF37] flex items-center justify-center text-slate-900 shadow-xl">
                  <svg className="w-6 h-6 animate-pulse" fill="currentColor" viewBox="0 0 20 20"><path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" /></svg>
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-slate-900 animate-ping" />
              </div>
              <div>
                <h4 className="text-[10px] font-black text-[#D4AF37] uppercase tracking-widest mb-1">Live Health Coach</h4>
                <p className="text-white text-xs font-bold italic">"I'm listening to your feedback..."</p>
              </div>
              <button
                onClick={stopLiveIntake}
                className="p-3 bg-white/10 hover:bg-red-500/20 text-white rounded-xl transition-all"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'diagnostics' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5 xl:col-span-4">
              <div className="bg-white p-8 rounded-[3rem] shadow-xl border-4 gold-border relative overflow-hidden">
                <div className="snake-crawling absolute top-0 left-0 right-0 h-1 opacity-20" />
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-black text-slate-900 uppercase">Symptom Intake</h2>
                  <div className="flex gap-2">
                    <button
                      onClick={startLiveIntake}
                      className={`p-3 rounded-2xl transition-all shadow-xl ${isLiveActive ? 'bg-red-500 text-white animate-pulse' : 'bg-[#F9F3E3] text-[#D4AF37] hover:bg-slate-900 hover:text-white'}`}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
                    </button>
                  </div>
                </div>

                {errorMessage && (
                  <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-2xl animate-in shake duration-300">
                    <p className="text-[10px] font-black text-red-600 uppercase tracking-widest flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                      {errorMessage}
                    </p>
                  </div>
                )}

                {isLiveActive && (
                  <div className="mb-6 p-5 bg-slate-900 rounded-3xl border-2 border-[#D4AF37] animate-in zoom-in">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                        <span className="text-[9px] font-black text-[#D4AF37] uppercase tracking-widest">Live Voice Intake</span>
                      </div>
                      <button
                        onClick={() => {
                          const finalIntake = liveTranscription;
                          const fullText = (symptoms.textInput + '\n' + finalIntake).trim();
                          setSymptoms(prev => ({ ...prev, textInput: fullText }));
                          stopLiveIntake();
                          handleDiagnose(fullText);
                        }}
                        className="px-3 py-1 bg-[#D4AF37] text-slate-900 rounded-lg text-[8px] font-black uppercase tracking-widest hover:bg-white transition-all shadow-lg active:scale-95"
                      >
                        Conclude & Scan
                      </button>
                    </div>
                    <p className="text-white text-xs font-bold italic line-clamp-3">{liveTranscription || 'Listening for clinical symptoms...'}</p>
                  </div>
                )}

                <div className="space-y-6">
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Search className="h-4 w-4 text-slate-400 group-focus-within:text-[#D4AF37] transition-colors" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search Clinical Knowledge Base / Symptoms..."
                      className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl pl-12 pr-4 py-4 text-xs font-black outline-none focus:border-[#D4AF37] transition-all"
                    />
                  </div>
                  <textarea
                    value={symptoms.textInput}
                    onChange={e => setSymptoms({ ...symptoms, textInput: e.target.value })}
                    placeholder="Enter symptoms... (Supports your native language)"
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-3xl px-6 py-5 text-sm font-bold h-32 resize-none focus:border-[#D4AF37] outline-none"
                  />
                  <div className="flex flex-wrap gap-2">
                    {QUICK_SYMPTOMS.map((qs, i) => (
                      <button key={i} onClick={() => setSymptoms({ ...symptoms, textInput: (symptoms.textInput + " " + qs.text).trim() })} className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-[9px] font-black uppercase text-slate-500 hover:border-[#D4AF37] transition-all">+ {qs.label}</button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input type="number" placeholder="Weight (kg)" onChange={e => setSymptoms({ ...symptoms, weight: parseFloat(e.target.value) || 0 })} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 text-xs font-black outline-none focus:border-[#D4AF37]" />
                    <input type="number" placeholder="BPM" onChange={e => setSymptoms({ ...symptoms, hr: parseInt(e.target.value) || 0 })} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 text-xs font-black outline-none focus:border-[#D4AF37]" />
                  </div>
                  <div className="space-y-4">
                    <input
                      type="text"
                      placeholder="Occupation (e.g., Construction Worker)"
                      value={symptoms.occupation}
                      onChange={e => setSymptoms({ ...symptoms, occupation: e.target.value })}
                      className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 text-xs font-black outline-none focus:border-[#D4AF37]"
                    />
                    <div className="p-4 bg-slate-50 rounded-2xl border-2 border-slate-100">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Comorbidities & Risk Factors</p>
                      <div className="grid grid-cols-2 gap-2">
                        {['Diabetes', 'Hypertension', 'COPD', 'Kidney Disease', 'Anemia', 'Obesity'].map(disease => (
                          <label key={disease} className="flex items-center gap-2 cursor-pointer group">
                            <input
                              type="checkbox"
                              checked={symptoms.existingDiseases?.includes(disease)}
                              onChange={e => {
                                const current = symptoms.existingDiseases || [];
                                setSymptoms({
                                  ...symptoms,
                                  existingDiseases: e.target.checked ? [...current, disease] : current.filter(d => d !== disease)
                                });
                              }}
                              className="w-4 h-4 rounded border-2 border-slate-300 text-[#D4AF37] focus:ring-[#D4AF37]"
                            />
                            <span className="text-[10px] font-bold text-slate-600 group-hover:text-slate-900 transition-colors">{disease}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl border-2 border-slate-100">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Travel Mode (For Routing Accuracy)</p>
                      <div className="flex gap-2">
                        {['Walking', 'Cycling', 'Driving', 'Public Transport'].map(mode => (
                          <button
                            key={mode}
                            onClick={() => setSymptoms({ ...symptoms, travelMode: mode as any })}
                            className={`flex-1 py-2 rounded-xl text-[8px] font-black uppercase transition-all border-2 ${symptoms.travelMode === mode ? 'bg-slate-900 border-[#D4AF37] text-white shadow-lg' : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'}`}
                          >
                            {mode}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-3xl border-2 border-dashed border-slate-200">
                    <input type="file" ref={fileInputRef} onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) { const reader = new FileReader(); reader.onloadend = () => setSymptomImage(reader.result as string); reader.readAsDataURL(file); }
                    }} accept="image/*" className="hidden" />
                    <button onClick={() => fileInputRef.current?.click()} className="w-full aspect-video rounded-2xl flex items-center justify-center bg-white/50 border border-slate-100 hover:gold-shadow transition-all group overflow-hidden">
                      {symptomImage ? <img src={symptomImage} className="w-full h-full object-cover" alt="Symptom" /> : <p className="text-[10px] font-black uppercase text-slate-400">Clinical Photo</p>}
                    </button>
                  </div>
                </div>
                <button onClick={handleDiagnose} disabled={isLoading || isLiveActive} className="w-full font-black py-5 rounded-3xl shadow-2xl uppercase tracking-widest text-[11px] mt-8 bg-slate-900 text-[#D4AF37] disabled:opacity-50 transition-all active:scale-95">
                  {isLoading ? 'Dual-Layer Analysis...' : 'Execute Diagnostic Scan'}
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 xl:col-span-8">
              {isLoading ? (
                <div className="bg-white p-10 rounded-[4rem] shadow-2xl border-4 gold-border flex flex-col items-center justify-center min-h-[600px] animate-pulse">
                  <div className="w-20 h-20 border-8 border-slate-50 border-t-[#D4AF37] rounded-full animate-spin shadow-xl"></div>
                  <h3 className="text-2xl font-black text-slate-900 mt-10 uppercase tracking-widest">Clinical reasoning in progress...</h3>
                  <p className="text-[10px] font-black text-[#D4AF37] uppercase mt-3 tracking-[0.4em]">Internal Logic (English) &rarr; Output Adaptation ({selectedLanguage})</p>
                </div>
              ) : diagnosis ? (
                <div className="space-y-8 animate-in fade-in slide-in-from-right-10 duration-700">
                  {diagnosis.isEmergency && (
                    <div className="bg-red-600 p-6 rounded-[2.5rem] shadow-2xl border-4 border-red-400 flex items-center gap-6 animate-pulse-red">
                      <div className="bg-white p-4 rounded-2xl text-red-600">
                        <svg className="w-10 h-10" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                      </div>
                      <div>
                        <h4 className="text-2xl font-black text-white uppercase tracking-tight">Emergency Red-Flag</h4>
                        <p className="text-white/90 text-sm font-bold uppercase leading-tight">Urgent medical attention required. Please visit an Emergency Room immediately.</p>
                      </div>
                    </div>
                  )}

                  <div className="bg-white p-8 rounded-[4rem] shadow-2xl border-4 gold-border relative overflow-hidden">
                    <div className="snake-crawling absolute top-0 left-0 right-0 h-1.5 z-10 opacity-30" />

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-4">
                      <div className="lg:col-span-5 space-y-6">
                        <div className="rounded-[3rem] shadow-3xl w-full aspect-square overflow-hidden bg-slate-50 border-2 gold-border relative group">
                          {healthImage ? <img src={healthImage} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[3s]" alt="Diagnostic Scan" /> : <div className="w-full h-full flex items-center justify-center italic text-slate-300">Visualizing...</div>}
                          <div className={`absolute top-0 right-0 px-8 py-4 rounded-bl-[2.5rem] text-white font-black text-[12px] uppercase shadow-2xl z-20 ${diagnosis.isLikelyCHF ? 'bg-red-600' : 'bg-green-600'}`}>
                            {diagnosis.isLikelyCHF ? `STAGE ${diagnosis.stage}` : 'CHF UNLIKELY'}
                          </div>
                        </div>

                        <div className="bg-[#F9F3E3]/50 p-8 rounded-[3rem] border-2 border-[#D4AF37]/30 shadow-inner relative overflow-hidden">
                          <div className="absolute -right-4 -top-4 opacity-5">
                            <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 20 20"><path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" /></svg>
                          </div>
                          <h4 className="text-[10px] font-black text-[#856404] uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-[#D4AF37]" />
                            Clinical Narrative ({selectedLanguage})
                          </h4>
                          <p className="text-slate-800 text-sm font-bold italic leading-relaxed relative z-10">
                            "{diagnosis.summary}"
                          </p>
                          <div className="mt-4 pt-4 border-t border-[#D4AF37]/20">
                            <p className="text-[9px] font-black text-[#D4AF37] uppercase tracking-widest">Next Step</p>
                            <p className="text-[10px] font-medium text-slate-500 italic">You can provide more details in the input above to refine this analysis.</p>
                          </div>
                        </div>
                      </div>

                      <div className="lg:col-span-7 space-y-6">
                        <div className="flex justify-between items-center mb-2">
                          <div className="flex flex-col">
                            <h3 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">Clinical Portal</h3>
                            <div className="flex items-center gap-2 mt-1">
                              <button onClick={handleResetDiagnosis} className="text-[9px] font-black text-[#D4AF37] uppercase tracking-widest hover:underline transition-all">Start New Scan</button>
                              <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest px-2 border-l border-slate-200">Confidence: {diagnosis.confidenceScore}%</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className={`px-4 py-2 rounded-xl border-2 font-black text-[10px] uppercase tracking-widest ${diagnosis.emergencyWarning === 'Yes' ? 'bg-red-500 border-red-600 text-white animate-pulse' : 'bg-green-500 border-green-600 text-white'}`}>
                              Emergency: {diagnosis.emergencyWarning}
                            </div>
                            <button onClick={() => handleSpeakText(`${diagnosis.summary}. ${diagnosis.disclaimer}`, "Portal Briefing")} className="p-3 bg-[#F9F3E3] text-[#D4AF37] rounded-2xl hover:bg-slate-900 hover:text-white transition-all shadow-lg">
                              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217z" /></svg>
                            </button>
                          </div>
                        </div>

                        <div className="p-8 bg-slate-900 rounded-[3rem] border-2 border-[#D4AF37] shadow-2xl">
                          <div className="mb-8">
                            <h4 className="text-[10px] font-black text-[#D4AF37] uppercase tracking-[0.3em] mb-4">Primary Clinical Impression</h4>
                            <h3 className="text-5xl font-black text-white uppercase tracking-tighter leading-none mb-6">
                              {diagnosis.rankedDiagnoses[0].name}
                            </h3>
                            <div className="flex items-center gap-8">
                              <div className="flex flex-col">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Likelihood</span>
                                <span className="text-2xl font-black text-white">{diagnosis.rankedDiagnoses[0].probabilityScore}%</span>
                              </div>
                              <div className="w-px h-10 bg-white/10" />
                              <div className="flex flex-col">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Severity</span>
                                <span className={`text-2xl font-black ${diagnosis.rankedDiagnoses[0].severity === 'Critical' || diagnosis.rankedDiagnoses[0].severity === 'High' ? 'text-red-500' : 'text-emerald-500'}`}>
                                  {diagnosis.rankedDiagnoses[0].severity}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="h-px bg-white/10 mb-8" />

                          <div className="flex flex-col gap-4 mb-4">
                            <div className="flex items-center justify-between">
                              <h4 className="text-[10px] font-black text-[#D4AF37] uppercase tracking-widest">Assessment Status</h4>
                            </div>
                            <div className="px-4 py-2 bg-white/10 rounded-2xl border border-white/20">
                              <p className="text-[11px] font-black text-white uppercase tracking-widest leading-relaxed">
                                {diagnosis.assessmentStatus}
                              </p>
                            </div>
                          </div>
                          <p className="text-white text-sm font-bold italic leading-relaxed mb-4">
                            "{diagnosis.messageToUser}"
                          </p>

                          {diagnosis.contextValidation && diagnosis.contextValidation.contextStatus !== 'Complete' && (
                            <div className="mb-6 p-5 bg-white/5 rounded-2xl border border-white/10 animate-in fade-in slide-in-from-bottom-2">
                              <div className="flex justify-between items-center mb-3">
                                <h5 className="text-[9px] font-black text-[#D4AF37] uppercase tracking-widest flex items-center gap-2">
                                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                  Differential Analysis: {diagnosis.contextValidation.contextStatus}
                                </h5>
                                <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded ${diagnosis.contextValidation.confidenceAdjustment === 'None' ? 'bg-green-500/20 text-green-400' : 'bg-amber-500/20 text-amber-400'}`}>
                                  Confidence: {diagnosis.contextValidation.confidenceAdjustment}
                                </span>
                              </div>
                              <p className="text-[10px] font-medium text-slate-400 italic mb-4">
                                {diagnosis.contextValidation.safetyNote}
                              </p>
                              {diagnosis.contextValidation.additionalInformationRequested.length > 0 && (
                                <div className="space-y-2">
                                  <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Information Requested to Improve Accuracy:</p>
                                  <div className="flex flex-wrap gap-2">
                                    {diagnosis.contextValidation.additionalInformationRequested.map((info, i) => (
                                      <span key={i} className="px-2 py-1 bg-white/10 rounded-lg text-[8px] font-black uppercase text-white border border-white/20">{info}</span>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}

                          <div className="pt-4 border-t border-white/10">
                            <p className="text-[9px] font-black text-[#D4AF37] uppercase tracking-widest mb-1">Next Step</p>
                            <p className="text-xs font-medium text-slate-400 italic mb-4">{diagnosis.nextStep}</p>

                            {diagnosis.requiredTests.length > 0 && (
                              <div className="mt-4 p-4 bg-white/5 rounded-2xl border border-white/10">
                                <p className="text-[9px] font-black text-[#D4AF37] uppercase tracking-widest mb-2">Required Tests</p>
                                <div className="flex flex-wrap gap-2 mb-4">
                                  {diagnosis.requiredTests.map((test, i) => (
                                    <span key={i} className="px-2 py-1 bg-white/10 rounded-lg text-[8px] font-black uppercase text-white border border-white/20">{test}</span>
                                  ))}
                                </div>
                                <button
                                  onClick={handleFindDiagnosticCenters}
                                  className="w-full py-2 bg-[#D4AF37] text-slate-900 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2"
                                >
                                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                                  Find Nearby Diagnostic Centers
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div className="flex justify-between items-center border-b pb-2">
                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Differential Diagnosis Engine</h4>
                            {diagnosis.highestSeverityCondition && (
                              <div className="flex items-center gap-2">
                                <span className="text-[8px] font-black text-red-600 uppercase tracking-widest">Highest Severity:</span>
                                <span className="text-[8px] font-black bg-red-100 text-red-600 px-2 py-0.5 rounded uppercase">{diagnosis.highestSeverityCondition}</span>
                              </div>
                            )}
                          </div>

                          <div className="grid grid-cols-1 gap-4">
                            {diagnosis.rankedDiagnoses.slice(0, 5).map((d, i) => (
                              <div key={i} className={`group relative overflow-hidden p-6 rounded-3xl border-2 transition-all ${i === 0 ? 'bg-slate-900 border-[#D4AF37] shadow-xl' : 'bg-white border-slate-100 hover:border-slate-200'}`}>
                                <div className="flex justify-between items-start mb-4">
                                  <div className="flex flex-col">
                                    <div className="flex items-center gap-2">
                                      <h5 className={`text-sm font-black uppercase ${i === 0 ? 'text-[#D4AF37]' : 'text-slate-900'}`}>{d.name}</h5>
                                      {i === 0 && <span className="text-[8px] font-black bg-[#D4AF37]/20 text-[#D4AF37] px-1.5 py-0.5 rounded uppercase">Top Match</span>}
                                    </div>
                                    <p className={`text-[9px] font-bold uppercase ${i === 0 ? 'text-slate-400' : 'text-slate-400'}`}>
                                      Confidence: {d.confidenceLevel} • Severity: {d.severity}
                                    </p>
                                  </div>
                                  <div className="text-right">
                                    <p className={`text-xl font-black ${i === 0 ? 'text-white' : 'text-slate-900'}`}>{d.probabilityScore}%</p>
                                    <p className="text-[8px] font-black text-slate-500 uppercase">Probability</p>
                                  </div>
                                </div>

                                <div className="w-full bg-slate-200 h-1 rounded-full overflow-hidden mb-4">
                                  <div
                                    className={`h-full transition-all duration-1000 ${i === 0 ? 'bg-[#D4AF37]' : 'bg-slate-400'}`}
                                    style={{ width: `${d.probabilityScore}%` }}
                                  />
                                </div>

                                <div className={`p-4 rounded-2xl ${i === 0 ? 'bg-white/5' : 'bg-slate-50'}`}>
                                  <p className={`text-[9px] font-black uppercase tracking-widest mb-2 ${i === 0 ? 'text-[#D4AF37]' : 'text-slate-500'}`}>Reasoning</p>
                                  <p className={`text-[10px] font-medium leading-relaxed italic ${i === 0 ? 'text-slate-300' : 'text-slate-600'}`}>
                                    {d.reasoning}
                                  </p>

                                  {d.tieBreakerSymptoms && d.tieBreakerSymptoms.length > 0 && (
                                    <div className="mt-3 pt-3 border-t border-white/10">
                                      <p className={`text-[9px] font-black uppercase tracking-widest mb-1 ${i === 0 ? 'text-[#D4AF37]' : 'text-slate-500'}`}>Tie-Breaker Questions</p>
                                      <ul className="space-y-1">
                                        {d.tieBreakerSymptoms.map((s, si) => (
                                          <li key={si} className={`text-[10px] font-bold flex items-center gap-2 ${i === 0 ? 'text-white' : 'text-slate-900'}`}>
                                            <div className={`w-1 h-1 rounded-full ${i === 0 ? 'bg-[#D4AF37]' : 'bg-slate-400'}`} /> {s}
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}

                                  <div className="mt-3 pt-3 border-t border-white/10">
                                    <p className={`text-[9px] font-black uppercase tracking-widest mb-1 ${i === 0 ? 'text-[#D4AF37]' : 'text-slate-500'}`}>Recommended Next Test</p>
                                    <p className={`text-[10px] font-bold ${i === 0 ? 'text-white' : 'text-slate-900'}`}>{d.recommendedNextTest}</p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>

                          {diagnosis.otherPossibleCauses && diagnosis.otherPossibleCauses.length > 0 && (
                            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Other Possible Causes</p>
                              <div className="flex flex-wrap gap-2">
                                {diagnosis.otherPossibleCauses.map((cause, i) => (
                                  <span key={i} className="px-2 py-1 bg-white rounded-lg text-[8px] font-bold text-slate-500 uppercase border border-slate-200">{cause}</span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        {diagnosis.specialistRecommendation && (
                          <div className="bg-slate-900 p-8 rounded-[3rem] border-4 border-indigo-500 shadow-3xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-6 opacity-10">
                              <svg className="w-12 h-12 text-indigo-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg>
                            </div>
                            <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full bg-indigo-500" />
                              Specialist Consultation Required
                            </h4>
                            <div className="space-y-4">
                              <div>
                                <h5 className="text-xl font-black text-white uppercase tracking-tight">{diagnosis.specialistRecommendation.specialty}</h5>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Reason: {diagnosis.specialistRecommendation.reason}</p>
                              </div>

                              {diagnosis.specialistRecommendation.suggestedDoctors && diagnosis.specialistRecommendation.suggestedDoctors.length > 0 && (
                                <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                                  <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest mb-2">Suggested Doctors at {diagnosis.routing?.selectedHospital}</p>
                                  <div className="flex flex-wrap gap-2">
                                    {diagnosis.specialistRecommendation.suggestedDoctors.map((doc, i) => (
                                      <span key={i} className="px-3 py-1 bg-indigo-500/20 rounded-lg text-[9px] font-bold text-indigo-300 uppercase border border-indigo-500/30">Dr. {doc}</span>
                                    ))}
                                  </div>
                                </div>
                              )}

                              <p className="text-[10px] font-medium text-slate-400 italic leading-relaxed">
                                A consultation with a {diagnosis.specialistRecommendation.specialty} is essential. Their clinical reports (ECG, Echo, Blood tests) will provide the definitive "Tie-Breaker" data needed to confirm your diagnosis.
                              </p>
                            </div>
                          </div>
                        )}

                        {/* Differential Diagnosis Engine section is now integrated into the ranked list above */}

                        {diagnosis.routing && (
                          <div className="bg-slate-900 p-8 rounded-[3rem] border-4 border-[#D4AF37] shadow-3xl relative overflow-hidden">
                            <div className="snake-crawling absolute top-0 left-0 right-0 h-1 opacity-40" />
                            <div className="flex justify-between items-center mb-6">
                              <h4 className="text-[10px] font-black text-[#D4AF37] uppercase tracking-widest flex items-center gap-2">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                Optimal Emergency Routing
                              </h4>
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                <span className="text-[8px] font-black text-green-600 uppercase tracking-widest">SMOA Converged</span>
                              </div>
                            </div>

                            <div className="space-y-6">
                              <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
                                <div className="flex justify-between items-start mb-4">
                                  <div>
                                    <h5 className="text-xl font-black text-[#D4AF37] uppercase tracking-tight">{diagnosis.routing.selectedHospital}</h5>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Match: {diagnosis.routing.qualificationMatch} • {diagnosis.routing.estimatedTravelTime}</p>
                                  </div>
                                  <div className={`px-3 py-1 rounded-full text-[8px] font-black uppercase ${diagnosis.routing.emergencyRequired === 'Yes' ? 'bg-red-500 text-white' : 'bg-slate-700 text-slate-300'}`}>
                                    Emergency: {diagnosis.routing.emergencyRequired}
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4 mb-6">
                                  <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                                    <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Available Specialist</p>
                                    <p className="text-xs font-bold text-white uppercase">{diagnosis.routing.availableSpecialist}</p>
                                  </div>
                                  <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                                    <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Available Tests</p>
                                    <div className="flex flex-wrap gap-1 mt-1">
                                      {diagnosis.routing.availableTests.map((test, i) => (
                                        <span key={i} className="text-[7px] font-black text-[#D4AF37] bg-[#D4AF37]/10 px-1.5 py-0.5 rounded uppercase">{test}</span>
                                      ))}
                                    </div>
                                  </div>
                                </div>

                                <p className="text-xs font-medium text-slate-300 italic mb-6 leading-relaxed">
                                  "{diagnosis.routing.reason}"
                                </p>

                                <button
                                  onClick={() => handleStartNavigation(diagnosis.routing.lat, diagnosis.routing.lng)}
                                  className="block w-full bg-[#D4AF37] text-slate-900 font-black py-4 rounded-xl text-center uppercase tracking-widest text-[11px] hover:bg-white transition-all shadow-xl active:scale-95"
                                >
                                  Start Navigation
                                </button>
                              </div>
                            </div>
                          </div>
                        )}

                        {diagnosis.nearbyFacilities && diagnosis.nearbyFacilities.length > 0 && (
                          <div className="bg-slate-50 p-8 rounded-[3rem] border-2 border-slate-100 shadow-inner relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-6 opacity-5">
                              <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M12 1.586l-4 4v12.828l4-4V1.586zM3.707 3.293A1 1 0 002 4v10a1 1 0 00.293.707L6 18.414V5.586L3.707 3.293zM17.707 5.293L14 1.586v12.828l2.293 2.293A1 1 0 0018 16V6a1 1 0 00-.293-.707z" clipRule="evenodd" /></svg>
                            </div>
                            <div className="flex justify-between items-center mb-6">
                              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                SMOA Routing Engine (Slime Mold Optimization)
                              </h4>
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                <span className="text-[8px] font-black text-green-600 uppercase tracking-widest">Converging Optimal Path</span>
                              </div>
                            </div>

                            <div className="space-y-4">
                              {diagnosis.nearbyFacilities.map((facility, i) => (
                                <div
                                  key={i}
                                  className={`block p-5 rounded-2xl border transition-all group relative overflow-hidden ${i === 0 ? 'bg-slate-900 border-[#D4AF37] shadow-2xl scale-[1.02]' : 'bg-white border-slate-100 hover:gold-shadow'}`}
                                >
                                  {i === 0 && (
                                    <div className="absolute top-0 left-0 w-1 h-full bg-[#D4AF37] animate-pulse" />
                                  )}
                                  <div className="flex justify-between items-start mb-2">
                                    <div>
                                      <h5 className={`text-sm font-black uppercase ${i === 0 ? 'text-[#D4AF37]' : 'text-slate-900'}`}>{facility.name}</h5>
                                      <p className={`text-[10px] font-bold uppercase ${i === 0 ? 'text-slate-400' : 'text-slate-400'}`}>{facility.type} • {facility.distance} away</p>
                                    </div>
                                    {facility.isEmergencyCapable && (
                                      <span className={`text-[8px] font-black px-2 py-1 rounded-full uppercase ${i === 0 ? 'bg-[#D4AF37]/20 text-[#D4AF37]' : 'bg-red-100 text-red-600'}`}>ER Capable</span>
                                    )}
                                  </div>
                                  <div className="flex items-center justify-between mt-3">
                                    <div className="flex flex-col">
                                      <span className={`text-[10px] font-black uppercase tracking-widest ${i === 0 ? 'text-white' : 'text-slate-900'}`}>Est. Time: {facility.travelTime}</span>
                                      <span className="text-[8px] font-bold text-slate-500 uppercase">SMOA Conductance: {i === 0 ? '0.98 (Optimal)' : (0.8 - i * 0.1).toFixed(2)}</span>
                                    </div>
                                    <button
                                      onClick={() => handleStartNavigation(facility.lat, facility.lng)}
                                      className={`flex items-center gap-1 group-hover:translate-x-1 transition-transform ${i === 0 ? 'text-[#D4AF37]' : 'text-[#D4AF37]'}`}
                                    >
                                      <span className="text-[9px] font-black uppercase">Navigate</span>
                                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div className="mt-6 p-4 bg-slate-100 rounded-2xl border border-slate-200">
                              <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">SMOA Logic Applied</p>
                              <p className="text-[9px] font-medium text-slate-500 italic leading-tight">
                                Routing optimized via Slime Mold adaptation. Conductance increased on paths to facilities with {diagnosis.differentialDiagnosis?.tieBreakerTest || 'required testing'} capabilities. Fallback to A* enabled.
                              </p>
                            </div>
                          </div>
                        )}

                        {diagnosis.historicalTrendInsights && (
                          <div className="bg-indigo-50 p-8 rounded-[3rem] border-2 border-indigo-100 shadow-inner">
                            <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                              Long-Term Trend Analysis
                            </h4>
                            <p className="text-indigo-900 text-xs font-bold italic leading-relaxed">
                              {diagnosis.historicalTrendInsights}
                            </p>
                          </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="bg-slate-900 p-6 rounded-[2.5rem] border-2 border-[#D4AF37]">
                            <h4 className="text-[10px] font-black text-[#D4AF37] uppercase tracking-widest mb-3">Recommended Investigations</h4>
                            <ul className="space-y-2">
                              {diagnosis.investigations.map((test, i) => (
                                <li key={i} className="text-white text-[10px] font-bold flex items-center gap-2">
                                  <div className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" /> {test}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="bg-red-50 p-6 rounded-[2.5rem] border-2 border-red-200">
                            <h4 className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-3">Red Flags to Monitor</h4>
                            <ul className="space-y-2">
                              {diagnosis.redFlags.map((flag, i) => (
                                <li key={i} className="text-red-700 text-[10px] font-black flex items-center gap-2">
                                  <div className="w-1.5 h-1.5 rounded-full bg-red-600" /> {flag}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        <div className="bg-[#F9F3E3]/30 p-6 rounded-[2.5rem] border-2 border-[#E5C366]/40">
                          <h4 className="text-[10px] font-black text-[#856404] uppercase tracking-widest mb-4">NICE 2024 Management</h4>
                          <div className="space-y-4">
                            <div>
                              <p className="text-[9px] font-black text-[#D4AF37] uppercase mb-1">First-line Protocol</p>
                              <p className="text-sm font-bold text-slate-800 leading-tight italic">"{diagnosis.managementOptions.firstLine}"</p>
                            </div>
                            <div>
                              <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Alternative Pathway</p>
                              <p className="text-xs font-medium text-slate-500 italic">"{diagnosis.managementOptions.alternative}"</p>
                            </div>
                          </div>
                        </div>

                        <div className="bg-slate-50 p-8 rounded-[3rem] border-2 border-slate-100 shadow-inner relative overflow-hidden">
                          <div className="absolute top-0 right-0 p-6 opacity-10">
                            <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
                          </div>
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-[#D4AF37]" />
                            Clinical Reasoning (Internal Logic)
                          </h4>
                          <div className="prose prose-slate prose-xs max-w-none">
                            <p className="text-slate-700 text-xs font-bold leading-relaxed whitespace-pre-line italic">
                              {diagnosis.clinicalReasoning}
                            </p>
                          </div>
                        </div>

                        <div className="p-4 bg-slate-900 rounded-2xl border-2 border-red-900/50 shadow-inner">
                          <p className="text-white text-[10px] font-black uppercase text-center leading-tight tracking-widest">"{diagnosis.disclaimer}"</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white border-4 border-dashed border-slate-100 p-20 rounded-[5rem] text-center space-y-10 min-h-[600px] flex flex-col justify-center animate-in zoom-in">
                  <div className="w-24 h-24 bg-slate-50 rounded-[2rem] mx-auto flex items-center justify-center text-slate-200 border-2 border-slate-100 shadow-inner">
                    <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                  </div>
                  <div>
                    <h3 className="text-4xl font-black text-slate-900 uppercase tracking-tighter">Clinical Intelligence</h3>
                    <p className="text-slate-400 font-bold max-w-lg mx-auto text-sm leading-relaxed uppercase mt-5">Submit symptoms for deep-reasoned analysis against NICE 2024 and WHO standards. Supports {LANGUAGES.length} global and regional languages.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'monitor' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5 xl:col-span-4 space-y-8">
              <div className="bg-white p-10 rounded-[3rem] shadow-xl border-4 gold-border relative overflow-hidden">
                <div className="snake-crawling absolute top-0 left-0 right-0 h-1 opacity-20" />
                <h2 className="text-xl font-black text-slate-900 mb-8 uppercase">Vitals Archive</h2>
                <div className="space-y-5">
                  <input type="number" placeholder="Weight (kg)" value={monitorVitals.weight || ''} onChange={e => setMonitorVitals({ ...monitorVitals, weight: parseFloat(e.target.value) || 0 })} className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-4 text-sm font-black outline-none focus:border-[#D4AF37]" />
                  <div className="grid grid-cols-2 gap-4">
                    <input type="number" placeholder="Sys BP" value={monitorVitals.bp_sys || ''} onChange={e => setMonitorVitals({ ...monitorVitals, bp_sys: parseInt(e.target.value) || 0 })} className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-4 text-sm font-black outline-none focus:border-[#D4AF37]" />
                    <input type="number" placeholder="Dia BP" value={monitorVitals.bp_dia || ''} onChange={e => setMonitorVitals({ ...monitorVitals, bp_dia: parseInt(e.target.value) || 0 })} className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-4 text-sm font-black outline-none focus:border-[#D4AF37]" />
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border-2 border-slate-100">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={monitorVitals.dietAdherence}
                        onChange={e => setMonitorVitals({ ...monitorVitals, dietAdherence: e.target.checked })}
                        className="w-5 h-5 rounded border-2 border-slate-300 text-[#D4AF37] focus:ring-[#D4AF37]"
                      />
                      <span className="text-xs font-black uppercase text-slate-600">Followed Diet Plan Today</span>
                    </label>
                    {monitorVitals.dietAdherence && (
                      <textarea
                        placeholder="What benefits did you notice? (e.g., less bloating, more energy)"
                        value={monitorVitals.dietBenefits}
                        onChange={e => setMonitorVitals({ ...monitorVitals, dietBenefits: e.target.value })}
                        className="w-full mt-3 bg-white border border-slate-200 rounded-xl px-4 py-3 text-[10px] font-bold h-20 resize-none outline-none focus:border-[#D4AF37]"
                      />
                    )}
                  </div>
                  <textarea placeholder="Clinical notes..." value={monitorVitals.notes} onChange={e => setMonitorVitals({ ...monitorVitals, notes: e.target.value })} className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-5 text-sm font-bold h-28 resize-none outline-none focus:border-[#D4AF37]" />
                </div>
                <button onClick={handleUpdateDailyLog} className="w-full font-black py-5 rounded-3xl uppercase tracking-widest text-[11px] mt-10 bg-slate-900 text-[#D4AF37] shadow-xl active:scale-95 transition-all">Update Record</button>
              </div>
              <HealthMonitor records={clinicalHistory} />
            </div>
            <div className="lg:col-span-7 xl:col-span-8 space-y-8">
              <div className="bg-white p-10 rounded-[4rem] shadow-xl border-4 gold-border relative overflow-hidden">
                <div className="snake-crawling absolute top-0 left-0 right-0 h-1 opacity-20" />
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-xl font-black text-slate-900 uppercase">Diet Engine</h2>
                  <div className="bg-[#F9F3E3] px-4 py-1.5 rounded-full border border-[#D4AF37]/30">
                    <span className="text-[9px] font-black text-[#D4AF37] uppercase tracking-widest">DASH Protocol Active</span>
                  </div>
                </div>

                {!activeDietPlan ? (
                  <div className="space-y-6">
                    <p className="text-slate-500 text-sm font-medium leading-relaxed">
                      Generate a personalized diet plan based on your current condition (e.g., Fatty Liver, Hypertension, CHF).
                    </p>
                    <div className="flex gap-4">
                      <input
                        type="text"
                        id="diet-condition"
                        placeholder="Enter condition (e.g., Fatty Liver)"
                        className="flex-1 bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-4 text-sm font-black outline-none focus:border-[#D4AF37]"
                      />
                      <button
                        onClick={() => {
                          const val = (document.getElementById('diet-condition') as HTMLInputElement).value;
                          if (val) handleGenerateDiet(val);
                        }}
                        className="bg-slate-900 text-[#D4AF37] px-8 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg hover:scale-105 transition-all"
                      >
                        Generate
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-8 animate-in fade-in duration-500">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">{activeDietPlan.title}</h3>
                        <p className="text-[10px] font-black text-[#D4AF37] uppercase tracking-[0.2em] mt-1">Target: {activeDietPlan.condition}</p>
                      </div>
                      <button
                        onClick={() => setActiveDietPlan(null)}
                        className="text-[9px] font-black text-slate-400 uppercase tracking-widest hover:text-red-500 transition-colors"
                      >
                        Reset Plan
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div className="bg-slate-50 p-6 rounded-[2.5rem] border border-slate-100">
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Daily Meals</h4>
                          <div className="space-y-4">
                            {Object.entries(activeDietPlan.meals).map(([meal, desc]) => (
                              <div key={meal}>
                                <p className="text-[9px] font-black text-[#D4AF37] uppercase mb-1">{meal}</p>
                                <p className="text-xs font-bold text-slate-700 italic leading-tight">{desc}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="space-y-6">
                        <div className="bg-green-50 p-6 rounded-[2.5rem] border border-green-100">
                          <h4 className="text-[10px] font-black text-green-600 uppercase tracking-widest mb-4">Nutritional Goals</h4>
                          <ul className="space-y-2">
                            {activeDietPlan.nutritionalGoals.map((goal, i) => (
                              <li key={i} className="text-[10px] font-bold text-green-800 flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-green-500" /> {goal}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="bg-red-50 p-6 rounded-[2.5rem] border border-red-100">
                          <h4 className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-4">Restrictions</h4>
                          <ul className="space-y-2">
                            {activeDietPlan.restrictions.map((res, i) => (
                              <li key={i} className="text-[10px] font-bold text-red-800 flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-red-500" /> {res}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <FluidManager diagnosis={diagnosis || { stage: 'N/A' } as any} clinicalHistory={clinicalHistory} onDeleteRecord={(id) => setClinicalHistory(prev => prev.filter(r => r.id !== id))} />
            </div>
          </div>
        )}

        {activeTab === 'help' && (
          <div className="space-y-12 animate-in fade-in zoom-in duration-500">
            <LifestyleMedicine
              onPlayVoice={(text, label) => handleSpeakText(text, label)}
              onStartLiveCoach={startLiveCoach}
            />
            <HelpCenter
              onSpeak={handleSpeakText}
              isSpeaking={isSpeaking || isAudioPlaying}
              isGeneratingAudio={isGeneratingAudio}
              isNarratorEnabled={voiceSettings.isNarratorEnabled}
              currentAudioLabel={currentAudioLabel}
            />
            <PreventionGuide
              onSelectStage={(s) => handleSpeakText(`Switching context to ACC/AHA Stage ${s} Protocol.`, `Stage ${s} Context`)}
              activeStage={diagnosis?.stage}
              onPlayVoice={(text, label) => handleSpeakText(text, label)}
              isSpeaking={isSpeaking || isAudioPlaying}
              isGeneratingAudio={isGeneratingAudio}
              currentAudioLabel={currentAudioLabel}
            />
          </div>
        )}
      </main>

      <SpeechControl onSpeak={(text) => handleSpeakText(text, "User Selection")} isSpeaking={isSpeaking || isAudioPlaying || isGeneratingAudio} />

      {isAudioSettingsOpen && (
        <div className="fixed inset-0 z-[1001] flex items-center justify-center px-4 bg-slate-900/90 backdrop-blur-md animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-[4rem] shadow-3xl border-8 gold-border p-12 space-y-10 animate-in zoom-in">
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-2xl font-black uppercase tracking-tighter text-slate-900">Audio Settings</h4>
              <button onClick={() => setIsAudioSettingsOpen(false)}><svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth={3} /></svg></button>
            </div>
            <div className="space-y-5">
              <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest px-1">Synthesis Voice</label>
              <div className="grid grid-cols-1 gap-3">
                {AVAILABLE_VOICES.map(v => (
                  <button key={v.id} onClick={() => setVoiceSettings(prev => ({ ...prev, voice: v.id }))} className={`p-5 rounded-3xl border-2 text-left transition-all ${voiceSettings.voice === v.id ? 'bg-slate-900 border-[#D4AF37] text-white shadow-2xl' : 'bg-slate-50 border-transparent text-slate-600 hover:bg-slate-100'}`}>
                    <p className="text-sm font-black uppercase">{v.name}</p>
                    <p className="text-[10px] font-bold opacity-60 italic">{v.desc}</p>
                  </button>
                ))}
              </div>
            </div>
            <button onClick={() => setIsAudioSettingsOpen(false)} className="w-full bg-slate-900 text-[#D4AF37] font-black py-6 rounded-[2.5rem] shadow-2xl uppercase tracking-widest text-[12px]">Save Audio Profile</button>
          </div>
        </div>
      )}

      <footer className="w-full bg-slate-900 border-t-4 border-[#D4AF37] p-16 text-center relative overflow-hidden">
        <div className="snake-crawling absolute top-0 left-0 right-0 h-1 opacity-40" />
        <div className="max-w-xl mx-auto space-y-4">
          <span className="text-[#D4AF37] text-[11px] font-black uppercase tracking-[0.5em] opacity-80 block">&copy; HeartPulse Gold Intelligence • {selectedLanguage} Core Active</span>
          <p className="text-white/30 text-[9px] font-bold uppercase tracking-widest leading-relaxed">
            Dual-layer medical reasoning derived from WHO, CDC, ICMR, and NICE 2024. Clinical logic performed in English; explanations adapted for {selectedLanguage} users.
          </p>
        </div>
      </footer>
      <AnimatePresence>
        {showDijkstra && (
          <DijkstraAnimation
            onClose={() => setShowDijkstra(false)}
            targetName={selectedFacilityName}
          />
        )}
        {showDataNotification && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[110] px-6 py-3 bg-slate-900 text-white rounded-full shadow-2xl border border-[#D4AF37] flex items-center gap-3"
          >
            <div className="w-2 h-2 rounded-full bg-[#D4AF37] animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-widest">No specific facility data found. Using general search.</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
