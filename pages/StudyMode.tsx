import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { X, Volume2, VolumeX, RotateCcw, Check, BookOpen, ArrowRight, Clock, Flame, Trophy, Smile, Frown, Zap, Target, Hourglass, Play, Sparkles, Pause } from 'lucide-react';
import { Theme, CardStatus, Flashcard } from '../types';
import { getThemes, saveThemes, addMinutes, incrementLearnedCount } from '../services/storageService';
import { speakText, playFeedbackSound } from '../services/audioService';

// --- Types for Session State ---
type ViewState = 'STUDY' | 'ROUND_SUMMARY' | 'DECK_SUMMARY';

const ROUND_SIZE = 10;
const COUNTDOWN_SECONDS = 5;

const StudyMode: React.FC = () => {
  const { themeId } = useParams<{ themeId: string }>();
  const navigate = useNavigate();

  // --- Global / Persistent Data ---
  const [theme, setTheme] = useState<Theme | null>(null);
  
  // --- Session State ---
  const [viewState, setViewState] = useState<ViewState>('STUDY');
  const [roundCount, setRoundCount] = useState(1); // Current round number
  const [startTime, setStartTime] = useState(Date.now()); // Track time for current round
  
  // Queues
  const [upcomingQueue, setUpcomingQueue] = useState<Flashcard[]>([]); // Cards waiting for future rounds
  const [currentBatch, setCurrentBatch] = useState<Flashcard[]>([]);   // Cards in current round (max 10)
  const [nextRoundPending, setNextRoundPending] = useState<Flashcard[]>([]); // Cards failed in this round, to be added to next
  
  // Current Card Index within the Batch
  const [batchIndex, setBatchIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [autoPlay, setAutoPlay] = useState(true);

  // Countdown State for Summary
  const [autoContinueTimer, setAutoContinueTimer] = useState(COUNTDOWN_SECONDS);
  const [isTimerPaused, setIsTimerPaused] = useState(false);

  // Session Accumulators (For Final Summary)
  const [sessionStats, setSessionStats] = useState({
    totalCardsReview: 0,
    masteredCount: 0,
    totalTimeSecs: 0,
  });

  // Round Specific Stats (For Round Summary)
  const [roundStats, setRoundStats] = useState({
    correct: 0,
    wrong: 0,
    timeSecs: 0
  });

  // --- Initialization ---
  useEffect(() => {
    const allThemes = getThemes();
    const found = allThemes.find(t => t.id === themeId);
    if (found) {
      setTheme(found);
      
      // 1. Filter valid cards (Not Mastered, or optionally review mastered)
      let rawCards = [...found.cards].filter(c => c.status !== CardStatus.Mastered);
      
      if (rawCards.length === 0) {
         rawCards = [...found.cards]; 
         rawCards.sort(() => Math.random() - 0.5);
      } else {
         // 2. Sort priority: Learning > New
         rawCards.sort((a, b) => {
           if (a.status === CardStatus.Learning && b.status === CardStatus.New) return -1;
           if (a.status === CardStatus.New && b.status === CardStatus.Learning) return 1;
           return 0; 
         });
      }

      // 3. Split into Batch 1 and Upcoming
      const batch = rawCards.slice(0, ROUND_SIZE);
      const upcoming = rawCards.slice(ROUND_SIZE);

      setCurrentBatch(batch);
      setUpcomingQueue(upcoming);
      setStartTime(Date.now());
    }
  }, [themeId]);

  // --- Auto Play Audio ---
  useEffect(() => {
    if (viewState === 'STUDY' && autoPlay && currentBatch.length > 0 && !isFlipped) {
      const timer = setTimeout(() => {
        if (currentBatch[batchIndex]) {
          speakText(currentBatch[batchIndex].front);
        }
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [batchIndex, autoPlay, currentBatch, isFlipped, viewState]);

  // --- Auto Continue Timer Logic ---
  useEffect(() => {
    let interval: any;
    if (viewState === 'ROUND_SUMMARY' && !isTimerPaused && autoContinueTimer > 0) {
      interval = setInterval(() => {
        setAutoContinueTimer((prev) => {
          if (prev <= 1) {
            // Timer hit 0, triggering next round
            clearInterval(interval);
            // Need to execute this in next tick to avoid state update clashes
            setTimeout(() => startNextRound(), 0);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [viewState, isTimerPaused, autoContinueTimer]);

  // --- Logic: Handle Card Result ---
  const handleCardResult = (result: 'FORGOT' | 'REMEMBER' | 'MASTER') => {
    if (!theme || currentBatch.length === 0) return;

    const card = currentBatch[batchIndex];
    let newStatus = card.status;

    // 1. Update Logic & Sound
    if (result === 'FORGOT') {
      playFeedbackSound('error');
      newStatus = CardStatus.Learning;
      setNextRoundPending(prev => {
        if (prev.some(c => c.id === card.id)) return prev;
        return [...prev, { ...card, status: newStatus }];
      });
      setRoundStats(prev => ({ ...prev, wrong: prev.wrong + 1 }));
    } else {
      // Success case
      if (result === 'REMEMBER') {
        playFeedbackSound('score_small');
        newStatus = CardStatus.Learning;
      }
      if (result === 'MASTER') {
        playFeedbackSound('score_big');
        newStatus = CardStatus.Mastered;
      }

      setRoundStats(prev => ({ ...prev, correct: prev.correct + 1 }));
      setSessionStats(prev => ({ 
        ...prev, 
        masteredCount: prev.masteredCount + 1, 
        totalCardsReview: prev.totalCardsReview + 1
      }));
      
      incrementLearnedCount();
    }

    // 2. Persist Card Update
    const updatedAllCards = theme.cards.map(c => c.id === card.id ? { ...c, status: newStatus } : c);
    const updatedTheme = { ...theme, cards: updatedAllCards };
    setTheme(updatedTheme);
    saveThemes(getThemes().map(t => t.id === theme.id ? updatedTheme : t));

    // 3. Move Next
    if (batchIndex < currentBatch.length - 1) {
      setIsFlipped(false);
      setTimeout(() => setBatchIndex(prev => prev + 1), 150);
    } else {
      finishRound();
    }
  };

  // --- Logic: Finish Round ---
  const finishRound = () => {
    playFeedbackSound('complete');
    const now = Date.now();
    const timeSpent = Math.round((now - startTime) / 1000);
    
    addMinutes(Math.ceil(timeSpent / 60));
    setRoundStats(prev => ({ ...prev, timeSecs: timeSpent }));
    setSessionStats(prev => ({ ...prev, totalTimeSecs: prev.totalTimeSecs + timeSpent }));
    
    // Reset Timer for Summary View
    setAutoContinueTimer(COUNTDOWN_SECONDS);
    setIsTimerPaused(false);
    
    setViewState('ROUND_SUMMARY');
  };

  // --- Logic: Start Next Round ---
  const startNextRound = () => {
    // 1. Construct new queue
    const retries = [...nextRoundPending];
    const slotsAvailable = Math.max(0, ROUND_SIZE - retries.length);
    const fresh = upcomingQueue.slice(0, slotsAvailable);
    const remainingUpcoming = upcomingQueue.slice(slotsAvailable);

    const newBatchCandidates = [...retries, ...fresh];
    
    if (newBatchCandidates.length === 0) {
        setViewState('DECK_SUMMARY');
        return;
    }
    
    // Update State
    setCurrentBatch(newBatchCandidates);
    setUpcomingQueue(remainingUpcoming);
    setNextRoundPending([]); 
    
    setBatchIndex(0);
    setIsFlipped(false);
    setRoundCount(prev => prev + 1);
    setStartTime(Date.now());
    setRoundStats({ correct: 0, wrong: 0, timeSecs: 0 });
    setViewState('STUDY');
  };

  const handleQuit = () => {
    playFeedbackSound('click');
    const now = Date.now();
    const partialTime = Math.round((now - startTime) / 1000);
    if (partialTime > 5) { 
        setSessionStats(prev => ({ ...prev, totalTimeSecs: prev.totalTimeSecs + partialTime }));
        addMinutes(Math.ceil(partialTime / 60));
    }
    setViewState('DECK_SUMMARY');
  };

  // --- Typography Helper: Adaptive Font Sizing ---
  // Calculates optimal font size based on character length to fill space without wrapping when possible
  const getDynamicFontSize = (text: string) => {
    const len = text.length;
    if (len <= 8) return 'text-5xl sm:text-6xl leading-tight'; // Very Short
    if (len <= 12) return 'text-4xl sm:text-5xl leading-tight'; // Short
    if (len <= 20) return 'text-3xl sm:text-4xl leading-snug';  // Medium
    if (len <= 30) return 'text-2xl sm:text-3xl leading-snug';  // Long
    return 'text-xl sm:text-2xl leading-snug';                  // Very Long (Compound words)
  };

  // --- VIEW: ROUND SUMMARY ---
  if (viewState === 'ROUND_SUMMARY') {
    const mood = getRoundMood();
    const retries = nextRoundPending.length;
    const fresh = Math.max(0, ROUND_SIZE - retries);
    const upcomingCount = Math.min(fresh, upcomingQueue.length);
    const hasMoreCards = retries > 0 || upcomingQueue.length > 0;
    
    if (!hasMoreCards) {
        setTimeout(() => setViewState('DECK_SUMMARY'), 100);
        return null;
    }

    return (
      <div className="h-screen flex flex-col relative overflow-hidden bg-slate-50">
         <div className={`absolute inset-0 bg-gradient-to-br ${mood.bgGradient} opacity-[0.08] pointer-events-none`}></div>
         
         <div className="flex-1 flex flex-col items-center justify-center p-6 z-10">
             
             {/* Avatar */}
             <div className="relative mb-8 animate-bounce-slow group cursor-pointer" onClick={() => playFeedbackSound('success')}>
                 <div className="text-[8rem] filter drop-shadow-2xl transition-transform group-hover:scale-110 duration-300 select-none">
                    {mood.base}
                 </div>
                 <div className="absolute -bottom-2 -right-2 w-16 h-16 bg-white rounded-full shadow-lg flex items-center justify-center text-4xl border-4 border-slate-50 animate-pulse">
                    {mood.expression}
                 </div>
             </div>

             {/* Feedback Bubble */}
             <div className="relative bg-white px-6 py-5 rounded-3xl shadow-xl shadow-slate-200/60 max-w-[85%] mb-10 animate-fade-in-up">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 bg-white rotate-45"></div>
                <h3 className={`font-black text-xl mb-2 text-center ${mood.textColor}`}>{mood.title}</h3>
                <p className="text-slate-600 font-bold text-sm leading-relaxed text-center">“{mood.msg}”</p>
             </div>

             {/* Stats */}
             <div className="flex items-center justify-center gap-12 w-full mb-12 animate-fade-in-up delay-100">
                 <div className="flex flex-col items-center group">
                     <div className="flex items-end gap-1 mb-1">
                        <span className="text-5xl font-black text-slate-800 leading-none">{roundStats.correct}</span>
                        <span className="text-lg font-bold text-slate-300 mb-1">/{currentBatch.length}</span>
                     </div>
                     <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-full uppercase tracking-wider">掌握</span>
                 </div>
                 <div className="flex flex-col items-center group">
                     <div className="flex items-end gap-1 mb-1">
                        <span className="text-5xl font-black text-slate-800 leading-none">{roundStats.timeSecs}</span>
                        <span className="text-lg font-bold text-slate-300 mb-1">s</span>
                     </div>
                     <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-full uppercase tracking-wider">耗时</span>
                 </div>
             </div>

             {/* Auto-Next Button with Countdown */}
             <div className="w-full max-w-xs space-y-3 animate-fade-in-up delay-300">
                 <button 
                    onClick={() => { playFeedbackSound('click'); startNextRound(); }}
                    onMouseEnter={() => setIsTimerPaused(true)}
                    onMouseLeave={() => setIsTimerPaused(false)}
                    className="w-full relative overflow-hidden bg-slate-900 text-white h-16 rounded-2xl font-black text-lg shadow-xl shadow-slate-900/20 active:scale-95 transition-all flex items-center justify-center gap-2 group"
                 >
                    {/* Progress Bar Background */}
                    {!isTimerPaused && (
                       <div 
                         className="absolute left-0 top-0 bottom-0 bg-white/20 transition-all duration-1000 ease-linear"
                         style={{ width: `${(autoContinueTimer / COUNTDOWN_SECONDS) * 100}%` }}
                       ></div>
                    )}

                    <div className="relative z-10 flex items-center gap-2">
                        {isTimerPaused ? <Play size={20} fill="currentColor"/> : <Hourglass size={20} className="animate-pulse"/>}
                        <span>
                           {isTimerPaused ? '继续挑战' : `下一轮 (${autoContinueTimer}s)`}
                        </span>
                    </div>
                 </button>

                 <button 
                    onClick={() => { playFeedbackSound('click'); setViewState('DECK_SUMMARY'); }}
                    className="w-full py-3 text-slate-400 font-bold text-sm hover:text-slate-600 transition-colors"
                 >
                    先休息一下
                 </button>
             </div>
         </div>
      </div>
    );
  }

  // --- VIEW: DECK SUMMARY (No changes in logic, just render) ---
  if (viewState === 'DECK_SUMMARY') {
    const feedback = getFinalFeedback();
    return (
      <div className={`h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden ${feedback.bg}`}>
        <div className="text-8xl mb-8 filter drop-shadow-lg animate-bounce-slow select-none">{feedback.emoji}</div>
        <h2 className="text-3xl font-black text-slate-800 mb-4 tracking-tight">{feedback.title}</h2>
        <div className="relative bg-white p-6 rounded-[2rem] shadow-xl shadow-slate-200/50 max-w-xs mb-10 border border-white">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 bg-white rotate-45"></div>
            <p className="text-slate-600 font-bold text-sm leading-loose text-center">{feedback.msg}</p>
        </div>
        <div className="flex items-center justify-center gap-8 w-full max-w-xs mb-12">
            <div className="flex flex-col items-center">
                <span className="text-4xl font-black text-indigo-600 mb-1">{sessionStats.masteredCount}</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">本次学习</span>
            </div>
            <div className="w-px h-12 bg-slate-200"></div>
            <div className="flex flex-col items-center">
                <span className="text-4xl font-black text-slate-700 mb-1">{Math.floor(sessionStats.totalTimeSecs / 60)}<span className="text-lg">m</span></span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">总耗时</span>
            </div>
        </div>
        <button 
          onClick={() => { playFeedbackSound('click'); navigate(-1); }}
          className="bg-slate-900 text-white px-12 py-4 rounded-2xl font-bold shadow-xl shadow-slate-900/20 active:scale-95 hover:scale-105 transition-all w-full max-w-xs"
        >
          回主页
        </button>
      </div>
    );
  }

  // --- VIEW: STUDY (CARD) ---
  if (currentBatch.length === 0) return <div>Loading...</div>;

  const activeCard = currentBatch[batchIndex];
  const progressPercent = ((batchIndex + 1) / currentBatch.length) * 100;

  return (
    <div className="h-screen flex flex-col bg-[#f8f9fc] relative overflow-hidden">
       <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[30%] bg-indigo-100/40 rounded-full blur-[80px] pointer-events-none"></div>
       <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[30%] bg-blue-100/40 rounded-full blur-[80px] pointer-events-none"></div>

      <div className="pt-8 px-6 pb-2 flex items-center justify-between relative z-10">
        <button onClick={handleQuit} className="w-10 h-10 rounded-full bg-white border border-slate-100 text-slate-400 hover:text-slate-700 shadow-sm flex items-center justify-center transition-all active:scale-95">
          <X size={20} strokeWidth={2.5} />
        </button>
        <div className="flex flex-col items-center">
           <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">ROUND {roundCount}</span>
           <div className="flex items-center gap-1 text-slate-800 font-black text-lg leading-none">
               <span>{batchIndex + 1}</span>
               <span className="text-slate-300 text-sm">/</span>
               <span className="text-slate-400 text-sm">{currentBatch.length}</span>
           </div>
        </div>
        <button onClick={() => { playFeedbackSound('click'); setAutoPlay(!autoPlay); }} className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-sm border ${autoPlay ? 'bg-indigo-50 border-indigo-100 text-indigo-600' : 'bg-white border-slate-100 text-slate-300'}`}>
          {autoPlay ? <Volume2 size={20} strokeWidth={2.5} /> : <VolumeX size={20} strokeWidth={2.5} />}
        </button>
      </div>

      <div className="px-8 mt-2 mb-4 relative z-10">
          <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-500 rounded-full transition-all duration-300 ease-out" style={{ width: `${progressPercent}%` }}></div>
          </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center perspective-1000 px-6 py-2 relative z-10">
        <div 
          className={`relative w-full max-w-xs sm:max-w-sm aspect-[3/4] max-h-[480px] transition-transform duration-500 transform-style-3d cursor-pointer group will-change-transform ${isFlipped ? 'rotate-y-180' : ''}`}
          onClick={() => { playFeedbackSound('click'); setIsFlipped(!isFlipped); }}
        >
          {/* 
             FRONT CARD 
             Layout: Relative Parent -> Absolute Top Label, Absolute Bottom Label, Centered Flex Content 
          */}
          <div className="absolute inset-0 w-full h-full rounded-[2.5rem] shadow-2xl shadow-indigo-200/40 backface-hidden flex flex-col items-center justify-center bg-white border border-white/60 px-6">
            {/* Top Label (Absolute) */}
            <span className="absolute top-8 text-xs font-bold text-slate-300 uppercase tracking-widest z-20">DEUTSCH</span>
            
            {/* Main Content Cluster (Centered) - No flex-1 to avoid spreading */}
            <div className="flex flex-col items-center justify-center gap-5 w-full relative z-10 pb-6">
                {/* Word */}
                <h2 className={`font-black text-slate-800 drop-shadow-sm w-full text-center select-none ${getDynamicFontSize(activeCard.front)}`}>
                  {activeCard.front}
                </h2>
                
                {/* Description / Example */}
                {activeCard.frontDesc && (
                    <p className="text-slate-400 font-bold text-sm sm:text-base leading-relaxed bg-slate-50 px-4 py-3 rounded-xl w-full text-center">
                        {activeCard.frontDesc}
                    </p>
                )}

                {/* Action Button */}
                <button onClick={(e) => { e.stopPropagation(); speakText(activeCard.front); }} className="w-12 h-12 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center transition-all active:scale-95 hover:bg-indigo-100">
                  <Volume2 size={22} />
                </button>
            </div>

            {/* Bottom Hint (Absolute) */}
            <p className="absolute bottom-8 text-slate-300 text-xs font-bold uppercase tracking-widest animate-pulse z-20">点击翻转</p>
          </div>

          {/* 
             BACK CARD 
             Layout: Relative Parent -> Absolute Top Label, Centered Flex Content 
          */}
          <div className="absolute inset-0 w-full h-full bg-slate-900 rounded-[2.5rem] shadow-2xl shadow-slate-900/30 backface-hidden rotate-y-180 flex flex-col items-center justify-center border border-white/60 px-6 overflow-hidden text-white">
            {/* Top Label (Absolute) - FIXED: Brighter color for visibility */}
            <span className="absolute top-8 text-xs font-bold text-slate-400 uppercase tracking-[0.2em] z-20">中文释义</span>
            
            {/* Main Content Cluster (Centered) */}
            <div className="flex flex-col items-center justify-center gap-6 w-full relative z-10 pb-4">
               <h2 className={`font-black tracking-wide text-center ${activeCard.back.length > 10 ? 'text-2xl' : 'text-3xl sm:text-4xl'}`}>
                 {activeCard.back}
               </h2>

               <div className="w-12 h-1 bg-slate-700 rounded-full"></div>
               
               <p className="text-slate-300 font-medium leading-relaxed bg-white/5 p-4 rounded-2xl w-full text-sm border border-white/5 text-center">
                  {activeCard.backDesc || "暂无额外笔记。"}
               </p>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 pb-10 pt-4 relative z-10">
        <div className="grid grid-cols-3 gap-4 max-w-sm mx-auto">
          <button onClick={() => handleCardResult('FORGOT')} className="flex flex-col items-center justify-center gap-2 p-4 rounded-3xl bg-white border-b-4 border-rose-100 active:border-b-0 active:translate-y-1 shadow-sm hover:bg-rose-50 text-rose-500 transition-all">
            <RotateCcw size={24} strokeWidth={2.5} />
            <span className="text-xs font-black">忘了</span>
          </button>
          <button onClick={() => handleCardResult('REMEMBER')} className="flex flex-col items-center justify-center gap-2 p-4 rounded-3xl bg-white border-b-4 border-blue-100 active:border-b-0 active:translate-y-1 shadow-sm hover:bg-blue-50 text-blue-500 transition-all">
            <BookOpen size={24} strokeWidth={2.5} />
            <span className="text-xs font-black">记得</span>
          </button>
          <button onClick={() => handleCardResult('MASTER')} className="flex flex-col items-center justify-center gap-2 p-4 rounded-3xl bg-white border-b-4 border-emerald-100 active:border-b-0 active:translate-y-1 shadow-sm hover:bg-emerald-50 text-emerald-500 transition-all">
            <Check size={24} strokeWidth={3} />
            <span className="text-xs font-black">拿捏</span>
          </button>
        </div>
      </div>
    </div>
  );

  function getRoundMood() {
    const total = roundStats.correct + roundStats.wrong;
    if (total === 0) return { base: '🦉', mood: 'neutral', msg: '...', expression: '😐', title: '准备好了吗？', bgGradient: 'from-slate-400 to-slate-500', textColor: 'text-slate-600' };
    const accuracy = roundStats.correct / total;
    const timePerCard = roundStats.timeSecs / total;

    if (accuracy === 1) {
        if (timePerCard < 3) return { base: '🦅', expression: '⚡️', title: '闪电战 (Blitzkrieg)', msg: '我看花眼了吗？这速度，你是想赶在 DB 火车晚点前把德语学会？', bgGradient: 'from-amber-400 to-orange-500', textColor: 'text-amber-600' };
        return { base: '🦉', expression: '👑', title: '完美无瑕 (Perfekt)', msg: '这种准确率，德国处女座来了都挑不出毛病。保持这个节奏！', bgGradient: 'from-indigo-500 to-purple-600', textColor: 'text-indigo-600' };
    }
    if (accuracy > 0.7) return { base: '🐤', expression: '😎', title: '渐入佳境', msg: '有点意思。虽然还有几个词在“瞎蒙”，但大体方向是对的。', bgGradient: 'from-blue-400 to-indigo-500', textColor: 'text-blue-600' };
    return { base: '🐔', expression: '💢', title: '是在梦游？', msg: '你这记忆力，只有 7 秒吗？刚才那个词明明出现过两遍了！醒醒！', bgGradient: 'from-rose-400 to-red-500', textColor: 'text-rose-600' };
  }

  function getFinalFeedback() {
    const count = sessionStats.masteredCount;
    if (count <= 5) return { emoji: "🦟", title: "摸鱼级 (Slacker)", msg: "这就完了？你学德语的速度简直和柏林新机场的修建速度一样感人。下次多坚持一会？", bg: "bg-slate-50" };
    if (count <= 20) return { emoji: "🌱", title: "入门级 (Rookie)", msg: "不错的开始！罗马不是一天建成的，你的C1证书也不是一天能考出来的。", bg: "bg-blue-50" };
    if (count <= 50) return { emoji: "🔥", title: "进阶级 (Pro)", msg: "效率很高！你今天的脑细胞燃烧得很充分。照这个速度，下次去外管局延签，签证官都要被你的德语惊艳到。", bg: "bg-indigo-50" };
    return { emoji: "👑", title: "大神级 (Godlike)", msg: "太强了！这种强度，你是要把字典吃了吗？收下我的膝盖。去吃个 Döner 奖励一下自己吧 (Mit Alles!)。", bg: "bg-amber-50" };
  }
};

export default StudyMode;