import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface PreloaderProps {
  onReady?: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ onReady }) => {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let current = 0;
    const timer = setInterval(() => {
      current += Math.random() * 24 + 12;
      if (current >= 100) {
        current = 100;
        setProgress(100);
        clearInterval(timer);
        setTimeout(() => {
          setDone(true);
          onReady?.();
        }, 280);
      } else {
        setProgress(Math.floor(current));
      }
    }, 80);

    return () => clearInterval(timer);
  }, [onReady]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[100] bg-[#F4F2EE] text-[#3B2418] flex flex-col items-center justify-between p-8"
        >
          <div className="w-full flex justify-between items-center">
            <span className="font-mono-label text-[10px] opacity-60">JJ COSMETICS — PARIS / SEOUL</span>
            <span className="font-mono-label text-[10px] opacity-60">EDITION 01</span>
          </div>

          <div className="flex flex-col items-center gap-3">
            <span className="font-display font-black text-4xl sm:text-5xl tracking-[-0.06em] leading-none">
              JJ
            </span>
            <div className="w-36 h-[1px] bg-[#3B2418]/15 overflow-hidden">
              <div
                className="h-full bg-[#3B2418] transition-all duration-150 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="w-full flex justify-between items-center">
            <span className="font-mono-label text-[10px] opacity-50">LOADING EXPERIENCE</span>
            <span className="font-mono-label text-[10px] tabular-nums">{progress}%</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
