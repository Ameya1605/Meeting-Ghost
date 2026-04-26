import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Copy, Check, FileText } from 'lucide-react';

interface RecapModalProps {
  isOpen: boolean;
  onClose: () => void;
  recap: string | null;
}

const RecapModal: React.FC<RecapModalProps> = ({ isOpen, onClose, recap }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    if (recap) {
      navigator.clipboard.writeText(recap);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-8">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-2xl bg-zinc-900/90 border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
          >
            <header className="p-6 border-b border-white/5 flex items-center justify-between bg-white/5">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-violet-500/20 rounded-lg">
                  <FileText className="w-5 h-5 text-violet-400" />
                </div>
                <h3 className="font-bold text-lg text-white">Neural Meeting Recap</h3>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-white/5 rounded-full transition-colors text-zinc-500 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-8 prose prose-invert max-w-none">
              {recap ? (
                <div className="space-y-4">
                   {recap.split('\n').map((line, i) => (
                     <p key={i} className="text-zinc-300 leading-relaxed">{line}</p>
                   ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-zinc-500">
                  <p>No recap available yet.</p>
                </div>
              )}
            </div>

            <footer className="p-6 border-t border-white/5 bg-white/5 flex justify-end">
              <button
                onClick={handleCopy}
                className="flex items-center gap-2 px-6 py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-xl font-bold transition-all"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied!' : 'Copy to Clipboard'}</span>
              </button>
            </footer>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default RecapModal;
