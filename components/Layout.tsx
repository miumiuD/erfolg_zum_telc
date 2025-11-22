
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getUserProgress } from '../services/storageService';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';
  const [greeting, setGreeting] = useState('');
  const [username, setUsername] = useState('Student');
  const [avatar, setAvatar] = useState('🦉');

  useEffect(() => {
    // Time-based greeting logic
    const hour = new Date().getHours();
    
    try {
      const user = getUserProgress();
      if (user) {
        setUsername(user.username);
        setAvatar(user.avatar || '🦉');
      }
    } catch (e) {
      // Handle case where user might be corrupted or missing before redirect happens
    }

    if (hour < 12) setGreeting('早上好');
    else if (hour < 18) setGreeting('下午好');
    else setGreeting('晚上好');
  }, [location]); // Re-run on location change to update if needed

  return (
    // Container with max-width to simulate mobile app
    <div className="min-h-screen flex flex-col max-w-md mx-auto shadow-2xl overflow-hidden bg-[#fafafa] relative transition-colors duration-500">
      {/* Abstract Background Blobs (Decorations) */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[30%] bg-purple-200 rounded-full blur-[80px] opacity-60 pointer-events-none"></div>
      <div className="absolute bottom-[10%] right-[-5%] w-[60%] h-[40%] bg-blue-200 rounded-full blur-[80px] opacity-60 pointer-events-none"></div>

      {/* Header */}
      {isHome && (
        <header className="sticky top-0 z-20 px-6 pt-8 pb-2 flex justify-between items-start bg-transparent">
          <div className="flex-1">
             <h1 className="font-black text-2xl tracking-tight text-slate-800 leading-none mb-1">
               {greeting}, <span className="text-indigo-600">{username}</span>
             </h1>
             <p className="text-slate-400 font-bold text-sm mt-1 tracking-wide">
               拒绝摆烂，死磕 Telc！⚔️
             </p>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate('/profile')}
              className="relative group mt-1"
            >
              <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 p-0.5 shadow-lg shadow-indigo-200 transition-transform active:scale-95">
                <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden text-3xl select-none">
                  {avatar}
                </div>
              </div>
            </button>
          </div>
        </header>
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto px-6 pt-4 pb-10 relative z-10 scroll-smooth">
        {children}
      </main>
    </div>
  );
};

export default Layout;
