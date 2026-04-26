import { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import LiveFeed from './components/LiveFeed';
import IntelligencePanel from './components/IntelligencePanel';
import Visualizer from './components/Visualizer';
import RecapModal from './components/RecapModal';
import HistoryView from './components/HistoryView';
import { ShieldAlert, History, Zap, BrainCircuit } from 'lucide-react';
import './App.css';

interface TranscriptSegment {
  text: string;
  isInterim: boolean;
  speaker?: string;
}

interface Session {
  id: string;
  status: string;
  started_at: string;
  ended_at?: string;
  transcript_count?: number;
  action_item_count?: number;
}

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

function App() {
  const [view, setView] = useState<'live' | 'history' | 'intelligence'>('live');
  const [isRecording, setIsRecording] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<TranscriptSegment[]>([]);
  const [history, setHistory] = useState<Session[]>([]);
  const [insights, setInsights] = useState<ActionItem[]>([]);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [recap, setRecap] = useState<string | null>(null);
  const [showRecap, setShowRecap] = useState(false);
  const [isMockMode, setIsMockMode] = useState(false);
  const [isSmallScreen, setIsSmallScreen] = useState(window.innerWidth < 840);

  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const handleResize = () => setIsSmallScreen(window.innerWidth < 840);
    window.addEventListener('resize', handleResize);
    fetchHistory();

    // Check environment
    if (typeof chrome === 'undefined' || !chrome.runtime) {
      setIsMockMode(true);
      console.log("Running in Browser (Mock Mode)");
    } else {
      if (chrome.storage && chrome.storage.session) {
        chrome.storage.session.get(['session_id'], (result: { [key: string]: any }) => {
          if (result.session_id) {
            setIsRecording(true);
            setSessionId(result.session_id);
            connectToEvents(result.session_id);
            fetchSessionInsights(result.session_id);
            fetchSessionDecisions(result.session_id);
            fetchSessionRecap(result.session_id);
          }
        });
      }
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  const connectToEvents = (id: string) => {
    if (wsRef.current) wsRef.current.close();

    const ws = new WebSocket(`ws://localhost:8000/ws/events/${id}`);
    wsRef.current = ws;

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'transcript') {
          setTranscript(prev => {
            const newSegment: TranscriptSegment = { 
              text: data.text, 
              isInterim: data.is_final === false,
              speaker: data.speaker
            };
            
            if (data.is_final) {
              return [...prev.filter(s => !s.isInterim), newSegment];
            } else {
              const base = prev.filter(s => !s.isInterim);
              return [...base, newSegment];
            }
          });
        } else if (data.type === 'insights_ready') {
          setIsAnalyzing(false);
          fetchSessionInsights(id);
          fetchSessionDecisions(id);
          fetchSessionRecap(id);
        }
      } catch (e) {
        console.error("Failed to parse event", e);
      }
    };
  };

  const fetchHistory = async () => {
    try {
      const response = await fetch('http://localhost:8000/sessions');
      const data = await response.json();
      setHistory(data);
    } catch (e) {
      console.error("Failed to fetch history", e);
      setError("Ghost Backend Offline");
    }
  };

  const fetchSessionInsights = async (id: string) => {
    try {
      const response = await fetch(`http://localhost:8000/session/${id}/insights`);
      const data = await response.json();
      setInsights(data.insights);
    } catch (e) {
      console.error("Failed to fetch insights", id, e);
    }
  };

  const fetchSessionDecisions = async (id: string) => {
    try {
      const response = await fetch(`http://localhost:8000/session/${id}/decisions`);
      const data = await response.json();
      setDecisions(data.decisions);
    } catch (e) {
      console.error("Failed to fetch decisions", id, e);
    }
  };

  const fetchSessionTranscript = async (id: string) => {
    try {
      const response = await fetch(`http://localhost:8000/session/${id}/transcript`);
      const data = await response.json();
      setTranscript(data.transcript);
    } catch (e) {
      console.error("Failed to fetch transcript", id, e);
    }
  };

  const fetchSessionRecap = async (id: string) => {
    try {
      const response = await fetch(`http://localhost:8000/session/${id}/recap`);
      const data = await response.json();
      if (data.recap) setRecap(data.recap);
    } catch (e) {
      console.error("Failed to fetch recap", id, e);
    }
  };

  const handleSyncToSlack = async () => {
    if (!sessionId) return;
    setIsSyncing(true);
    try {
      const response = await fetch(`http://localhost:8000/session/${sessionId}/sync/slack`, { method: 'POST' });
      if (response.ok) {
        // Success feedback
      }
    } catch (e) {
      console.error("Sync failed", e);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSelectHistorySession = (id: string) => {
    setSessionId(id);
    setView('live');
    fetchSessionTranscript(id);
    fetchSessionInsights(id);
    fetchSessionDecisions(id);
    fetchSessionRecap(id);
  };

  const handleToggleRecording = async () => {
    if (isMockMode) {
      const mockId = "mock-" + Math.random().toString(36).substr(2, 9);
      if (isRecording) {
        setIsRecording(false);
        setIsAnalyzing(true);
        setTimeout(() => {
          setIsAnalyzing(false);
          fetchHistory();
        }, 2000);
      } else {
        setIsRecording(true);
        setSessionId(mockId);
        setInsights([]);
        setDecisions([]);
        setTranscript([{ text: "Mock transcription started...", isInterim: false }]);
      }
      return;
    }

    if (isRecording) {
      chrome.runtime.sendMessage({ action: 'STOP_RECORDING' }, (response: any) => {
        if (response?.success) {
          setIsRecording(false);
          setIsAnalyzing(true);
          fetchHistory();
        } else {
          setError(response?.error || 'Failed to stop recording');
        }
      });
    } else {
      chrome.runtime.sendMessage({ action: 'START_RECORDING' }, (response: any) => {
        if (response?.success) {
          setIsRecording(true);
          setSessionId(response.sessionId);
          setInsights([]);
          setDecisions([]);
          setTranscript([]);
          setRecap(null);
          connectToEvents(response.sessionId);
        } else {
          setError(response?.error || 'Failed to start recording');
        }
      });
    }
  };

  return (
    <div className="container relative overflow-hidden font-display">
      <Visualizer isRecording={isRecording} />
      
      {!isSmallScreen && (
        <div className="sidebar h-full">
          <Sidebar 
            view={view === 'history' ? 'history' : 'live'} 
            setView={(v) => setView(v === 'history' ? 'history' : 'live')} 
            history={history} 
            onSelectSession={handleSelectHistorySession}
            isRecording={isRecording}
          />
        </div>
      )}

      <main className="main-content">
        {view === 'live' ? (
          <LiveFeed 
            transcript={transcript}
            isRecording={isRecording}
            onToggleRecording={handleToggleRecording}
            sessionId={sessionId}
          />
        ) : view === 'history' ? (
          <HistoryView 
            history={history}
            onSelectSession={handleSelectHistorySession}
            isRecording={isRecording}
            onToggleRecording={handleToggleRecording}
          />
        ) : (
          <div className="flex-1 overflow-hidden">
             <IntelligencePanel 
                insights={insights}
                decisions={decisions}
                isAnalyzing={isAnalyzing}
                onSync={handleSyncToSlack}
                isSyncing={isSyncing}
              />
          </div>
        )}

        {!isSmallScreen && view === 'live' && (
          <IntelligencePanel 
            insights={insights}
            decisions={decisions}
            isAnalyzing={isAnalyzing}
            onSync={handleSyncToSlack}
            isSyncing={isSyncing}
          />
        )}
      </main>

      {/* Mobile Navigation Bar */}
      {isSmallScreen && (
        <nav className="fixed bottom-0 left-0 right-0 h-16 bg-black/60 backdrop-blur-2xl border-t border-white/5 flex items-center justify-around px-6 z-50">
          <button 
            onClick={() => setView('history')}
            className={`flex flex-col items-center gap-1 transition-all ${view === 'history' ? 'text-violet-400' : 'text-zinc-500'}`}
          >
            <History size={20} />
            <span className="text-[10px] font-bold uppercase tracking-tighter">Archive</span>
          </button>
          <button 
            onClick={() => setView('live')}
            className={`flex flex-col items-center gap-1 transition-all ${view === 'live' ? 'text-violet-400' : 'text-zinc-500'}`}
          >
            <Zap size={20} />
            <span className="text-[10px] font-bold uppercase tracking-tighter">Stream</span>
          </button>
          <button 
            onClick={() => setView('intelligence')}
            className={`flex flex-col items-center gap-1 transition-all ${view === 'intelligence' ? 'text-violet-400' : 'text-zinc-500'}`}
          >
            <BrainCircuit size={20} />
            <span className="text-[10px] font-bold uppercase tracking-tighter">Mind</span>
          </button>
        </nav>
      )}

      {recap && (
        <button 
          onClick={() => setShowRecap(true)}
          className={`fixed ${isSmallScreen ? 'bottom-20' : 'bottom-8'} right-8 z-10 w-14 h-14 bg-violet-600 hover:bg-violet-500 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/20 transition-all shadow-2xl hover:scale-110 active:scale-95 group`}
          title="View Recap"
        >
          <span className="text-2xl group-hover:rotate-12 transition-transform">📄</span>
        </button>
      )}

      <RecapModal 
        isOpen={showRecap} 
        onClose={() => setShowRecap(false)} 
        recap={recap} 
      />

      {isMockMode && !error && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-amber-500/10 border border-amber-500/20 text-amber-400 px-4 py-1.5 rounded-full text-[10px] font-bold backdrop-blur-xl flex items-center gap-2">
          <ShieldAlert className="w-3 h-3" />
          BROWSER MODE
        </div>
      )}

      {error && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-red-500/20 border border-red-500/30 text-red-400 px-4 py-2 rounded-full text-xs font-bold backdrop-blur-md">
          {error}
        </div>
      )}
    </div>
  );
}

export default App;
