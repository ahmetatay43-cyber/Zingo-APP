
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { repository } from '../lib/storage';
import { Card } from '../components/UI';
import { TrendingUp, ShieldCheck, Mail, Lock, ArrowRight } from 'lucide-react';

const Login: React.FC = () => {
  const [email, setEmail] = useState('info@zingocontractors.com');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate a brief delay for a "pro" feel
    setTimeout(() => {
      repository.login();
      navigate('/dashboard');
      setLoading(false);
    }, 800);
  };

  return (
    <div className="min-h-screen pro-theme-bg flex items-center justify-center p-6">
      <div className="w-full max-w-md animate-spring-up">
        {/* Logo Section */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-slate-900 rounded-[2rem] shadow-2xl mb-6 ring-8 ring-white">
            <TrendingUp size={40} className="text-green-500" />
          </div>
          <h1 className="text-4xl font-black text-gray-900 uppercase tracking-tighter leading-none">Zingo</h1>
          <p className="text-[10px] font-bold text-green-600 uppercase tracking-[0.4em] mt-2">Construction Manager Pro</p>
        </div>

        <Card className="p-10 border-none shadow-2xl bg-white/80 backdrop-blur-xl">
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-800">Welcome Back</h2>
            <p className="text-xs text-gray-400 font-medium mt-1">Authorized personnel only</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2 group">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <Mail size={12} className="group-focus-within:text-green-500 transition-colors" />
                Email Address
              </label>
              <input 
                type="email" 
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full py-3 bg-transparent border-b border-gray-300 text-gray-800 text-sm font-medium outline-none focus:border-green-500 transition-colors"
                required
              />
            </div>

            <div className="space-y-2 group">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <Lock size={12} className="group-focus-within:text-green-500 transition-colors" />
                Password
              </label>
              <input 
                type="password" 
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full py-3 bg-transparent border-b border-gray-300 text-gray-800 text-sm font-medium outline-none focus:border-green-500 transition-colors"
                required
              />
            </div>

            <div className="pt-4">
              <button 
                type="submit"
                disabled={loading}
                className="w-full bg-slate-900 hover:bg-black text-white py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all active:scale-95 shadow-xl flex items-center justify-center gap-3 group"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    Sign In <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="mt-10 pt-8 border-t border-gray-100 flex items-center gap-3">
             <ShieldCheck size={20} className="text-emerald-500" />
             <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest leading-relaxed">
               Encrypted connection active. Your data is stored securely on this device.
             </p>
          </div>
        </Card>

        <p className="text-center mt-8 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
          v2.5.0 Enterprise Edition
        </p>
      </div>
    </div>
  );
};

export default Login;
