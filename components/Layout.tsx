
import React, { ReactNode, useState, useEffect } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { 
  FileText, 
  Users, 
  FolderKanban, 
  CreditCard, 
  BarChart2, 
  Settings as SettingsIcon, 
  Search,
  Plus,
  TrendingUp,
  UserCheck,
  LayoutDashboard,
  Bell,
  ChevronDown,
  LogOut,
  User as UserIcon,
  Briefcase,
  Calendar,
  Filter
} from 'lucide-react';
import { repository } from '../lib/storage';
import { CompanySettings } from '../types';

interface LayoutProps {
  children: ReactNode;
  title: string;
}

const SidebarLink = ({ to, icon: Icon, label, badge }: { to: string, icon: any, label: string, badge?: string }) => (
  <NavLink 
    to={to} 
    className={({ isActive }) => 
      `flex items-center justify-between px-4 py-3 text-sm font-bold transition-all duration-200 uppercase tracking-widest ${
        isActive ? 'bg-green-600 text-white shadow-lg shadow-green-900/20' : 'text-gray-400 hover:bg-gray-700/50 hover:text-white'
      }`
    }
  >
    <div className="flex items-center gap-3">
      <Icon size={18} />
      <span className="text-[10px]">{label}</span>
    </div>
    {badge && (
      <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">
        {badge}
      </span>
    )}
  </NavLink>
);

