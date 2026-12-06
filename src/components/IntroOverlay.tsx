import React, { useEffect, useRef } from 'react';
import { scrollState } from '../state/scrollStore';
import { introDragState } from '../scenes/IntroScene';

interface IntroOverlayProps {
  onPullDown: () => void;
}

/**
 * Minimal, airy 100dvh Intro / Loader overlay.
 * Supports scrolling or holding & pulling the tag down (25% viewport threshold).
 */
export const IntroOverlay: React.FC<IntroOverlayProps> = ({ onPullDown }) => {
  const leftCurtainRef = useRef<HTMLDivElement>(null);
  const rightCurtainRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragStartY = useRef<number | null>(null);

  useEffect(() => {
    let rafId = 0;

    const sync = () => {
      const tear = Math.max(scrollState.introTear, introDragState.pull);
      if (containerRef.current) {
        containerRef.current.style.display = scrollState.introTear >= 0.99 ? 'none' : 'block';
      }

      const eased =
        tear < 0.5
          ? 4 * tear * tear * tear
          : 1 - Math.pow(-2 * tear + 2, 3) / 2;

      if (leftCurtainRef.current && rightCurtainRef.current) {
        const shift = eased * 105;
        leftCurtainRef.current.style.transform = `translate3d(-${shift}%, 0, 0) rotate(${-eased * 3.5}deg)`;
        rightCurtainRef.current.style.transform = `translate3d(${shift}%, 0, 0) rotate(${eased * 3.5}deg)`;
      }

      if (captionRef.current) {
        captionRef.current.style.opacity = String(Math.max(0, 1 - tear * 2.5));
      }

      rafId = requestAnimationFrame(sync);
    };

    rafId = requestAnimationFrame(sync);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    dragStartY.current = e.clientY;
    introDragState.isDragging = true;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!introDragState.isDragging || dragStartY.current === null) return;
    const dy = Math.max(0, e.clientY - dragStartY.current);
    const threshold = window.innerHeight * 0.25;
    introDragState.pull = Math.min(dy / threshold, 1);

    if (introDragState.pull >= 1 && !introDragState.snapped) {
      introDragState.snapped = true;
      introDragState.isDragging = false;
      onPullDown();
    }
  };

  const handlePointerUp = () => {
    if (!introDragState.isDragging) return;
    introDragState.isDragging = false;
    if (introDragState.pull >= 0.55) {
      introDragState.snapped = true;
      onPullDown();
    } else {
      introDragState.pull = 0;
    }
    dragStartY.current = null;
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 h-[100dvh] w-full z-30 pointer-events-none overflow-hidden"
    >
      {/* Left torn paper half */}
      <div
        ref={leftCurtainRef}
        className="absolute inset-y-0 left-0 w-[52%] bg-[#F4F2EE] origin-top-left will-change-transform"
        style={{
          clipPath: 'polygon(0 0, 100% 0, 96% 24%, 100% 52%, 95% 78%, 100% 100%, 0 100%)',
        }}
      />

      {/* Right torn paper half */}
      <div
        ref={rightCurtainRef}
        className="absolute inset-y-0 right-0 w-[52%] bg-[#F4F2EE] origin-top-right will-change-transform"
        style={{
          clipPath: 'polygon(4% 0, 100% 0, 100% 100%, 4% 100%, 0 78%, 5% 52%, 0 24%)',
        }}
      />

      {/* Hold & pull hit zone centered on the hanging tag (38% from top) */}
      <div
        role="button"
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onClick={() => {
          if (introDragState.pull < 0.08) onPullDown();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onPullDown();
        }}
        data-cursor="hover"
        data-cursor-label="pull"
        aria-label="Hold and pull the tag down to enter"
        className="pointer-events-auto absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2 w-36 h-48 cursor-grab active:cursor-grabbing bg-transparent focus:outline-none"
      />

      {/* Large top-middle welcome */}
      <div className="absolute top-14 sm:top-16 left-0 right-0 flex justify-center px-6 text-center text-[#3B2418]">
        <p className="font-display font-extrabold text-2xl sm:text-4xl md:text-5xl tracking-[-0.04em] leading-none">
          welcome to JJ cosmetics
        </p>
      </div>

      {/* "scroll me" button near bottom */}
      <div
        ref={captionRef}
        className="absolute bottom-[7%] left-0 right-0 flex flex-col items-center gap-2.5 px-6 text-center text-[#3B2418]"
      >
        <button
          type="button"
          onClick={onPullDown}
          data-cursor="hover"
          data-cursor-label="scroll"
          className="pointer-events-auto px-8 py-3 rounded-full bg-[#3B2418] text-[#F4F2EE] shadow-[0_10px_28px_-6px_rgba(59,36,24,0.45)] ring-1 ring-[#3B2418]/20 hover:bg-[#2A170E] hover:scale-105 font-mono-label text-xs sm:text-sm tracking-[0.22em] uppercase transition-all focus:outline-none"
        >
          scroll me
        </button>

        <span className="font-mono-label text-[9px] tracking-[0.2em] uppercase text-[#3B2418]/55">
          HOLD &amp; PULL THE TAG DOWN
        </span>
      </div>
    </div>
  );
};
