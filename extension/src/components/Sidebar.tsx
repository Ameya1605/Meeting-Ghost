import React from 'react';
import { History, Zap, Settings, Ghost, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

interface Session {
  id: string;
  status: string;
  started_at: string;
}

interface SidebarProps {
  view: 'live' | 'history';
  setView: (view: 'live' | 'history') => void;
  history: Session[];
  onSelectSession: (id: string) => void;
  isRecording: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ view, setView, history, onSelectSession, isRecording }) => {
  return (
    <aside className="w-[240px] border-r border-white/5 flex flex-col h-full bg-black/40 backdrop-blur-3xl z-20">
      <div className="p-6 flex items-center gap-4 mb-4">
        <div className="w-10 h-10 rounded-2xl bg-violet-600/20 flex items-center justify-center border border-violet-500/30 shadow-[0_0_20px_rgba(139,92,246,0.2)]">
          <Ghost className="w-6 h-6 text-violet-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white font-display">Ghost</h1>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Active</span>
          </div>
        </div>
      </div>

      <nav className="px-3 space-y-1.5 flex-1 overflow-y-auto no-scrollbar">
        <button
          onClick={() => setView('live')}
          className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-300 group relative ${
            view === 'live' 
              ? 'bg-violet-600/10 text-violet-300 border border-violet-500/20' 
              : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5 border border-transparent'
          }`}
        >
          <Zap className={`w-5 h-5 ${view === 'live' ? 'text-violet-400' : 'text-zinc-600 group-hover:text-zinc-400'}`} />
          <span className="font-semibold text-sm">Live Focus</span>
          {isRecording && (
            <motion.div 
              animate={{ opacity: [0.4, 1, 0.4] }} 
              transition={{ repeat: Infinity, duration: 2 }}
              className="w-2 h-2 rounded-full bg-red-500 ml-auto shadow-[0_0_12px_rgba(239,68,68,0.8)]" 
            />
          )}
          {view === 'live' && (
            <motion.div layoutId="active-pill" className="absolute left-0 w-1 h-6 bg-violet-500 rounded-full" />
          )}
        </button>

        <button
          onClick={() => setView('history')}
          className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-300 group relative ${
            view === 'history' 
              ? 'bg-violet-600/10 text-violet-300 border border-violet-500/20' 
              : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5 border border-transparent'
          }`}
        >
          <History className={`w-5 h-5 ${view === 'history' ? 'text-violet-400' : 'text-zinc-600 group-hover:text-zinc-400'}`} />
          <span className="font-semibold text-sm">Neural Archive</span>
          {view === 'history' && (
            <motion.div layoutId="active-pill" className="absolute left-0 w-1 h-6 bg-violet-500 rounded-full" />
          )}
        </button>

        <div className="pt-8 pb-4">
          <div className="px-4 flex items-center justify-between mb-4">
             <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-600">Recent Captures</p>
             <ChevronRight className="w-3 h-3 text-zinc-800" />
          </div>
          <div className="space-y-1">
            {history.slice(0, 6).map((session) => (
              <button
                key={session.id}
                onClick={() => onSelectSession(session.id)}
                className="w-full text-left px-4 py-2.5 rounded-xl text-xs text-zinc-500 hover:text-white hover:bg-white/5 transition-all flex items-center gap-3 group border border-transparent hover:border-white/5"
              >
                <div className="w-2 h-2 rounded-full bg-zinc-800 group-hover:bg-violet-500 transition-colors" />
                <div className="flex flex-col min-w-0">
                  <span className="truncate font-medium">{new Date(session.started_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(session.started_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
                  <span className="text-[9px] opacity-40 uppercase tracking-tighter">Session {session.id.split('-')[0]}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </nav>

      <div className="p-4 border-t border-white/5 mt-auto">
        <button className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-zinc-500 hover:text-zinc-300 transition-all hover:bg-white/5">
          <Settings className="w-5 h-5" />
          <span className="font-semibold text-sm">Ghost Settings</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
