import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, Sparkles } from 'lucide-react';
import { Theme, UserProgress, CardStatus } from '../types';
import { getThemes, getUserProgress } from '../services/storageService';
import { getCoachReaction, CoachReaction } from '../services/coachService';
import { playFeedbackSound } from '../services/audioService';

// Hook for counting up numbers
const useCountUp = (end: number, duration: number = 1000) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime: number | null = null;
    let animationFrame: number;

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      
      // Ease out cubic
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      
      setCount(Math.floor(easeProgress * end));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(step);
      }
    };

    animationFrame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrame);
  }, [end, duration]);

  return count;
};

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [themes, setThemes] = useState<Theme[]>([]);
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [coach, setCoach] = useState<CoachReaction | null>(null);
  
  // Animations
  const [isPoked, setIsPoked] = useState(false);
  const [barWidth, setBarWidth] = useState(0); // Controls the visual width of the bar

  // Load Data
  useEffect(() => {
    setThemes(getThemes());
    const userP = getUserProgress();
    setProgress(userP);
    setCoach(getCoachReaction(userP));
    
    // Trigger Entrance Animations
    setTimeout(() => {
      // 1. Animate Bar filling up
      const targetPercent = Math.min(100, (userP.dailyMinutes / 30) * 100);
      setBarWidth(targetPercent);
      
      // 2. Trigger Coach "Happy" bounce if there is progress
      if (userP.dailyMinutes > 0) {
         setIsPoked(true);
         setTimeout(() => setIsPoked(false), 600);
         playFeedbackSound('ui_expand');
      }
    }, 100);
  }, []);

  const handlePokeCoach = () => {
    setIsPoked(true);
    playFeedbackSound('score_small');
    setTimeout(() => setIsPoked(false), 300);
  };

  // Progress Bar Calculations
  const MAX_MINUTES = 30;
  const currentMinutes = progress?.dailyMinutes || 0;
  
  // Use count up hook for displayed numbers
  const displayMinutes = useCountUp(currentMinutes, 1200);
  const displayCards = useCountUp(progress?.dailyProgress || 0, 1200);

  return (
    <div className="space-y-8 pb-12">
      
      {/* COMPACT DASHBOARD (Coach + Stats Merged) */}
      {coach && progress && (
        <div className="bg-white/80 backdrop-blur-sm rounded-[2rem] p-6 shadow-lg shadow-slate-200/40 border border-white transition-all duration-500 animate-fade-in-up">
          
          {/* Top Row: Coach Interaction */}
          <div className="flex items-center gap-5 mb-6">
             <div 
               onClick={handlePokeCoach}
               className={`relative flex-shrink-0 cursor-pointer transition-transform duration-300 select-none group ${isPoked ? 'scale-110 -rotate-6' : 'hover:scale-105'}`}
             >
                {/* Coach Avatar - No Background */}
                <div className="w-20 h-20 flex items-center justify-center">
                    <div className="text-7xl filter drop-shadow-sm grayscale-[0.05]">
                       {coach.base}
                    </div>
                </div>

                {/* Expression Badge */}
                <div className={`absolute bottom-0 right-0 w-8 h-8 bg-white rounded-full shadow-md flex items-center justify-center border border-slate-100 text-xl transition-all duration-300 ${isPoked ? '-translate-y-2 scale-125' : ''}`}>
                   {coach.expression}
                </div>
             </div>

             <div className="flex-1 min-w-0">
                 <div className="flex items-center gap-2 mb-1">
                    <h4 className={`font-black text-[10px] uppercase tracking-wider ${coach.mood === 'angry' ? 'text-rose-500' : 'text-indigo-500'}`}>
                        {coach.title}
                    </h4>
                    {currentMinutes >= MAX_MINUTES && (
                        <span className="bg-amber-100 text-amber-600 text-[10px] font-bold px-1.5 rounded-sm animate-pulse">MAX</span>
                    )}
                 </div>
                 <p className="text-slate-700 font-bold text-sm leading-tight pr-2 transition-all duration-300">
                    "{coach.message}"
                 </p>
             </div>
          </div>

          {/* Middle Row: Stats Overview */}
          <div className="flex items-end justify-between mb-4 px-2">
              <div className="flex flex-col">
                   <span className="text-xs font-bold text-slate-400 mb-1.5">专注时长</span>
                   <div className="flex items-baseline gap-1">
                       <span className="text-4xl font-black text-slate-800 leading-none tabular-nums">{displayMinutes}</span>
                       <span className="text-sm font-bold text-slate-400">/ {MAX_MINUTES}分</span>
                   </div>
              </div>

              <div className="flex gap-6 text-right pb-1">
                  <div className="flex flex-col items-end justify-end h-full">
                     <span className="text-xs font-bold text-slate-400 mb-1.5">今日词数</span>
                     <span className="text-lg font-black text-slate-700 leading-none tabular-nums">{displayCards}</span>
                  </div>
                  <div className="flex flex-col items-end justify-end h-full">
                     <span className="text-xs font-bold text-slate-400 mb-1.5">连续学习</span>
                     <div className="flex items-center gap-1">
                        <span className="text-lg font-black text-slate-700 leading-none">{progress.streakDays}<span className="text-xs ml-0.5">天</span></span>
                        <Flame size={16} className={`${progress.streakDays > 0 ? 'text-amber-500 fill-amber-500' : 'text-slate-300'} transition-colors duration-500`} />
                     </div>
                  </div>
              </div>
          </div>

          {/* Bottom: Simple Progress Bar */}
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden w-full relative">
              {/* Shimmer Effect for active bar */}
              {barWidth > 0 && barWidth < 100 && (
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent w-full animate-[shimmer_2s_infinite] z-10" style={{ left: '-100%' }}></div>
              )}
              <div 
                  className={`h-full rounded-full transition-all duration-[1500ms] cubic-bezier(0.34, 1.56, 0.64, 1) ${barWidth >= 100 ? 'bg-gradient-to-r from-indigo-500 to-purple-500' : 'bg-indigo-500'}`}
                  style={{ width: `${barWidth}%` }}
              ></div>
          </div>
        </div>
      )}

      {/* Decks Section */}
      <div>
        <div className="flex items-center justify-between px-2 mb-4">
             <h3 className="text-xl font-black text-slate-800">我的卡包</h3>
        </div>
        
        <div className="grid gap-3">
          {themes.map((theme) => {
            const masterCount = theme.cards.filter(c => c.status === CardStatus.Mastered).length;
            const totalCount = theme.cards.length;
            const percent = totalCount > 0 ? Math.round((masterCount / totalCount) * 100) : 0;
            const badgeBg = `bg-${theme.color}-50 text-${theme.color}-600`;

            return (
              <div 
                key={theme.id}
                onClick={() => navigate(`/theme/${theme.id}`)}
                className="group bg-white p-4 rounded-[1.2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer flex items-center gap-4"
              >
                <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-2xl border border-slate-100 group-hover:scale-110 transition-transform duration-300 flex-shrink-0">
                   {theme.icon}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-1">
                      <h4 className="font-bold text-base text-slate-800 truncate">
                        {theme.title}
                      </h4>
                      {masterCount > 0 && (
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${badgeBg}`}>
                            <Sparkles size={8} fill="currentColor"/> {percent}%
                          </span>
                      )}
                  </div>

                  {/* Theme Description - Truncated */}
                  <p className="text-xs text-slate-400 font-bold truncate mb-2 pr-2">
                    {theme.description || "暂无描述"}
                  </p>
                  
                  {/* Progress Stats & Bar */}
                  <div className="space-y-1.5">
                     <div className="flex justify-between items-end">
                         <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">进度</span>
                         <span className="text-[10px] font-bold text-slate-400">{masterCount} / {totalCount} 词</span>
                     </div>
                     <div className="h-1.5 bg-slate-50 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full bg-${theme.color}-500 transition-all duration-1000`} 
                            style={{ width: `${percent}%` }}
                          ></div>
                     </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Home;