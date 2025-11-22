
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Lock, ArrowRight, AlertCircle } from 'lucide-react';
import { loginUser } from '../services/authService';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulate network delay for better UX feel
    setTimeout(() => {
      const result = loginUser(username.trim(), password.trim());
      
      if (result.success) {
        navigate('/');
      } else {
        setError(result.message || '登录失败');
        setIsLoading(false);
      }
    }, 600);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden bg-[#fdfbfb]">
      {/* Background Decorations */}
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[40%] bg-indigo-100/50 rounded-full blur-[80px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[40%] bg-purple-100/50 rounded-full blur-[80px] pointer-events-none"></div>

      <div className="w-full max-w-sm bg-white/80 backdrop-blur-xl p-8 rounded-[2.5rem] shadow-2xl shadow-indigo-200/40 border border-white z-10">
        
        {/* Logo / Header */}
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-[1.5rem] flex items-center justify-center text-4xl mx-auto mb-4 shadow-lg shadow-indigo-300">
            🦉
          </div>
          <h1 className="text-2xl font-black text-slate-800">LinguaFlash</h1>
          <p className="text-slate-400 font-bold text-sm">德语大师</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          
          {/* Username Input */}
          <div className="space-y-2">
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                <User size={20} />
              </div>
              <input
                type="text"
                placeholder="账号 ID"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 pl-12 pr-4 font-bold text-slate-700 placeholder:text-slate-300 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                required
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-2">
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                <Lock size={20} />
              </div>
              <input
                type="password"
                placeholder="密码"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 pl-12 pr-4 font-bold text-slate-700 placeholder:text-slate-300 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                required
              />
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-2 text-rose-500 bg-rose-50 p-3 rounded-xl text-xs font-bold animate-pulse">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          {/* Login Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl shadow-xl shadow-slate-900/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoading ? '登录中...' : '登录'}
            {!isLoading && <ArrowRight size={20} />}
          </button>
        </form>
      </div>

      {/* Footer Note */}
      <div className="mt-12 text-center relative z-10">
        <p className="text-[10px] font-bold text-slate-400 tracking-wide">
          新增账号或修改账号请联系莺五君
        </p>
        <p className="text-xs font-bold text-indigo-500 mt-1 bg-indigo-50 inline-block px-3 py-1 rounded-full select-all">
          yingwujun945
        </p>
      </div>
    </div>
  );
};

export default Login;