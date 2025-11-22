import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Pause, Play, SkipForward, SkipBack, Shuffle } from 'lucide-react';
import { Theme } from '../types';
import { getThemes } from '../services/storageService';
import { speakText } from '../services/audioService';

const PodcastMode: React.FC = () => {
  const { themeId } = useParams<{ themeId: string }>();
  const navigate = useNavigate();
  const [theme, setTheme] = useState<Theme | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const playingRef = useRef(false);
  const indexRef = useRef(0);
  const cardsRef = useRef<Theme['cards']>([]);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const allThemes = getThemes();
    const found = allThemes.find(t => t.id === themeId);
    if (found) {
      setTheme(found);
      
      // --- FEATURE 3: SHUFFLE ON START ---
      // Create a copy and shuffle it immediately
      const shuffled = [...found.cards].sort(() => Math.random() - 0.5);
      cardsRef.current = shuffled;
      
      indexRef.current = 0;
    }
  }, [themeId]);

  const playLoop = async () => {
    if (!playingRef.current || cardsRef.current.length === 0) return;

    const card = cardsRef.current[indexRef.current];
    setCurrentIndex(indexRef.current);

    // --- FEATURE 2: LOOP LOGIC (DE x2, ZH x1) ---

    // 1. Speak German (1st time)
    await speakText(card.front, 'de-DE');
    if (!playingRef.current) return;

    // Pause
    await new Promise(r => setTimeout(r, 600));
    if (!playingRef.current) return;

    // 2. Speak German (2nd time)
    await speakText(card.front, 'de-DE');
    if (!playingRef.current) return;

    // Pause
    await new Promise(r => setTimeout(r, 800));
    if (!playingRef.current) return;

    // 3. Speak Chinese (back)
    await speakText(card.back, 'zh-CN');
    if (!playingRef.current) return;

    // 4. Long Pause before next card
    await new Promise(r => setTimeout(r, 1500));
    if (!playingRef.current) return;

    // 5. Advance Index
    indexRef.current = (indexRef.current + 1) % cardsRef.current.length;
    
    // 6. Recursively call loop
    playLoop();
  };

  const togglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      playingRef.current = false;
      window.speechSynthesis.cancel();
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    } else {
      setIsPlaying(true);
      playingRef.current = true;
      playLoop();
    }
  };

  const skip = (direction: 'next' | 'prev') => {
    window.speechSynthesis.cancel();
    if (direction === 'next') {
      indexRef.current = (indexRef.current + 1) % cardsRef.current.length;
    } else {
      indexRef.current = indexRef.current === 0 ? cardsRef.current.length - 1 : indexRef.current - 1;
    }
    setCurrentIndex(indexRef.current);
    
    if (isPlaying) {
        setTimeout(() => playLoop(), 100);
    }
  };

  useEffect(() => {
    return () => {
      playingRef.current = false;
      window.speechSynthesis.cancel();
    };
  }, []);

  // Helper for font sizing (Adaptive logic)
  const getDynamicFontSize = (text: string) => {
    const len = text.length;
    if (len <= 10) return 'text-4xl font-black leading-tight';
    if (len <= 18) return 'text-3xl font-black leading-tight';
    if (len <= 25) return 'text-2xl font-bold leading-snug';
    return 'text-xl font-bold leading-snug';
  };

  if (!theme) return <div>加载中...</div>;

  // Display the card from the shuffled list
  const activeCard = cardsRef.current[currentIndex] || theme.cards[0];

  return (
    <div className="h-full flex flex-col bg-slate-900 text-white">
      <div className="p-4 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 rounded-full hover:bg-white/10">
          <ArrowLeft className="text-white" />
        </button>
        <div className="flex flex-col">
            <span className="font-bold text-sm tracking-wider uppercase text-slate-400">播客模式</span>
            <div className="flex items-center gap-1 text-[10px] text-indigo-400">
                <Shuffle size={10} />
                <span>随机播放中</span>
            </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <div className="w-64 h-64 rounded-full bg-indigo-500/20 flex items-center justify-center mb-8 relative">
            {isPlaying && (
                <>
                 <div className="absolute w-full h-full rounded-full border-2 border-indigo-500/30 animate-[ping_3s_linear_infinite]"></div>
                 <div className="absolute w-3/4 h-3/4 rounded-full border border-indigo-400/30 animate-[ping_2s_linear_infinite]"></div>
                </>
            )}
            <div className="w-48 h-48 rounded-full bg-gradient-to-br from-indigo-600 to-purple-700 shadow-2xl shadow-indigo-500/50 flex items-center justify-center text-4xl font-bold">
                {theme.title.charAt(0)}
            </div>
        </div>

        {/* Dynamic Typography Container */}
        <div className="h-32 flex items-center justify-center w-full px-2">
            <h2 className={`${getDynamicFontSize(activeCard.front)} mb-2 transition-all duration-300 tracking-tight text-center break-words max-w-full`}>
                {activeCard.front}
            </h2>
        </div>
        
        <p className="text-xl text-slate-400 transition-all duration-300 font-medium mt-2">{activeCard.back}</p>
      </div>

      <div className="bg-slate-800 rounded-t-3xl p-8">
        <div className="flex items-center justify-between max-w-xs mx-auto">
            <button onClick={() => skip('prev')} className="text-slate-400 hover:text-white transition-colors">
                <SkipBack size={32} />
            </button>
            
            <button 
                onClick={togglePlay}
                className="w-20 h-20 bg-indigo-500 rounded-full flex items-center justify-center shadow-lg shadow-indigo-500/30 hover:scale-105 transition-transform text-white"
            >
                {isPlaying ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" ml-1 />}
            </button>

            <button onClick={() => skip('next')} className="text-slate-400 hover:text-white transition-colors">
                <SkipForward size={32} />
            </button>
        </div>
        <p className="text-center text-slate-500 text-xs mt-6 font-mono">
            {currentIndex + 1} / {cardsRef.current.length}
        </p>
      </div>
    </div>
  );
};

export default PodcastMode;