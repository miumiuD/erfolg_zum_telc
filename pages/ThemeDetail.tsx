import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Headphones, Star, GraduationCap, Volume2, Trophy } from 'lucide-react';
import { Theme, CardStatus } from '../types';
import { getThemes, saveThemes } from '../services/storageService';
import { speakText, playFeedbackSound } from '../services/audioService';

const ThemeDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [theme, setTheme] = useState<Theme | undefined>(undefined);
  const [filter, setFilter] = useState<'all' | 'new' | 'learning' | 'mastered' | 'starred'>('all');

  useEffect(() => {
    const themes = getThemes();
    const found = themes.find(t => t.id === id);
    if (found) setTheme(found);
  }, [id]);

  const toggleStar = (cardId: string) => {
    if (!theme) return;
    playFeedbackSound('click');
    const updatedCards = theme.cards.map(c => 
      c.id === cardId ? { ...c, isStarred: !c.isStarred } : c
    );
    const updatedTheme = { ...theme, cards: updatedCards };
    setTheme(updatedTheme);
    const allThemes = getThemes().map(t => t.id === theme.id ? updatedTheme : t);
    saveThemes(allThemes);
  };

  if (!theme) return <div className="p-10 text-center font-bold text-slate-400">加载中...</div>;

  // Calculate Counts
  const counts = {
    all: theme.cards.length,
    new: theme.cards.filter(c => c.status === CardStatus.New).length,
    learning: theme.cards.filter(c => c.status === CardStatus.Learning).length,
    mastered: theme.cards.filter(c => c.status === CardStatus.Mastered).length,
    starred: theme.cards.filter(c => c.isStarred).length,
  };

  const filteredCards = theme.cards.filter(c => {
    if (filter === 'new') return c.status === CardStatus.New;
    if (filter === 'learning') return c.status === CardStatus.Learning;
    if (filter === 'mastered') return c.status === CardStatus.Mastered;
    if (filter === 'starred') return c.isStarred;
    return true;
  });

  const tabs = [
    { id: 'all', label: '全部', count: counts.all },
    { id: 'new', label: '未学', count: counts.new },
    { id: 'learning', label: '学习中', count: counts.learning },
    { id: 'mastered', label: '已掌握', count: counts.mastered },
    { id: 'starred', label: '收藏', count: counts.starred },
  ] as const;

  return (
    <div className="pb-8">
      {/* Header Nav */}
      <div className="flex items-center justify-between mb-6">
        <button 
          onClick={() => navigate('/')} 
          className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-slate-700 hover:bg-slate-50 transition-colors active:scale-95"
        >
          <ArrowLeft size={20} strokeWidth={2.5} />
        </button>
      </div>

      {/* Hero Section */}
      <div className="flex flex-col items-center mb-8">
        {/* Icon */}
        <div className="w-24 h-24 bg-white rounded-[2rem] flex items-center justify-center text-5xl mb-4 shadow-lg shadow-indigo-100/50 text-indigo-600 border border-white">
            {theme.icon}
        </div>
        
        {/* Title */}
        <h1 className="text-2xl font-black text-slate-900 mb-2 text-center leading-tight tracking-tight">{theme.title}</h1>
        
        {/* Stats Divider */}
        <div className="flex items-center justify-center gap-3 text-sm font-bold text-slate-400 mb-3">
            <span>{theme.cards.length} 个词</span>
            <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
            <span>德语</span>
        </div>

        {/* Description */}
        <p className="text-slate-400 font-medium text-center text-xs max-w-xs leading-relaxed">
            {theme.description}
        </p>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <button 
          onClick={() => navigate(`/study/${theme.id}`)}
          className="bg-slate-900 text-white p-4 rounded-[1.8rem] flex flex-col items-center justify-center gap-2 shadow-xl shadow-slate-900/20 group hover:scale-[1.02] active:scale-95 transition-all duration-300"
        >
          <div className="p-2 bg-white/10 rounded-full text-white mb-1">
             <GraduationCap size={22} />
          </div>
          <span className="font-bold text-sm">开始刷词</span>
        </button>

        <button 
          onClick={() => navigate(`/audio/${theme.id}`)}
          className="bg-white text-slate-800 p-4 rounded-[1.8rem] flex flex-col items-center justify-center gap-2 shadow-xl shadow-slate-200/50 border border-white group hover:scale-[1.02] active:scale-95 transition-all duration-300"
        >
          <div className="p-2 bg-rose-100 rounded-full text-rose-500 mb-1">
             <Headphones size={22} fill="currentColor" />
          </div>
          <span className="font-bold text-sm">磨耳朵</span>
        </button>
      </div>

      {/* List Section */}
      <div>
        {/* Filter Tabs */}
        <div className="flex gap-2 mb-5 overflow-x-auto pb-2 scrollbar-hide px-1">
          {tabs.map((t) => (
            <button 
              key={t.id}
              onClick={() => { playFeedbackSound('click'); setFilter(t.id as any); }}
              className={`px-4 py-2.5 text-xs rounded-full transition-all whitespace-nowrap border flex items-center gap-1.5 ${
                  filter === t.id 
                  ? 'bg-slate-900 text-white border-slate-900 shadow-md shadow-slate-900/20' 
                  : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
              }`}
            >
              <span className="font-bold">{t.label}</span>
              <span className={`text-[10px] ${filter === t.id ? 'text-slate-400' : 'text-slate-300'}`}>
                 · {t.count}
              </span>
            </button>
          ))}
        </div>

        {/* Cards List */}
        <div className="space-y-3 pb-8">
          {filteredCards.map(card => {
            // --- STYLE LOGIC FOR "OWNERSHIP" FEEL ---
            const isMastered = card.status === CardStatus.Mastered;
            const isLearning = card.status === CardStatus.Learning;
            
            // Base Border Color
            let borderClass = 'border-l-4 border-l-slate-200'; // Default / New
            if (isMastered) borderClass = 'border-l-4 border-l-emerald-400';
            if (isLearning) borderClass = 'border-l-4 border-l-indigo-400';

            // Background nuance
            let bgClass = 'bg-white';
            if (isMastered) bgClass = 'bg-gradient-to-br from-white to-emerald-50/40';

            return (
              <div 
                  key={card.id} 
                  className={`relative ${bgClass} ${borderClass} p-4 pl-5 rounded-xl shadow-sm flex items-center justify-between group active:scale-[0.99] transition-all overflow-hidden border-y border-r border-slate-100`}
                  onClick={() => navigate(`/study/${theme.id}`)}
              >
                {/* WATERMARK FOR MASTERED CARDS */}
                {isMastered && (
                    <div className="absolute -bottom-3 -right-3 z-0 pointer-events-none opacity-10">
                        <Trophy size={72} className="text-emerald-600 -rotate-12" />
                    </div>
                )}

                {/* Content */}
                <div className="relative z-10 flex-1 min-w-0 flex flex-col justify-center gap-0.5 pl-2">
                  <div className="flex items-baseline gap-2">
                    <h4 className={`font-bold text-lg truncate leading-snug ${isMastered ? 'text-emerald-900' : 'text-slate-800'}`}>{card.front}</h4>
                    {card.phonetic && (
                      <span className="text-slate-400 font-mono text-xs bg-slate-50/50 px-1.5 py-0.5 rounded border border-slate-100">
                        {card.phonetic}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-bold text-slate-400 truncate">{card.back}</p>
                </div>
                
                <div className="relative z-10 flex items-center gap-2 ml-3">
                  <button 
                    onClick={(e) => { e.stopPropagation(); speakText(card.front); }}
                    className="w-8 h-8 bg-slate-50 text-indigo-500 rounded-full flex items-center justify-center hover:bg-indigo-100 active:scale-90 transition-all"
                  >
                    <Volume2 size={16} strokeWidth={2.5} />
                  </button>

                  <button 
                    onClick={(e) => { e.stopPropagation(); toggleStar(card.id); }}
                    className="active:scale-90 transition-transform w-8 h-8 flex items-center justify-center"
                  >
                    <Star 
                      size={20} 
                      className={`${card.isStarred ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} 
                    />
                  </button>
                </div>
              </div>
            );
          })}
          
          {filteredCards.length === 0 && (
             <div className="text-center py-12 opacity-50">
                <p className="text-4xl mb-2">🦗</p>
                <p className="text-slate-400 font-bold text-sm">空空如也</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ThemeDetail;