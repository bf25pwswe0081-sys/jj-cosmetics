import React, { useEffect, useRef, useState } from 'react';

export const CustomCursor: React.FC = () => {
  const dotRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [cursorText, setCursorText] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (isTouch) return;

    document.body.classList.add('custom-cursor-active');

    let mouseX = -100;
    let mouseY = -100;
    let curX = -100;
    let curY = -100;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) setVisible(true);

      const target = e.target as HTMLElement | null;
      const interactive = target?.closest('a, button, [data-cursor="hover"], input');
      setHovered(Boolean(interactive));
      const label = interactive?.getAttribute('data-cursor-label') ?? null;
      setCursorText(label);
    };

    const onLeave = () => setVisible(false);

    const tick = () => {
      curX += (mouseX - curX) * 0.22;
      curY += (mouseY - curY) * 0.22;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      document.body.classList.remove('custom-cursor-active');
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(rafId);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className="fixed top-0 left-0 z-[9999] pointer-events-none hidden md:flex items-center justify-center rounded-full transition-[width,height,background-color,border-color] duration-300 ease-out mix-blend-difference"
      style={{
        width: hovered ? (cursorText ? 68 : 36) : 10,
        height: hovered ? (cursorText ? 68 : 36) : 10,
        backgroundColor: hovered ? 'rgba(244, 242, 238, 0.18)' : '#F4F2EE',
        border: hovered ? '1px solid rgba(244, 242, 238, 0.85)' : 'none',
        backdropFilter: hovered ? 'blur(2px)' : 'none',
      }}
    >
      {cursorText && (
        <span className="font-mono-label text-[9px] text-[#F4F2EE] tracking-widest">
          {cursorText}
        </span>
      )}
    </div>
  );
};
