'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

interface UseDistractionProps {
  threshold?: number;
  onDistraction?: (count: number, isHeavy: boolean) => void;
  enabled?: boolean;
}

export function useDistraction({
  threshold = 10,
  onDistraction,
  enabled = true
}: UseDistractionProps = {}) {
  const [distractionCount, setDistractionCount] = useState(0);
  const [isDistracted, setIsDistracted] = useState(false);
  const lastPosRef = useRef({ x: 0, y: 0 });
  const lastTimeRef = useRef(Date.now());
  const countRef = useRef(0);
  const minuteStartRef = useRef(Date.now());

  const reset = useCallback(() => {
    setDistractionCount(0);
    setIsDistracted(false);
    countRef.current = 0;
    minuteStartRef.current = Date.now();
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now();
      const dx = e.clientX - lastPosRef.current.x;
      const dy = e.clientY - lastPosRef.current.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const timeDiff = now - lastTimeRef.current;

      lastPosRef.current = { x: e.clientX, y: e.clientY };
      lastTimeRef.current = now;

      if (distance > threshold && timeDiff > 100) {
        countRef.current += 1;
        setDistractionCount(countRef.current);

        const minuteElapsed = (now - minuteStartRef.current) / 60000;
        const ratePerMinute = minuteElapsed > 0 ? countRef.current / minuteElapsed : 0;

        if (ratePerMinute > 3) {
          setIsDistracted(true);
          onDistraction?.(countRef.current, true);
        } else if (ratePerMinute > 0) {
          onDistraction?.(countRef.current, false);
        }

        if (minuteElapsed >= 1) {
          minuteStartRef.current = now;
          countRef.current = 0;
        }
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    return () => document.removeEventListener('mousemove', handleMouseMove);
  }, [enabled, threshold, onDistraction]);

  return { distractionCount, isDistracted, reset };
}
