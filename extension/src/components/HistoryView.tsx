import React from 'react';
import { Calendar, Clock, MessageSquare, ChevronRight, BrainCircuit, Target, Mic, MicOff } from 'lucide-react';
import { motion } from 'framer-motion';

interface Session {
  id: string;
  status: string;
  started_at: string;
  ended_at?: string;
  transcript_count?: number;
  action_item_count?: number;
}

interface HistoryViewProps {
  history: Session[];
  onSelectSession: (id: string) => void;
  isRecording: boolean;
  onToggleRecording: () => void;
}

const HistoryView: React.FC<HistoryViewProps> = ({ history, onSelectSession, isRecording, onToggleRecording }) => {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="flex-1 h-full overflow-y-auto p-12 bg-black/10 relative no-scrollbar">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-16">
        <div>
          <h2 className="text-4xl font-black text-white mb-3 tracking-tight font-display">Neural Archive</h2>
          <p className="text-zinc-500 text-lg font-medium">Browse your past cognitive captures and meeting insights.</p>
        </div>

        <button
          onClick={onToggleRecording}
          className={`group relative flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-sm transition-all duration-500 overflow-hidden h-fit ${
            isRecording 
              ? 'bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500/20' 
              : 'bg-violet-600 text-white shadow-[0_8px_24px_rgba(139,92,246,0.25)] hover:shadow-[0_12px_32px_rgba(139,92,246,0.35)] hover:-translate-y-0.5'
          }`}
        >
          <div className="relative z-10 flex items-center gap-3">
            {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            <span className="tracking-tight">{isRecording ? 'Ghost Out' : 'Ghost In'}</span>
          </div>
          {!isRecording && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
          )}
        </button>
      </header>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-8"
      >
        {history.length > 0 ? (
          history.map((session) => (
            <motion.div
              key={session.id}
              variants={item}
              onClick={() => onSelectSession(session.id)}
              className="glass-card p-8 cursor-pointer group flex flex-col h-full min-h-[340px]"
            >
              <div className="flex justify-between items-start mb-8">
                <div className="w-14 h-14 rounded-2xl bg-violet-600/10 flex items-center justify-center border border-violet-500/20 group-hover:bg-violet-600/20 transition-all duration-500 group-hover:scale-110">
                  <BrainCircuit className="w-7 h-7 text-violet-400" />
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600">ID: {session.id.split('-')[0]}</span>
                  <div className={`mt-3 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-tighter border ${
                    session.status === 'active' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-white/5 text-zinc-500 border-white/5'
                  }`}>
                    {session.status}
                  </div>
                </div>
              </div>

              <div className="flex-1">
                <h3 className="text-xl font-bold text-white mb-5 group-hover:text-violet-300 transition-colors">
                  Meeting at {new Date(session.started_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </h3>

                <div className="space-y-4 mb-8">
                  <div className="flex items-center gap-3 text-zinc-400 text-sm font-medium">
                    <Calendar className="w-4 h-4 text-zinc-600" />
                    <span>{new Date(session.started_at).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                  </div>
                  <div className="flex items-center gap-3 text-zinc-400 text-sm font-medium">
                    <Clock className="w-4 h-4 text-zinc-600" />
                    <span>
                      {(() => {
                        if (!session.ended_at && session.status === 'active') return 'Recording now...';
                        if (!session.ended_at) return 'Duration unknown';
                        const start = new Date(session.started_at).getTime();
                        const end = new Date(session.ended_at).getTime();
                        const diffSec = Math.floor((end - start) / 1000);
                        if (diffSec < 60) return `Captured for ${diffSec} seconds`;
                        const diffMin = Math.floor(diffSec / 60);
                        return `Captured for ${diffMin} minute${diffMin !== 1 ? 's' : ''}`;
                      })()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-8 border-t border-white/5">
                <div className="flex gap-6">
                  <div className="flex items-center gap-2 text-zinc-500" title="Action Items">
                    <Target className="w-4 h-4" />
                    <span className="text-sm font-bold">{session.action_item_count || 0}</span>
                  </div>
                  <div className="flex items-center gap-2 text-zinc-500" title="Transcript Segments">
                    <MessageSquare className="w-4 h-4" />
                    <span className="text-sm font-bold">{session.transcript_count || 0}</span>
                  </div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center group-hover:bg-violet-600 group-hover:text-white transition-all duration-300 group-hover:translate-x-1">
                  <ChevronRight className="w-5 h-5" />
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="col-span-full h-80 flex flex-col items-center justify-center border-2 border-dashed border-white/5 rounded-[32px] bg-white/5">
            <Calendar className="w-16 h-16 mb-6 text-zinc-700" />
            <h4 className="text-2xl font-bold text-zinc-500 mb-2">No Historical Data</h4>
            <p className="text-zinc-600 font-medium">Your neural archive is currently empty.</p>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default HistoryView;
