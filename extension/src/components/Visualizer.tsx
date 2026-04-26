import React from 'react';
import { motion } from 'framer-motion';

interface VisualizerProps {
  isRecording: boolean;
}

const Visualizer: React.FC<VisualizerProps> = ({ isRecording }) => {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden z-0">
      <div className="relative w-full h-full">
        {isRecording ? (
          <div className="absolute inset-0 flex items-center justify-center">
             <div className="absolute w-[800px] h-[800px] bg-violet-600/5 rounded-full blur-[140px] animate-pulse" />
             <div className="absolute w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-[120px] animate-pulse delay-700" />
             
             {[...Array(4)].map((_, i) => (
               <motion.div
                 key={i}
                 initial={{ scale: 0.8, opacity: 0 }}
                 animate={{ 
                   scale: [0.8, 1.4 + i * 0.1, 1.8], 
                   opacity: [0, 0.15, 0],
                   rotate: [0, 45, 90] 
                 }}
                 transition={{ 
                   duration: 6, 
                   repeat: Infinity, 
                   delay: i * 1.5,
                   ease: "linear"
                 }}
                 className="absolute w-[400px] h-[400px] border border-violet-500/10 rounded-[40%] mix-blend-screen"
                 style={{ 
                   filter: 'blur(2px)'
                 }}
               />
             ))}
             
             <div className="flex items-end gap-1.5 h-48 mb-20 opacity-30">
               {[...Array(48)].map((_, i) => (
                 <motion.div
                   key={i}
                   animate={{ 
                     height: [10, Math.random() * 120 + 10, 10],
                     backgroundColor: [
                        'rgba(139, 92, 246, 0.1)', 
                        'rgba(34, 211, 238, 0.2)', 
                        'rgba(139, 92, 246, 0.1)'
                     ]
                   }}
                   transition={{ 
                     duration: 1.2 + Math.random(), 
                     repeat: Infinity, 
                     ease: "easeInOut"
                   }}
                   className="w-1 rounded-full"
                 />
               ))}
             </div>
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div 
              animate={{ 
                scale: [1, 1.1, 1],
                opacity: [0.03, 0.06, 0.03]
              }}
              transition={{ repeat: Infinity, duration: 10, ease: "easeInOut" }}
              className="w-[1000px] h-[1000px] bg-violet-600/10 rounded-full blur-[160px]" 
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Visualizer;
