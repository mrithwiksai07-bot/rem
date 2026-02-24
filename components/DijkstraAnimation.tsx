import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Home, Hospital, ArrowRight, CheckCircle2, Search } from 'lucide-react';

interface Node {
  id: string;
  name: string;
  x: number;
  y: number;
  distance: number;
  visited: boolean;
  isTarget?: boolean;
}

interface Edge {
  from: string;
  to: string;
  weight: number;
}

interface DijkstraAnimationProps {
  onClose: () => void;
  targetName?: string;
}

export const DijkstraAnimation: React.FC<DijkstraAnimationProps> = ({ onClose, targetName = "Hospital" }) => {
  const [step, setStep] = useState(0);
  const [nodes, setNodes] = useState<Node[]>([
    { id: 'home', name: 'Home', x: 50, y: 150, distance: 0, visited: false },
    { id: 'A', name: 'Point A', x: 200, y: 50, distance: Infinity, visited: false },
    { id: 'B', name: 'Point B', x: 200, y: 250, distance: Infinity, visited: false },
    { id: 'target', name: targetName, x: 350, y: 150, distance: Infinity, visited: false, isTarget: true },
  ]);

  const edges: Edge[] = [
    { from: 'home', to: 'A', weight: 5 },
    { from: 'home', to: 'B', weight: 2 },
    { from: 'A', to: 'target', weight: 3 },
    { from: 'B', to: 'target', weight: 4 },
  ];

  const [activeEdge, setActiveEdge] = useState<Edge | null>(null);
  const [path, setPath] = useState<string[]>([]);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (step === 0) {
        // Step 1: Initialize
        setStep(1);
      } else if (step === 1) {
        // Step 2: Check Home -> B (Smallest)
        setActiveEdge(edges.find(e => e.from === 'home' && e.to === 'B') || null);
        setStep(2);
      } else if (step === 2) {
        // Update B distance
        setNodes(prev => prev.map(n => n.id === 'B' ? { ...n, distance: 2 } : n));
        setStep(3);
      } else if (step === 3) {
        // Step 3: Check Home -> A
        setActiveEdge(edges.find(e => e.from === 'home' && e.to === 'A') || null);
        setStep(4);
      } else if (step === 4) {
        // Update A distance
        setNodes(prev => prev.map(n => n.id === 'A' ? { ...n, distance: 5 } : n));
        setStep(5);
      } else if (step === 5) {
        // Step 4: From B to Target
        setActiveEdge(edges.find(e => e.from === 'B' && e.to === 'target') || null);
        setStep(6);
      } else if (step === 6) {
        // Update Target distance via B (2 + 4 = 6)
        setNodes(prev => prev.map(n => n.id === 'target' ? { ...n, distance: 6 } : n));
        setStep(7);
      } else if (step === 7) {
        // Step 5: Check A to Target
        setActiveEdge(edges.find(e => e.from === 'A' && e.to === 'target') || null);
        setStep(8);
      } else if (step === 8) {
        // Compare A path (5 + 3 = 8) vs B path (6). Keep 6.
        setStep(9);
      } else if (step === 9) {
        // Final Path
        setPath(['home', 'B', 'target']);
        setIsComplete(true);
        setActiveEdge(null);
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [step]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xl">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-2xl bg-white rounded-[3rem] overflow-hidden shadow-2xl border-4 border-[#D4AF37]"
      >
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <div>
            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Dijkstra's Pathfinding</h2>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Calculating Shortest Route to {targetName}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="p-12 relative h-[400px] bg-white overflow-hidden">
          {/* Google Maps Background Layer */}
          <div className="absolute inset-0 opacity-20 pointer-events-none">
            <iframe 
              width="100%" 
              height="100%" 
              frameBorder="0" 
              style={{ border: 0 }}
              src={`https://www.google.com/maps/embed/v1/view?key=${process.env.GEMINI_API_KEY}&center=17.3850,78.4867&zoom=12&maptype=roadmap`}
              allowFullScreen
            ></iframe>
            {/* Fallback if API key is not valid for Maps Embed or if we want a generic look */}
            <div className="absolute inset-0 bg-[url('https://www.google.com/maps/vt/pb=!1m4!1m3!1i12!2i2345!3i1234!2m3!1e0!2sm!3i123456789!3m8!2sen!3sus!5e1105!12m4!1e68!2m2!1sset!2sRoadmap!4e0!5m1!1e0!23i12345678')] bg-cover opacity-50"></div>
          </div>

          {/* SVG for Edges */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            {edges.map((edge, i) => {
              const fromNode = nodes.find(n => n.id === edge.from)!;
              const toNode = nodes.find(n => n.id === edge.to)!;
              const isActive = activeEdge?.from === edge.from && activeEdge?.to === edge.to;
              const isInPath = path.includes(edge.from) && path.includes(edge.to) && 
                               path.indexOf(edge.to) === path.indexOf(edge.from) + 1;

              return (
                <g key={i}>
                  <line 
                    x1={fromNode.x} y1={fromNode.y} 
                    x2={toNode.x} y2={toNode.y} 
                    stroke={isInPath ? '#D4AF37' : (isActive ? '#3b82f6' : '#e2e8f0')} 
                    strokeWidth={isInPath ? 6 : (isActive ? 4 : 2)}
                    className="transition-all duration-500"
                  />
                  <text 
                    x={(fromNode.x + toNode.x) / 2} 
                    y={(fromNode.y + toNode.y) / 2 - 10} 
                    className="text-[12px] font-black fill-slate-400"
                  >
                    {edge.weight}km
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Nodes */}
          {nodes.map((node) => (
            <motion.div
              key={node.id}
              style={{ left: node.x, top: node.y }}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
            >
              <motion.div 
                animate={{ 
                  scale: path.includes(node.id) ? 1.2 : 1,
                  backgroundColor: path.includes(node.id) ? '#D4AF37' : (node.distance === 0 ? '#1e293b' : '#f8fafc')
                }}
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg border-2 ${path.includes(node.id) ? 'border-[#D4AF37]' : 'border-slate-200'}`}
              >
                {node.id === 'home' ? <Home className={path.includes(node.id) ? 'text-white' : 'text-white'} size={20} /> : 
                 node.isTarget ? <Hospital className={path.includes(node.id) ? 'text-white' : 'text-slate-400'} size={20} /> : 
                 <MapPin className={path.includes(node.id) ? 'text-white' : 'text-slate-400'} size={20} />}
              </motion.div>
              <div className="mt-2 text-center">
                <p className="text-[10px] font-black text-slate-900 uppercase tracking-tighter">{node.name}</p>
                <p className={`text-[12px] font-black ${node.distance === Infinity ? 'text-slate-300' : 'text-[#D4AF37]'}`}>
                  {node.distance === Infinity ? '∞' : `${node.distance}km`}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="p-8 bg-slate-900 text-white">
          <div className="flex items-center gap-6">
            <div className="flex-1">
              <h3 className="text-[10px] font-black text-[#D4AF37] uppercase tracking-[0.2em] mb-2">Algorithm Status</h3>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${(step / 9) * 100}%` }}
                  className="h-full bg-[#D4AF37]"
                />
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Shortest Distance</p>
              <p className="text-2xl font-black text-white">{isComplete ? '6km' : 'Calculating...'}</p>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div 
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="mt-6 flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/10"
            >
              <div className="w-8 h-8 rounded-full bg-[#D4AF37]/20 flex items-center justify-center text-[#D4AF37]">
                {isComplete ? <CheckCircle2 size={18} /> : <Search size={18} />}
              </div>
              <p className="text-sm font-medium italic text-slate-300">
                {step === 0 && "Initializing Dijkstra's Algorithm..."}
                {step === 1 && "Checking nearest unvisited nodes from Home..."}
                {step === 2 && "Found Point B at 2km. Smallest distance selected."}
                {step === 3 && "Checking alternative path through Point A..."}
                {step === 4 && "Point A is 5km away. Keeping Point B as current best."}
                {step === 5 && "Extending path from Point B to the Hospital..."}
                {step === 6 && "Total distance via B is 6km (2km + 4km)."}
                {step === 7 && "Checking if path through A is shorter..."}
                {step === 8 && "Path via A is 8km (5km + 3km). 6km is shorter."}
                {step === 9 && "Shortest path found: Home → Point B → Hospital."}
              </p>
            </motion.div>
          </AnimatePresence>

          {isComplete && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => {
                window.open(`https://www.google.com/maps/search/diagnostic+center+near+me`, '_blank');
                onClose();
              }}
              className="w-full mt-6 py-4 bg-[#D4AF37] text-slate-900 font-black uppercase tracking-[0.2em] rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
            >
              View Real-Time Map <ArrowRight size={18} />
            </motion.button>
          )}
        </div>
      </motion.div>
    </div>
  );
};
