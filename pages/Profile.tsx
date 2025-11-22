
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trophy, Brain, Lock, User, RefreshCw, LogOut } from 'lucide-react';
import { getUserProgress, saveUserProgress, ANIMAL_AVATARS } from '../services/storageService';
import { logoutUser, updateUserAvatar, getUserFromDB } from '../services/authService';
import { DBUser } from '../types';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState<DBUser | null>(null);

  useEffect(() => {
    // 1. Get current session to know WHO is logged in
    const session = getUserProgress();
    
    if (session && session.username) {
      // 2. Fetch the full record from the "Database" (user.json equivalent)
      const dbUser = getUserFromDB(session.username);
      if (dbUser) {
        setProfileData(dbUser);
      }
    }
  }, []);

  const handleShuffleAvatar = () => {
    if (!profileData) return;
    
    // Pick a random avatar from the expanded animal list
    const randomAvatar = ANIMAL_AVATARS[Math.floor(Math.random() * ANIMAL_AVATARS.length)];
    
    // 1. Update Local State (Immediate UI feedback)
    const updatedProfile = { ...profileData, avatar: randomAvatar };
    setProfileData(updatedProfile);
    
    // 2. Update "Database" (Write back to simulated user.json)
    updateUserAvatar(profileData.user_id, randomAvatar);

    // 3. Update Session (So Header/Home reflects the change immediately)
    const currentSession = getUserProgress();
    if (currentSession) {
      saveUserProgress({ ...currentSession, avatar: randomAvatar });
    }
  };

  const handleLogout = (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      logoutUser();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      navigate('/login', { replace: true });
    }
  };

  if (!profileData) return <div className="p-10 text-center text-slate-400">加载个人资料...</div>;

  return (
    <div className="min-h-screen flex flex-col max-w-md mx-auto bg-slate-50 relative">
      {/* Background Accent */}
      <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-indigo-600 to-violet-700 rounded-b-[3rem] z-0"></div>

      {/* Header */}
      <div className="relative z-10 px-6 pt-8 flex items-center gap-4 text-white mb-6">
        <button onClick={() => navigate(-1)} className="p-2 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/30 transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-2xl font-bold">个人资料</h1>
      </div>

      {/* User Card */}
      <div className="relative z-10 px-6 mb-8">
        <div className="bg-white/90 backdrop-blur-xl p-6 rounded-[2rem] shadow-xl shadow-indigo-900/20 text-center border border-white/50">
           
           {/* Avatar with Click to Shuffle */}
           <div className="relative inline-block group cursor-pointer" onClick={handleShuffleAvatar}>
              <div className="w-24 h-24 mx-auto rounded-full p-1 bg-gradient-to-tr from-indigo-400 to-purple-500 mb-4 transition-transform group-active:scale-95">
                <div className="w-full h-full rounded-full bg-white overflow-hidden flex items-center justify-center text-5xl select-none shadow-inner">
                  {profileData.avatar || '🦉'}
                </div>
              </div>
              <div className="absolute bottom-4 right-0 bg-white rounded-full p-1.5 shadow-md border border-slate-100 text-indigo-500">
                 <RefreshCw size={14} />
              </div>
           </div>
           
           <h2 className="text-2xl font-black text-slate-800">{profileData.user_id}</h2>
           <p className="text-xs text-slate-400 font-bold mt-1">点击头像更换</p>
        </div>
      </div>

      {/* Account Info */}
      <div className="px-6 mb-8 space-y-4 relative z-10">
        <h3 className="font-black text-slate-800 text-lg px-1">账户信息</h3>
        
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <User size={20} />
          </div>
          <div className="flex-1">
            <p className="text-xs font-bold text-slate-400 uppercase">用户名</p>
            <p className="font-bold text-slate-800">{profileData.user_id}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <Lock size={20} />
          </div>
          <div className="flex-1">
            <p className="text-xs font-bold text-slate-400 uppercase">密码</p>
            {/* Now reading correctly from DBUser object */}
            <p className="font-bold text-slate-800">{profileData.user_password}</p>
          </div>
        </div>
      </div>

      {/* Statistics Grid */}
      <div className="px-6 mb-8 relative z-10">
        <h3 className="font-black text-slate-800 text-lg px-1 mb-4">学习统计</h3>
        <div className="grid grid-cols-2 gap-4">
          
          <div className="bg-white p-5 rounded-[1.5rem] shadow-sm border border-slate-100">
            <div className="w-10 h-10 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mb-3">
               <Trophy size={20} className="fill-amber-600" />
            </div>
            <p className="text-3xl font-black text-slate-800">{profileData.learning_streak_days}</p>
            <p className="text-xs font-bold text-slate-400">打卡天数</p>
          </div>

          <div className="bg-white p-5 rounded-[1.5rem] shadow-sm border border-slate-100">
            <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-3">
               <Brain size={20} />
            </div>
            <p className="text-3xl font-black text-slate-800">{profileData.total_words_mastered}</p>
            <p className="text-xs font-bold text-slate-400">掌握词汇</p>
          </div>

        </div>
      </div>

      {/* Logout Button */}
      <div className="px-6 pb-10 relative z-50">
        <button 
          type="button"
          onClick={handleLogout}
          className="w-full bg-rose-50 text-rose-500 p-4 rounded-[1.5rem] font-bold border border-rose-100 shadow-sm hover:bg-rose-100 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer z-50"
        >
          <LogOut size={20} />
          <span>退出登录</span>
        </button>
      </div>

    </div>
  );
};

export default Profile;