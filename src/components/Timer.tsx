'use client';

import { useState, useCallback } from 'react';
import { useTimer } from '@/hooks/useTimer';
import { useLockscreen } from '@/hooks/useLockscreen';
import { useDistraction } from '@/hooks/useDistraction';
import type { AIRecommendation } from '@/types';

interface TimerProps {
  goal: string;
  duration: number;
  recommendation: AIRecommendation | null;
  onComplete: (stats: { actualDuration: number; distractionCount: number }) => void;
  onExit: () => void;
}

export default function Timer({ goal, duration, recommendation, onComplete, onExit }: TimerProps) {
  const { isLocked, lock, unlock } = useLockscreen();
  const [distractionCount, setDistractionCount] = useState(0);
  const [showWarning, setShowWarning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  
  const { distractionCount: count, isDistracted, reset: resetDistraction } = useDistraction({
    enabled: true,
    onDistraction: (cnt, isHeavy) => {
      setDistractionCount(cnt);
      if (isHeavy) setShowWarning(true);
    }
  });

  const handleComplete = useCallback(() => {
    unlock();
    onComplete({ actualDuration: elapsed, distractionCount: count });
  }, [unlock, onComplete, elapsed, count]);

  const { formattedTime, isRunning, start, reset } = useTimer({
    initialTime: duration,
    onComplete: handleComplete
  });

  const handleStart = async () => {
    await lock();
    start();
  };

  const handleExit = () => {
    unlock();
    reset();
    resetDistraction();
    onExit();
  };

  const progress = ((duration * 60 - parseInt(formattedTime.split(':')[0]) * 60 - parseInt(formattedTime.split(':')[1])) / (duration * 60)) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f0f1a] via-[#1a1a2e] to-[#16213e] flex flex-col items-center justify-center p-8 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
      </div>

      {/* Warning flash */}
      {showWarning && (
        <div className="absolute inset-0 bg-red-500/20 animate-pulse z-50 flex items-center justify-center">
          <div className="bg-red-500/90 text-white px-8 py-4 rounded-2xl font-bold text-xl">
            检测到分心行为！请回到专注状态
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center">
        {/* Goal display */}
        <div className="mb-8 text-center">
          <p className="text-gray-400 text-sm uppercase tracking-widest mb-2">专注目标</p>
          <h1 className="text-3xl font-bold text-white">{goal}</h1>
        </div>

        {/* Timer circle */}
        <div className="relative w-80 h-80 mb-8">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="160"
              cy="160"
              r="150"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="8"
              fill="none"
            />
            <circle
              cx="160"
              cy="160"
              r="150"
              stroke="url(#gradient)"
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 150}
              strokeDashoffset={2 * Math.PI * 150 * (1 - progress / 100)}
              className="transition-all duration-1000"
            />
            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#3b82f6" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-6xl font-bold text-white font-mono">
              {formattedTime}
            </span>
            <span className="text-gray-400 mt-2">
              {isRunning ? '专注中...' : '准备开始'}
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-8 mb-8">
          <div className="text-center">
            <p className="text-gray-500 text-xs uppercase tracking-wider">分心次数</p>
            <p className="text-2xl font-bold text-red-400">{count}</p>
          </div>
          <div className="text-center">
            <p className="text-gray-500 text-xs uppercase tracking-wider">推荐时长</p>
            <p className="text-2xl font-bold text-blue-400">{duration}分钟</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex gap-4">
          {!isRunning ? (
            <button
              onClick={handleStart}
              className="px-8 py-4 bg-gradient-to-r from-purple-500 to-blue-500 text-white font-bold rounded-full text-lg hover:opacity-90 transition"
            >
              开始专注
            </button>
          ) : (
            <button
              onClick={handleExit}
              className="px-8 py-4 bg-red-500/20 text-red-400 font-bold rounded-full text-lg hover:bg-red-500/30 transition border border-red-500/30"
            >
              紧急退出 (长按5秒)
            </button>
          )}
        </div>

        {/* AI Tip */}
        {recommendation && (
          <div className="mt-8 max-w-md text-center">
            <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">AI 助手提示</p>
            <p className="text-gray-300 text-sm">{recommendation.tip}</p>
          </div>
        )}
      </div>

      {/* Lock status indicator */}
      {isLocked && (
        <div className="absolute top-4 right-4 flex items-center gap-2 text-green-400">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          <span className="text-sm">屏幕已锁定</span>
        </div>
      )}
    </div>
  );
}
