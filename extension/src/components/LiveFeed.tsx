import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Radio, Waves } from 'lucide-react';

interface TranscriptSegment {
  text: string;
  isInterim: boolean;
  speaker?: string;
}

interface LiveFeedProps {
  transcript: TranscriptSegment[];
  isRecording: boolean;
  onToggleRecording: () => void;
  sessionId: string | null;
}

const LiveFeed: React.FC<LiveFeedProps> = ({ transcript, isRecording, onToggleRecording, sessionId }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcript]);

  const getSpeakerColor = (speaker: string | undefined) => {
    if (!speaker) return 'var(--text-dim)';
    const colors = ['#a78bfa', '#22d3ee', '#ec4899', '#f59e0b', '#10b981'];
    const index = isNaN(parseInt(speaker)) ? 0 : parseInt(speaker) % colors.length;
    return colors[index];
  }

  return (
    <div className="flex-1 flex flex-col h-full min-w-0 bg-black/5 relative">
      <header className="h-20 border-b border-white/5 flex items-center justify-between px-10 bg-black/20 backdrop-blur-md z-10">
        <div className="flex items-center gap-5">
          <div className="w-10 h-10 rounded-full bg-violet-500/10 flex items-center justify-center">
             <Waves className={`w-5 h-5 ${isRecording ? 'text-violet-400 animate-pulse' : 'text-zinc-600'}`} />
          </div>
          <div className="flex flex-col">
            <h2 className="text-sm font-bold text-white tracking-tight">Transcription Stream</h2>
            <div className="flex items-center gap-2">
               <div className={`w-1.5 h-1.5 rounded-full ${isRecording ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]' : 'bg-zinc-700'}`} />
               <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">
                 {sessionId ? `Session ${sessionId.split('-')[0]}` : 'Ready for capture'}
               </p>
            </div>
          </div>
        </div>

        <button
          onClick={onToggleRecording}
          className={`group relative flex items-center gap-3 px-8 py-3 rounded-2xl font-bold text-sm transition-all duration-500 overflow-hidden ${
            isRecording 
              ? 'bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500/20' 
              : 'bg-violet-600 text-white shadow-[0_8px_24px_rgba(139,92,246,0.25)] hover:shadow-[0_12px_32px_rgba(139,92,246,0.35)] hover:-translate-y-0.5 active:translate-y-0'
          }`}
        >
          <div className="relative z-10 flex items-center gap-3">
            {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            <span className="tracking-tight">{isRecording ? 'Ghost Out' : 'Ghost In'}</span>
          </div>
          {!isRecording && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
          )}
        </button>
      </header>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-10 py-8 space-y-8 scroll-smooth no-scrollbar"
      >
        <AnimatePresence initial={false}>
          {transcript.length > 0 ? (
            transcript.map((line, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10, filter: 'blur(10px)' }}
                animate={{ opacity: line.isInterim ? 0.4 : 1, y: 0, filter: 'blur(0px)' }}
                className="flex gap-6 items-start group"
              >
                <div 
                  className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 text-[10px] font-bold mt-1 transition-all duration-300"
                  style={{ 
                    backgroundColor: line.speaker ? getSpeakerColor(line.speaker) + '15' : 'rgba(255,255,255,0.03)',
                    color: line.speaker ? getSpeakerColor(line.speaker) : 'var(--text-dim)',
                    border: `1px solid ${line.speaker ? getSpeakerColor(line.speaker) + '25' : 'rgba(255,255,255,0.05)'}`
                  }}
                >
                  {line.speaker ? `S${line.speaker}` : '?'}
                </div>
                <div className="flex-1 pt-2">
                  <p className={`text-lg leading-relaxed transition-all duration-500 ${line.isInterim ? 'text-zinc-500' : 'text-white/90'}`}>
                    {line.text}
                  </p>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="relative mb-8">
                <motion.div 
                  animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }}
                  transition={{ repeat: Infinity, duration: 4 }}
                  className="absolute inset-0 bg-violet-600 rounded-full blur-3xl"
                />
                <div className="relative w-24 h-24 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center backdrop-blur-xl">
                  <Radio className="w-10 h-10 text-violet-400 opacity-40" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-white mb-2 font-display">Silence in the Ether</h3>
              <p className="text-zinc-500 max-w-xs leading-relaxed">
                {isRecording ? 'Listening for neural vibrations...' : 'Invoke the Ghost to begin capturing cognitive streams.'}
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>
      
      {isRecording && (
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-bg-deep to-transparent pointer-events-none" />
      )}
    </div>
  );
};

export default LiveFeed;
