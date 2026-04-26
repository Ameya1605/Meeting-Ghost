import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, CheckCircle, Share2, Sparkles, BrainCircuit, Activity } from 'lucide-react';

interface ActionItem {
  id: number;
  content: string;
  assigned_to: string;
  priority: 'Low' | 'Medium' | 'High';
  status: string;
}

interface Decision {
  id: number;
  content: string;
}

interface IntelligencePanelProps {
  insights: ActionItem[];
  decisions: Decision[];
  isAnalyzing: boolean;
  onSync: () => void;
  isSyncing: boolean;
}

const IntelligencePanel: React.FC<IntelligencePanelProps> = ({ insights, decisions, isAnalyzing, onSync, isSyncing }) => {
  return (
    <aside className="w-[300px] border-l border-white/5 bg-black/40 backdrop-blur-3xl flex flex-col h-full z-10">
      <header className="h-20 border-b border-white/5 flex items-center px-8 bg-black/20 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20">
            <BrainCircuit className="w-4 h-4 text-cyan-400" />
          </div>
          <h3 className="font-bold text-xs uppercase tracking-widest text-white/90">Intelligence</h3>
        </div>
        {(insights.length > 0 || decisions.length > 0) && (
          <button
            onClick={onSync}
            disabled={isSyncing}
            className="ml-auto p-2 rounded-lg hover:bg-white/5 text-cyan-400 hover:text-cyan-300 transition-all border border-transparent hover:border-white/5"
            title="Sync to Slack"
          >
            <Share2 className={`w-4 h-4 ${isSyncing ? 'animate-pulse' : ''}`} />
          </button>
        )}
      </header>

      <div className="flex-1 overflow-y-auto p-8 space-y-10 no-scrollbar">
        {isAnalyzing && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-violet-600/10 border border-violet-500/20 rounded-2xl p-5 flex items-center gap-4 relative overflow-hidden group"
          >
            <motion.div 
              animate={{ x: ['-100%', '100%'] }}
              transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
              className="absolute inset-0 bg-gradient-to-r from-transparent via-violet-500/10 to-transparent"
            />
            <Sparkles className="w-5 h-5 text-violet-400 animate-spin-slow" />
            <span className="text-xs text-violet-300 font-bold tracking-tight uppercase">Distilling Context...</span>
          </motion.div>
        )}

        <section>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Target className="w-4 h-4 text-red-400" />
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Action Items</h4>
            </div>
            <span className="text-[10px] font-bold text-zinc-700 bg-white/5 px-2 py-0.5 rounded-full">{insights.length}</span>
          </div>
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {insights.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="glass-card p-4 group"
                >
                  <div className="flex justify-between items-start mb-3">
                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-extrabold uppercase tracking-tighter ${
                      item.priority === 'High' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 
                      item.priority === 'Medium' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' : 
                      'bg-green-500/10 text-green-400 border border-green-500/20'
                    }`}>
                      {item.priority}
                    </span>
                    <span className="text-[10px] text-zinc-500 font-bold bg-black/40 px-2 py-0.5 rounded-lg border border-white/5">@{item.assigned_to.split(' ')[0]}</span>
                  </div>
                  <p className="text-sm text-zinc-300 leading-relaxed font-medium">{item.content}</p>
                </motion.div>
              ))}
            </AnimatePresence>
            {insights.length === 0 && !isAnalyzing && (
              <div className="py-8 text-center border border-dashed border-white/5 rounded-2xl">
                 <p className="text-[11px] text-zinc-600 font-medium italic">No commitments detected.</p>
              </div>
            )}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-4 h-4 text-cyan-400" />
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Key Decisions</h4>
            </div>
            <span className="text-[10px] font-bold text-zinc-700 bg-white/5 px-2 py-0.5 rounded-full">{decisions.length}</span>
          </div>
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {decisions.map((decision) => (
                <motion.div
                  key={decision.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="relative pl-6 py-1 group"
                >
                  <div className="absolute left-0 top-1.5 w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.6)] group-hover:scale-125 transition-transform" />
                  <p className="text-sm text-zinc-300 leading-relaxed font-medium">{decision.content}</p>
                </motion.div>
              ))}
            </AnimatePresence>
            {decisions.length === 0 && !isAnalyzing && (
              <div className="py-8 text-center border border-dashed border-white/5 rounded-2xl">
                 <p className="text-[11px] text-zinc-600 font-medium italic">No formal agreements.</p>
              </div>
            )}
          </div>
        </section>
      </div>

      <div className="p-8 bg-gradient-to-t from-black/60 to-transparent border-t border-white/5 backdrop-blur-xl">
        <div className="bg-violet-600/5 border border-violet-500/10 rounded-2xl p-5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
             <Activity className="w-12 h-12 text-violet-400" />
          </div>
          <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Cognitive Load</p>
          <div className="flex items-end justify-between relative z-10">
            <span className="text-3xl font-black text-white tracking-tighter">{insights.length + decisions.length}</span>
            <div className="flex gap-1.5 mb-1.5">
              {[...Array(6)].map((_, i) => (
                <motion.div 
                  key={i} 
                  initial={{ height: 4 }}
                  animate={{ height: i < (insights.length / 1.5) ? [8, 16, 12] : 4 }}
                  transition={{ repeat: Infinity, duration: 2, delay: i * 0.2 }}
                  className={`w-1.5 rounded-full ${i < (insights.length / 1.5) ? 'bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.5)]' : 'bg-zinc-800'}`} 
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default IntelligencePanel;
