
import React, { useState, useMemo } from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart,
  Line
} from 'recharts';
import { ClinicalRecord } from '../types';

interface HealthMonitorProps {
  records: ClinicalRecord[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/95 backdrop-blur-md p-3 rounded-2xl shadow-xl border gold-border animate-in fade-in zoom-in duration-200">
        <p className="text-[9px] font-black text-[#856404] uppercase tracking-widest mb-2 border-b border-[#F9F3E3] pb-1">{label} Summary</p>
        <div className="space-y-1.5">
          {payload.map((p: any, idx: number) => (
            <div key={idx} className="flex items-center justify-between gap-6">
              <span className="flex items-center gap-1.5 text-[10px] font-bold text-slate-700">
                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: p.color }} /> {p.name}
              </span>
              <span className="text-xs font-black text-slate-900">{p.value === 0 ? "—" : `${p.value} ${p.unit}`}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

const HealthMonitor: React.FC<HealthMonitorProps> = ({ records }) => {
  const [activeTab, setActiveTab] = useState<'vitals' | 'symptoms' | 'weight'>('vitals');

  // Transform ClinicalRecords into Chart Data - skipping 0/unknown values for accurate trending
  const chartData = useMemo(() => {
    return records.map(rec => {
      const systolic = rec.bp === "Unknown" ? 0 : (parseInt(rec.bp.split('/')[0]) || 0);
      return {
        time: rec.date,
        heartRate: rec.hr,
        bp: systolic,
        weight: rec.weight,
        symptomScore: rec.symptomScore,
        status: rec.status
      };
    });
  }, [records]);

  const stats = useMemo(() => {
    const validHR = chartData.filter(d => d.heartRate > 0);
    const validBP = chartData.filter(d => d.bp > 0);
    const validWT = chartData.filter(d => d.weight > 0);

    if (chartData.length === 0) return { hrAvg: 0, bpAvg: 0, weightTrend: 0 };
    
    const hrAvg = validHR.length > 0 ? Math.round(validHR.reduce((acc, curr) => acc + curr.heartRate, 0) / validHR.length) : 0;
    const bpAvg = validBP.length > 0 ? Math.round(validBP.reduce((acc, curr) => acc + curr.bp, 0) / validBP.length) : 0;
    const weightTrend = validWT.length > 1 ? validWT[validWT.length - 1].weight - validWT[0].weight : 0;
    
    return { hrAvg, bpAvg, weightTrend };
  }, [chartData]);

  return (
    <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border gold-border flex flex-col relative overflow-hidden group transition-all hover:gold-shadow">
      <div className="snake-crawling absolute top-0 left-0 right-0 h-1 opacity-10 group-hover:opacity-100 transition-opacity" />
      
      <div className="flex flex-col mb-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-[#D4AF37] animate-pulse" />
              Progress Visualization
            </h3>
            <p className="text-[8px] text-gray-400 font-bold uppercase tracking-[0.2em] mt-0.5">Clinical Trend Analysis</p>
          </div>
        </div>

        <div className="flex gap-2 p-1 bg-slate-50 rounded-2xl w-fit">
          {(['vitals', 'symptoms', 'weight'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${
                activeTab === tab ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="h-[240px] w-full">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            {activeTab === 'vitals' ? (
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorHR" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#856404" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#856404" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorBP" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#D4AF37" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 800, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 800, fill: '#94a3b8' }} />
                <Tooltip content={<CustomTooltip />} />
                <Area name="Heart Rate" unit="BPM" connectNulls={true} type="monotone" dataKey={(d) => d.heartRate > 0 ? d.heartRate : null} stroke="#856404" strokeWidth={2} fill="url(#colorHR)" dot={{ r: 3, fill: '#856404', strokeWidth: 1, stroke: '#fff' }} />
                <Area name="Blood Pressure (Sys)" unit="mmHg" connectNulls={true} type="monotone" dataKey={(d) => d.bp > 0 ? d.bp : null} stroke="#D4AF37" strokeWidth={3} fill="url(#colorBP)" dot={{ r: 3, fill: '#D4AF37', strokeWidth: 1, stroke: '#fff' }} />
              </AreaChart>
            ) : activeTab === 'symptoms' ? (
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 800, fill: '#94a3b8' }} />
                <YAxis domain={[0, 10]} axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 800, fill: '#94a3b8' }} />
                <Tooltip content={<CustomTooltip />} />
                <Line name="Symptom Score" unit="/10" type="stepAfter" dataKey="symptomScore" stroke="#ef4444" strokeWidth={3} dot={{ r: 4, fill: '#ef4444', strokeWidth: 2, stroke: '#fff' }} />
              </LineChart>
            ) : (
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 800, fill: '#94a3b8' }} />
                <YAxis domain={['dataMin - 1', 'dataMax + 1']} axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 800, fill: '#94a3b8' }} />
                <Tooltip content={<CustomTooltip />} />
                <Area name="Body Weight" unit="kg" connectNulls={true} type="monotone" dataKey={(d) => d.weight > 0 ? d.weight : null} stroke="#3b82f6" strokeWidth={3} fill="url(#colorWeight)" dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }} />
              </AreaChart>
            )}
          </ResponsiveContainer>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-300 font-black text-[10px] uppercase tracking-widest border-2 border-dashed border-slate-100 rounded-2xl">
            No Records Logged
          </div>
        )}
      </div>
      
      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="p-4 bg-[#F9F3E3]/20 rounded-2xl border gold-border">
          <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-1">Status Summary</span>
          <div className="flex items-end justify-between">
            <span className="text-xs font-black text-slate-900">Trend</span>
            <span className={`text-[9px] font-black uppercase ${stats.weightTrend > 0.5 ? 'text-red-500' : 'text-green-500'}`}>
              WT {stats.weightTrend >= 0 ? '+' : ''}{stats.weightTrend.toFixed(1)}kg
            </span>
          </div>
        </div>
        <div className="p-4 bg-slate-900 rounded-2xl border border-[#D4AF37]">
          <span className="text-[8px] font-black text-[#D4AF37] uppercase tracking-widest block mb-1">Alert Baseline</span>
          <div className="flex items-end justify-between">
            <span className="text-xs font-black text-white">{stats.bpAvg || "—"} SYS</span>
            <span className="text-[8px] font-black text-[#D4AF37] uppercase">Avg BPM: {stats.hrAvg || "—"}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HealthMonitor;
