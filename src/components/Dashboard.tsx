'use client';

import { useState } from 'react';
import Timer from './Timer';
import type { AIRecommendation } from '@/types';

interface DashboardProps {
  onRequireAuth: () => void;
}

export default function Dashboard({ onRequireAuth }: DashboardProps) {
  const [view, setView] = useState<'dashboard' | 'focus' | 'complete'>('dashboard');
  const [goal, setGoal] = useState('');
  const [duration, setDuration] = useState(25);
  const [recommendation, setRecommendation] = useState<AIRecommendation | null>(null);
  const [sessionStats, setSessionStats] = useState<{ actualDuration: number; distractionCount: number } | null>(null);
  const [todayStats, setTodayStats] = useState({ sessions: 0, totalMinutes: 0, streak: 3 });

  const quickStarts = [
    { label: '写代码', duration: 90 },
    { label: '写作', duration: 45 },
    { label: '阅读', duration: 30 },
    { label: '学习', duration: 60 },
  ];

  const handleStartFocus = () => {
    if (!goal.trim()) return;
    
    // Simulate AI recommendation
    setRecommendation({
      time_recommendation: new Date().getHours() < 12 ? '上午是你专注的黄金时段' : '下午和晚上状态最佳',
      duration_recommendation: duration,
      reasoning: '根据你的历史数据，这个时长最适合当前任务',
      tip: '保持呼吸，专注当下'
    });
    setView('focus');
  };

  const handleComplete = (stats: { actualDuration: number; distractionCount: number }) => {
    setSessionStats(stats);
    setTodayStats(prev => ({
      sessions: prev.sessions + 1,
      totalMinutes: prev.totalMinutes + Math.floor(stats.actualDuration / 60),
      streak: prev.streak
    }));
    setView('complete');
  };

  const handleExitFocus = () => {
    setView('dashboard');
  };

  const resetAndReturn = () => {
    setGoal('');
    setDuration(25);
    setRecommendation(null);
    setSessionStats(null);
    setView('dashboard');
  };

  // Focus view
  if (view === 'focus') {
    return (
      <Timer
        goal={goal}
        duration={duration}
        recommendation={recommendation}
        onComplete={handleComplete}
        onExit={handleExitFocus}
      />
    );
  }

  // Complete view
  if (view === 'complete') {
    const completionRate = sessionStats 
      ? Math.round((sessionStats.actualDuration / 60 / duration) * 100) 
      : 0;
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0f0f1a] via-[#1a1a2e] to-[#16213e] flex flex-col items-center justify-center p-8">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-6">🎉</div>
          <h1 className="text-3xl font-bold text-white mb-2">专注完成！</h1>
          <p className="text-gray-400 mb-8">你完成了一次专注训练</p>
          
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-white/5 rounded-2xl p-4">
              <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">专注时长</p>
              <p className="text-2xl font-bold text-white">{Math.floor((sessionStats?.actualDuration || 0) / 60)}分钟</p>
            </div>
            <div className="bg-white/5 rounded-2xl p-4">
              <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">完成率</p>
              <p className="text-2xl font-bold text-green-400">{completionRate}%</p>
            </div>
            <div className="bg-white/5 rounded-2xl p-4">
              <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">分心次数</p>
              <p className="text-2xl font-bold text-yellow-400">{sessionStats?.distractionCount || 0}</p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-2xl p-4 mb-8 border border-white/10">
            <p className="text-gray-400 text-sm">
              {completionRate >= 100 ? '太棒了！你完成了本次专注目标！' :
               completionRate >= 80 ? '非常好！差一点就完成了，加油！' :
               '继续努力，下次一定会更好！'}
            </p>
          </div>

          <button
            onClick={resetAndReturn}
            className="px-8 py-4 bg-gradient-to-r from-purple-500 to-blue-500 text-white font-bold rounded-full text-lg hover:opacity-90 transition"
          >
            返回主页
          </button>
        </div>
      </div>
    );
  }

  // Dashboard view
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f0f1a] via-[#1a1a2e] to-[#16213e]">
      {/* Header */}
      <header className="p-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl flex items-center justify-center">
            <span className="text-xl">⚡</span>
          </div>
          <span className="text-xl font-bold text-white">Flow AI</span>
        </div>
        <button 
          onClick={onRequireAuth}
          className="text-gray-400 hover:text-white transition"
        >
          登录
        </button>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        {/* Hero */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-white mb-4">
            你的<span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">心流</span>状态守护者
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            AI 自适应学习你的专注节奏，强制锁屏 + 分心检测，帮助你进入心流状态
          </p>
        </div>

        {/* Quick start */}
        <div className="bg-white/5 rounded-3xl p-8 mb-8 border border-white/10">
          <h2 className="text-lg font-semibold text-white mb-4">快速开始</h2>
          <div className="flex flex-wrap gap-3 mb-6">
            {quickStarts.map((qs) => (
              <button
                key={qs.label}
                onClick={() => { setGoal(qs.label); setDuration(qs.duration); }}
                className={`px-4 py-2 rounded-full text-sm transition ${
                  goal === qs.label && duration === qs.duration
                    ? 'bg-purple-500 text-white'
                    : 'bg-white/10 text-gray-300 hover:bg-white/20'
                }`}
              >
                {qs.label} · {qs.duration}分钟
              </button>
            ))}
          </div>

          <div className="flex gap-4">
            <input
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="输入你的专注目标..."
              className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition"
            />
            <select
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition"
            >
              <option value={15}>15分钟</option>
              <option value={25}>25分钟</option>
              <option value={45}>45分钟</option>
              <option value={60}>60分钟</option>
              <option value={90}>90分钟</option>
            </select>
            <button
              onClick={handleStartFocus}
              disabled={!goal.trim()}
              className="px-8 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white font-bold rounded-xl hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              开始专注
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
            <p className="text-gray-500 text-sm uppercase tracking-wider mb-1">今日专注</p>
            <p className="text-3xl font-bold text-white">{todayStats.totalMinutes}分钟</p>
          </div>
          <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
            <p className="text-gray-500 text-sm uppercase tracking-wider mb-1">专注次数</p>
            <p className="text-3xl font-bold text-white">{todayStats.sessions}次</p>
          </div>
          <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
            <p className="text-gray-500 text-sm uppercase tracking-wider mb-1">连续天数</p>
            <p className="text-3xl font-bold text-white">{todayStats.streak}天</p>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
            <div className="text-3xl mb-3">🔒</div>
            <h3 className="text-lg font-semibold text-white mb-2">强制锁屏</h3>
            <p className="text-gray-400 text-sm">Fullscreen API 锁定浏览器，无法切换应用</p>
          </div>
          <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
            <div className="text-3xl mb-3">🧠</div>
            <h3 className="text-lg font-semibold text-white mb-2">AI 自适应</h3>
            <p className="text-gray-400 text-sm">学习你的专注节奏，智能推荐时段和时长</p>
          </div>
          <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
            <div className="text-3xl mb-3">📊</div>
            <h3 className="text-lg font-semibold text-white mb-2">专注洞察</h3>
            <p className="text-gray-400 text-sm">追踪分心行为，可视化你的专注质量</p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-8 text-gray-500 text-sm">
        <p>Flow AI — 帮助你进入心流状态 ⚡</p>
      </footer>
    </div>
  );
}