const Layout: React.FC<LayoutProps> = ({ children, title }) => {
  const [showQuickAction, setShowQuickAction] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [settings, setSettings] = useState<CompanySettings | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    setSettings(repository.getSettings());
  }, []);

  const handleSignOut = () => {
    repository.logout();
    navigate('/login');
  };

  const getInitials = () => {
    if (settings?.firstName && settings?.lastName) {
      return `${settings.firstName.charAt(0)}${settings.lastName.charAt(0)}`.toUpperCase();
    }
    return "JS";
  };

  const getFullName = () => {
    if (settings?.firstName && settings?.lastName) {
      return `${settings.firstName} ${settings.lastName}`;
    }
    return "John Smith";
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 flex flex-col no-print z-20 shadow-2xl shrink-0">
        <div className="p-8 flex items-center gap-3">
          {settings?.logoImage ? (
            <div className="w-10 h-10 rounded-xl overflow-hidden shadow-lg bg-white p-1">
              <img src={settings.logoImage} className="w-full h-full object-contain" alt="Logo" />
            </div>
          ) : (
            <div className="bg-green-500 p-2 rounded-xl shadow-lg shadow-green-500/20">
              <TrendingUp size={24} className="text-white" />
            </div>
          )}
          <div>
            <span className="text-white font-black text-2xl tracking-tighter block leading-none">
              {settings?.companyName ? settings.companyName.split(' ')[0].toUpperCase() : 'ZINGO'}
            </span>
            <span className="text-green-500 font-bold text-[8px] uppercase tracking-[0.2em] leading-none">
              Manager Pro
            </span>
          </div>
        </div>

        <nav className="flex-1 mt-4 overflow-y-auto custom-scrollbar">
          <div className="px-6 py-4 text-[9px] font-black text-gray-600 uppercase tracking-[0.3em]">Workspace</div>
          <SidebarLink to="/dashboard" icon={LayoutDashboard} label="Dashboard" />
          <SidebarLink to="/projects" icon={FolderKanban} label="Projects" />
          <SidebarLink to="/clients" icon={Users} label="Clients" />
          <SidebarLink to="/estimates" icon={FileText} label="Estimates" />
          <SidebarLink to="/invoices" icon={CreditCard} label="Invoices" />
          
          <div className="mt-8 px-6 py-4 text-[9px] font-black text-gray-600 uppercase tracking-[0.3em]">Operations</div>
          <SidebarLink to="/staff" icon={UserCheck} label="Staff" />
          <SidebarLink to="/payments" icon={CreditCard} label="Payments" />
          <SidebarLink to="/reports" icon={BarChart2} label="Reports" />
          <SidebarLink to="/settings" icon={SettingsIcon} label="Settings" />
        </nav>

        <div className="p-6 border-t border-gray-800 bg-gray-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white font-black shadow-lg uppercase">
              {settings?.companyName ? settings.companyName.charAt(0) : 'Z'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-black text-white truncate uppercase tracking-tight">
                {settings?.companyName || 'Zingo Inc.'}
              </p>
              <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Enterprise Mode</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative pro-theme-bg">
        {/* Refined Top Header */}
        <header className="h-20 bg-white/80 backdrop-blur-xl border-b border-gray-200/50 flex items-center justify-between px-10 no-print z-30">
          <div className="flex items-center gap-8">
            <div>
              <h1 className="text-xl font-black text-gray-900 tracking-tighter uppercase">{title}</h1>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Construction Operations</p>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-green-500 transition-colors" size={16} />
              <input 
                type="text" 
                placeholder="Search everything..."
                className="pl-11 pr-6 py-2.5 bg-gray-100/50 border border-gray-200/50 rounded-2xl text-xs font-bold focus:ring-4 focus:ring-green-500/10 focus:bg-white w-64 transition-all outline-none"
              />
            </div>

            <div className="flex items-center gap-4">
              {/* Quick Action Dropdown */}
              <div className="relative">
                <button 
                  onClick={() => setShowQuickAction(!showQuickAction)}
                  className="bg-gray-900 hover:bg-black text-white px-5 py-2.5 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all shadow-xl shadow-gray-200 flex items-center gap-2 active:scale-95"
                >
                  <Plus size={16} /> New <ChevronDown size={14} className={`transition-transform ${showQuickAction ? 'rotate-180' : ''}`} />
                </button>
                {showQuickAction && (
                  <div className="absolute right-0 mt-3 w-56 bg-white border border-gray-100 rounded-2xl shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2">
                    <button onClick={() => { navigate('/estimates', { state: { triggerNew: true } }); setShowQuickAction(false); }} className="w-full text-left px-5 py-3 hover:bg-green-50 text-xs font-black text-gray-700 uppercase tracking-widest flex items-center gap-3 transition-colors">
                      <FileText size={16} className="text-blue-500" /> New Estimate
                    </button>
                    <button onClick={() => { navigate('/invoices', { state: { triggerNew: true } }); setShowQuickAction(false); }} className="w-full text-left px-5 py-3 hover:bg-green-50 text-xs font-black text-gray-700 uppercase tracking-widest flex items-center gap-3 transition-colors">
                      <CreditCard size={16} className="text-green-500" /> New Invoice
                    </button>
                    <button onClick={() => { navigate('/projects'); setShowQuickAction(false); }} className="w-full text-left px-5 py-3 hover:bg-green-50 text-xs font-black text-gray-700 uppercase tracking-widest flex items-center gap-3 transition-colors">
                      <Briefcase size={16} className="text-purple-500" /> New Project
                    </button>
                    <button onClick={() => { navigate('/clients'); setShowQuickAction(false); }} className="w-full text-left px-5 py-3 hover:bg-green-50 text-xs font-black text-gray-700 uppercase tracking-widest flex items-center gap-3 transition-colors">
                      <Users size={16} className="text-orange-500" /> Add Client
                    </button>
                  </div>
                )}
              </div>

              <button className="p-3 text-gray-400 hover:text-gray-900 transition-colors relative">
                <Bell size={20} />
                <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
              </button>

              <div className="relative">
                <button 
                  onClick={() => setShowProfile(!showProfile)}
                  className="w-11 h-11 rounded-2xl bg-gray-100 border border-gray-200 flex items-center justify-center overflow-hidden hover:border-gray-400 transition-all active:scale-95 shadow-sm"
                >
                  <div className="text-[11px] font-black text-gray-600 uppercase">{getInitials()}</div>
                </button>
                {showProfile && (
                  <div className="absolute right-0 mt-3 w-64 bg-white border border-gray-100 rounded-3xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                    <div className="px-6 py-5 border-b border-gray-50 bg-gray-50/50 mb-2">
                       <p className="text-xs font-black text-gray-900 uppercase tracking-tight">{getFullName()}</p>
                       <p className="text-[9px] font-bold text-gray-400 uppercase tracking-[0.2em] mt-1">Admin Access</p>
                    </div>
                    <div className="px-2">
                      <Link to="/settings" className="flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50 text-xs font-black text-gray-700 uppercase tracking-widest rounded-xl transition-colors" onClick={() => setShowProfile(false)}>
                        <UserIcon size={16} className="text-gray-400" /> My Account
                      </Link>
                      <Link to="/settings" className="flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50 text-xs font-black text-gray-700 uppercase tracking-widest rounded-xl transition-colors" onClick={() => setShowProfile(false)}>
                        <SettingsIcon size={16} className="text-gray-400" /> Company Settings
                      </Link>
                    </div>
                    <div className="h-px bg-gray-100 my-2 mx-6"></div>
                    <div className="px-3 pb-3 pt-1">
                      <button 
                        onClick={handleSignOut}
                        className="w-full flex items-center justify-center gap-3 py-4 bg-slate-950 hover:bg-black text-white text-[10px] font-black uppercase tracking-[0.25em] rounded-2xl transition-all shadow-xl shadow-slate-200 active:scale-95 group"
                      >
                        <LogOut size={18} className="text-red-500 group-hover:scale-110 transition-transform" /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <section className="flex-1 overflow-y-auto p-10 custom-scrollbar">
          {children}
        </section>
      </main>
    </div>
  );
};

export default Layout;
