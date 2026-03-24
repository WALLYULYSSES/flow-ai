'use client';

import { useCallback, useEffect, useState } from 'react';

export function useLockscreen() {
  const [isLocked, setIsLocked] = useState(false);
  const [isSupported, setIsSupported] = useState(true);

  useEffect(() => {
    setIsSupported(
      document.fullscreenEnabled && 'pointerLockElement' in document
    );

    const handleLockChange = () => {
      setIsLocked(document.fullscreenElement !== null);
    };

    document.addEventListener('fullscreenchange', handleLockChange);
    return () => document.removeEventListener('fullscreenchange', handleLockChange);
  }, []);

  const lock = useCallback(async () => {
    if (!isSupported) return false;
    
    try {
      const elem = document.documentElement;
      if (elem.requestFullscreen) {
        await elem.requestFullscreen();
      }
      if (document.body.requestPointerLock) {
        document.body.requestPointerLock();
      }
      setIsLocked(true);
      return true;
    } catch (err) {
      console.error('Lock error:', err);
      return false;
    }
  }, [isSupported]);

  const unlock = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    }
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    setIsLocked(false);
  }, []);

  return { isLocked, isSupported, lock, unlock };
}
