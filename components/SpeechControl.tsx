
import React, { useState, useEffect, useRef } from 'react';

interface SpeechControlProps {
  onSpeak: (text: string) => void;
  isSpeaking: boolean;
}

const SpeechControl: React.FC<SpeechControlProps> = ({ onSpeak, isSpeaking }) => {
  const [selection, setSelection] = useState<{ text: string; x: number; y: number } | null>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseUp = () => {
      setTimeout(() => {
        const selectedText = window.getSelection()?.toString().trim();
        if (selectedText && selectedText.length > 3) {
          const range = window.getSelection()?.getRangeAt(0);
          const rect = range?.getBoundingClientRect();
          if (rect) {
            setSelection({
              text: selectedText,
              x: rect.left + rect.width / 2,
              y: rect.top + window.scrollY - 10,
            });
          }
        } else {
          setSelection(null);
        }
      }, 10);
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (bubbleRef.current && bubbleRef.current.contains(e.target as Node)) return;
      setSelection(null);
    };

    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('mousedown', handleMouseDown);
    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, []);

  if (!selection) return null;

  return (
    <div 
      ref={bubbleRef}
      className="fixed z-[999] animate-in fade-in zoom-in slide-in-from-bottom-2 duration-200"
      style={{ left: `${selection.x}px`, top: `${selection.y}px`, transform: 'translate(-50%, -100%)' }}
    >
      <button
        onClick={() => {
          onSpeak(selection.text);
          setSelection(null);
        }}
        disabled={isSpeaking}
        className="bg-slate-900 text-white px-4 py-2 rounded-full shadow-2xl border border-[#D4AF37] flex items-center gap-2 hover:bg-[#D4AF37] transition-all group active:scale-95"
      >
        <svg className={`w-4 h-4 text-[#D4AF37] group-hover:text-white ${isSpeaking ? 'animate-pulse' : ''}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217z" />
        </svg>
        <span className="text-[10px] font-black uppercase tracking-widest">Speak Selection</span>
      </button>
      <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-slate-900 mx-auto" />
    </div>
  );
};

export default SpeechControl;
