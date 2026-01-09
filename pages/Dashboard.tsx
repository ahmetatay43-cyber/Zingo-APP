
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { repository } from '../lib/storage';
import { Project, Estimate, Invoice, Payment, Client, Staff, TimeEntry } from '../types';
import { Card, StatusPill } from '../components/UI';
import { 
  Briefcase, 
  FileText, 
  CreditCard, 
  TrendingUp, 
  AlertCircle,
  CheckCircle2,
  Camera,
  ArrowRight,
  PenTool,
  Send,
  Download,
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  Users,
  Plus,
  ShieldCheck
} from 'lucide-react';

const Dashboard: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [estimates, setEstimates] = useState<Estimate[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));

  const navigate = useNavigate();

  useEffect(() => {
    setProjects(repository.getProjects());
    setEstimates(repository.getEstimates());
    setInvoices(repository.getInvoices());
    setPayments(repository.getPayments());
    setClients(repository.getClients());
    setStaff(repository.getStaff());
    setTimeEntries(repository.getTimeEntries());

    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Calendar Logic: Next 7 days starting from today
  const weekDays = useMemo(() => {
    const days = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      days.push(d);
    }
    return days;
  }, []);

  const getScheduleForDay = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    const dayEntries = timeEntries.filter(e => e.date === dateStr);
    
    const projectMap: Record<string, { project: Project | undefined, staff: Staff[], totalHours: number }> = {};
    
    dayEntries.forEach(entry => {
      if (entry.projectId) {
        if (!projectMap[entry.projectId]) {
          projectMap[entry.projectId] = {
            project: projects.find(p => p.id === entry.projectId),
            staff: [],
            totalHours: 0
          };
        }
        const s = staff.find(st => st.id === entry.staffId);
        if (s && !projectMap[entry.projectId].staff.find(sm => sm.id === s.id)) {
          projectMap[entry.projectId].staff.push(s);
        }
        projectMap[entry.projectId].totalHours += entry.hours;
      }
    });

    return Object.values(projectMap);
  };

  const stats = useMemo(() => {
    const active = projects.filter(p => p.status === 'Active');
    const onHold = projects.filter(p => p.status === 'On Hold');
    const scheduledThisWeek = projects.filter(p => p.status === 'Planned');
    
    const pendingEst = estimates.filter(e => e.status === 'Sent' || e.status === 'Draft');
    const pipelineValue = estimates.filter(e => e.status === 'Sent').reduce((sum, e) => sum + e.total, 0);
    
    const unpaidInvoices = invoices.filter(i => i.status !== 'Paid');
    const ar = unpaidInvoices.reduce((sum, i) => sum + i.balanceDue, 0);
    const overdue = unpaidInvoices.filter(i => i.status !== 'Paid' && new Date(i.dueDate) < new Date());

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const collectedMTD = payments
      .filter(p => {
        const d = new Date(p.dateReceived);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      })
      .reduce((sum, p) => sum + p.amount, 0);

    return {
      activeCount: active.length,
      onHoldCount: onHold.length,
      scheduledThisWeekCount: scheduledThisWeek.length,
      pendingEstCount: pendingEst.length,
      pipelineValue,
      ar,
      overdueCount: overdue.length,
      collectedMTD
    };
  }, [projects, estimates, invoices, payments]);

  const actionItems = useMemo(() => {
    const items = [];
    
    invoices.filter(i => i.status !== 'Paid' && new Date(i.dueDate) < new Date()).forEach(inv => {
      items.push({
        id: inv.id,
        type: 'Overdue Invoice',
        title: `Invoice #${inv.invoiceNumber}`,
        desc: `$${inv.balanceDue.toLocaleString()} is past due`,
        client: clients.find(c => c.id === inv.clientId)?.name || 'Client',
        urgency: 'high',
        icon: AlertCircle,
        onClick: () => navigate('/invoices')
      });
    });

    estimates.filter(e => e.status === 'Sent').forEach(est => {
      items.push({
        id: est.id,
        type: 'Awaiting Signature',
        title: `Estimate #${est.estimateNumber}`,
        desc: `Follow up required`,
        client: clients.find(c => c.id === est.clientId)?.name || 'Client',
        urgency: 'med',
        icon: PenTool,
        onClick: () => navigate('/estimates')
      });
    });

    return items.sort((a, b) => {
      const order = { high: 0, med: 1, low: 2 };
      return order[a.urgency as keyof typeof order] - order[b.urgency as keyof typeof order];
    }).slice(0, 5);
  }, [invoices, estimates, clients, navigate]);

  return (
    <Layout title="Command Center">
      <div className="space-y-10 max-w-[1600px] mx-auto pb-20">
        
        {/* Row 0: Hero Header with Date & Yellow Time inside Box */}
        <div className="bg-slate-900 rounded-[3rem] p-10 mb-10 flex flex-col lg:flex-row items-center justify-between shadow-2xl shadow-slate-200 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 group-hover:bg-blue-500/10 transition-colors duration-1000"></div>
          <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-emerald-500/5 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/2 group-hover:bg-emerald-500/10 transition-colors duration-1000"></div>
          
          <div className="relative z-10 text-center lg:text-left mb-8 lg:mb-0">
             <div className="flex items-center justify-center lg:justify-start gap-3 mb-2">
                <ShieldCheck className="text-emerald-400" size={24} />
                <span className="text-emerald-400 text-[10px] font-black uppercase tracking-[0.4em]">Operations Status: Optimal</span>
             </div>
             <h2 className="text-white text-5xl font-black uppercase tracking-tighter leading-none">Dashboard</h2>
             <p className="text-slate-400 text-xs font-bold uppercase tracking-[0.3em] mt-3">Construction Management & Real-time Logistics</p>
          </div>

          <div className="relative z-10 flex items-center gap-6">
            <div className="bg-white/5 border border-white/10 rounded-[3rem] px-12 py-10 text-center min-w-[260px] backdrop-blur-xl shadow-inner group/date hover:bg-white/10 transition-all cursor-default">
               <p className="text-[12px] font-black text-blue-400 uppercase tracking-[0.3em] mb-3 group-hover/date:scale-110 transition-transform">{new Date().toLocaleDateString('en-US', { weekday: 'long' })}</p>
               <p className="text-5xl font-black text-white leading-none tracking-tight">
                 {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
               </p>
               <div className="mt-5 pt-5 border-t border-white/5 flex items-center justify-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse"></span>
                  <p className="text-2xl font-black text-yellow-400 uppercase tracking-[0.2em] tabular-nums leading-none">
                    {currentTime}
                  </p>
               </div>
            </div>
          </div>
        </div>

        {/* Row 1: KPI Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          <KPICard 
            title="Active Projects" 
            value={stats.activeCount.toString()} 
            insight={`${stats.scheduledThisWeekCount} Planned • ${stats.onHoldCount} On Hold`}
            icon={Briefcase}
            theme="blue"
            delay="0s"
            actionLabel="Schedule"
            onClick={() => navigate('/projects')}
          />
          <KPICard 
            title="Estimates" 
            value={`$${(stats.pipelineValue / 1000).toFixed(1)}k`} 
            insight={`${stats.pendingEstCount} Pending Estimates`}
            icon={FileText}
            theme="purple"
            delay="0.1s"
            actionLabel="View Bids"
            onClick={() => navigate('/estimates')}
          />
          <KPICard 
            title="Invoices" 
            value={`$${(stats.ar / 1000).toFixed(1)}k`} 
            insight={`${stats.overdueCount} Overdue Invoices`}
            icon={CreditCard}
            theme="rose"
            delay="0.2s"
            actionLabel="Collect"
            onClick={() => navigate('/invoices')}
          />
          <KPICard 
            title="Revenue MTD" 
            value={`$${(stats.collectedMTD / 1000).toFixed(1)}k`} 
            insight={`Month-to-date collections`}
            icon={TrendingUp}
            theme="emerald"
            delay="0.3s"
            actionLabel="Stats"
            onClick={() => navigate('/reports')}
          />
        </div>

        {/* Row 2: Daily Operations Grid (Schedule) */}
        <div className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <div>
              <h2 className="text-lg font-black uppercase tracking-[0.2em] text-gray-800 flex items-center gap-3">
                 <CalendarIcon size={20} className="text-blue-500" /> Operational Schedule
              </h2>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Real-time crew & job site deployment</p>
            </div>
            <div className="flex items-center gap-3">
               <button onClick={() => navigate('/staff')} className="bg-white border border-gray-200 text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-xl hover:bg-gray-50 transition-all flex items-center gap-2">
                 <Users size={14} /> Crew List
               </button>
               <button onClick={() => navigate('/projects')} className="bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 flex items-center gap-2">
                 <Plus size={14} /> New Job
               </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
            {weekDays.map((date, idx) => {
              const daySchedule = getScheduleForDay(date);
              const isToday = idx === 0;
              return (
                <div 
                  key={idx} 
                  className={`flex flex-col min-h-[450px] rounded-[2.5rem] transition-all duration-300 overflow-hidden border-4 ${
                    isToday 
                    ? 'shadow-2xl shadow-blue-200 border-blue-400 bg-white scale-[1.02] z-10' 
                    : 'bg-white border-slate-300 shadow-sm hover:shadow-md hover:border-slate-400'
                  }`}
                >
                  {/* Day Header Box - DARK THEME */}
                  <div className={`p-6 text-center relative overflow-hidden ${isToday ? 'bg-slate-900' : 'bg-gray-800'}`}>
                    <div className="absolute top-0 right-0 w-16 h-16 bg-white/5 rounded-full -translate-y-8 translate-x-8"></div>
                    <p className={`text-[10px] font-black uppercase tracking-[0.2em] ${isToday ? 'text-blue-400/80' : 'text-slate-500'}`}>
                      {date.toLocaleDateString('en-US', { weekday: 'short' })}
                    </p>
                    <p className="text-3xl font-black mt-1 text-white leading-none">
                      {date.getDate()}
                    </p>
                    {isToday ? (
                      <div className="mt-3 flex items-center justify-center gap-2">
                         <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                         <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Today</p>
                      </div>
                    ) : (
                      <p className="text-[9px] font-bold text-gray-500 mt-2 uppercase tracking-widest">
                        {date.toLocaleDateString('en-US', { month: 'short' })}
                      </p>
                    )}
                  </div>

                  {/* Day Content Box - DARKER AND THICKER FRAME FEEL */}
                  <div className={`p-4 flex-1 space-y-3 overflow-y-auto custom-scrollbar transition-all ${
                    isToday 
                    ? 'bg-blue-50/40' 
                    : 'bg-gray-50/50'
                  }`}>
                    {daySchedule.length > 0 ? daySchedule.map((item, sIdx) => (
                      <div 
                        key={sIdx} 
                        className={`p-4 rounded-2xl border-2 bg-white transition-all hover:scale-[1.02] cursor-pointer group shadow-sm ${
                          isToday ? 'border-blue-100 hover:border-blue-300 hover:shadow-xl' : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
                        }`}
                        onClick={() => navigate('/projects')}
                      >
                        <div className="flex items-start justify-between">
                           <p className={`text-[10px] font-black uppercase tracking-tight leading-tight group-hover:underline ${isToday ? 'text-blue-600' : 'text-slate-800'}`}>
                             {item.project?.name || 'Untitled Job'}
                           </p>
                           <Clock size={12} className="text-gray-300" />
                        </div>
                        
                        <div className="mt-3 space-y-2">
                           {item.staff.map(s => (
                             <div key={s.id} className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center text-[10px] font-black text-gray-500 uppercase">
                                  {s.name.charAt(0)}
                                </div>
                                <p className="text-[9px] font-bold text-gray-700 uppercase tracking-tight truncate">{s.name}</p>
                             </div>
                           ))}
                        </div>

                        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                           <div className="flex items-center gap-1">
                              <MapPin size={10} className="text-gray-400" />
                              <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest truncate max-w-[60px]">
                                {item.project?.jobSiteAddress.city || 'TBD'}
                              </p>
                           </div>
                           <div className="flex items-center gap-1">
                              <span className={`text-[9px] font-black ${isToday ? 'text-blue-600' : 'text-slate-700'}`}>{item.totalHours}h</span>
                           </div>
                        </div>
                      </div>
                    )) : (
                      <div className="h-full flex flex-col items-center justify-center text-center opacity-40 py-10">
                        <Clock size={24} className="text-gray-300" />
                        <p className="text-[8px] font-black uppercase tracking-widest mt-2 text-gray-400">
                          No site logs
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Row 3: Action Queue & Recent Activity */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          
          <div className="xl:col-span-4 space-y-6">
            <h2 className="text-base font-black uppercase tracking-[0.2em] text-gray-800 flex items-center gap-2 px-2">
              <AlertCircle size={14} className="text-rose-500" /> Priority Actions
            </h2>
            <Card className="p-5 border-none shadow-xl bg-white min-h-[380px] flex flex-col">
              {actionItems.length > 0 ? (
                <div className="space-y-3 flex-1">
                  {actionItems.map(item => (
                    <ActionRow key={item.id} {...item} />
                  ))}
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-10 opacity-60">
                  <CheckCircle2 size={40} className="text-green-500 mb-3" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-800">Operational Health: 100%</p>
                  <p className="text-[9px] font-bold text-gray-400 uppercase mt-1 tracking-widest">No critical tasks found</p>
                </div>
              )}
              <div className="mt-6 pt-5 border-t border-gray-50 flex gap-2">
                 <button onClick={() => navigate('/projects')} className="flex-1 py-4 bg-gray-900 rounded-2xl flex items-center justify-center gap-3 text-white transition-all hover:bg-black group shadow-xl shadow-gray-200">
                    <Camera size={18} className="text-green-400" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Photo Vault</span>
                 </button>
                 <button onClick={() => navigate('/reports')} className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-all border border-gray-200">
                    <TrendingUp size={20} />
                 </button>
              </div>
            </Card>
          </div>

          <div className="xl:col-span-8 space-y-6">
            <div className="flex items-center justify-between px-2">
               <h2 className="text-base font-black uppercase tracking-[0.2em] text-gray-800">Recent Estimates</h2>
               <button onClick={() => navigate('/estimates')} className="text-[10px] font-black uppercase text-green-600 hover:underline">Full Log</button>
            </div>
            <Card className="overflow-hidden border-none shadow-xl bg-white">
               <table className="w-full text-left">
                 <thead className="bg-gray-50 text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">
                   <tr>
                     <th className="py-4 px-6">Customer / Job</th>
                     <th className="py-4 px-6">Status</th>
                     <th className="py-4 px-6 text-right">Quote Total</th>
                     <th className="py-4 px-6"></th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-gray-50">
                   {estimates.slice(0, 5).map(est => (
                     <tr key={est.id} className="hover:bg-gray-50/50 cursor-pointer transition-colors group" onClick={() => navigate('/estimates')}>
                       <td className="py-4 px-6">
                          <p className="text-xs font-bold text-gray-800 uppercase truncate max-w-[200px]">
                            {clients.find(c => c.id === est.clientId)?.name || 'Private Client'}
                          </p>
                          <p className="text-[9px] font-black text-gray-400 mt-0.5">ESTIMATE #{est.estimateNumber}</p>
                       </td>
                       <td className="py-4 px-6"><StatusPill status={est.status} /></td>
                       <td className="py-4 px-6 text-right font-black text-sm text-gray-900">${est.total.toLocaleString()}</td>
                       <td className="py-4 px-6 text-right">
                         <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                           <button className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg"><Send size={14}/></button>
                           <button className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg"><Download size={14}/></button>
                         </div>
                       </td>
                     </tr>
                   ))}
                   {estimates.length === 0 && (
                     <tr>
                       <td colSpan={4} className="py-20 text-center text-[10px] font-black uppercase tracking-widest text-gray-300">No active bids</td>
                     </tr>
                   )}
                 </tbody>
               </table>
            </Card>
          </div>
        </div>

      </div>
    </Layout>
  );
};

// Internal Components

const KPICard = ({ title, value, insight, icon: Icon, theme, delay, actionLabel, onClick }: any) => {
  const themeStyles = {
    blue: "bg-slate-900 border-l-4 border-blue-500 shadow-blue-900/10",
    purple: "bg-slate-900 border-l-4 border-purple-500 shadow-purple-900/10",
    rose: "bg-slate-900 border-l-4 border-rose-500 shadow-rose-900/10",
    emerald: "bg-slate-900 border-l-4 border-emerald-500 shadow-emerald-900/10",
  };

  const accentColors = {
    blue: "text-blue-400 bg-blue-400/10",
    purple: "text-purple-400 bg-purple-400/10",
    rose: "text-rose-400 bg-rose-400/10",
    emerald: "text-emerald-400 bg-emerald-400/10",
  };

  const currentTheme = themeStyles[theme as keyof typeof themeStyles];
  const accent = accentColors[theme as keyof typeof accentColors];

  return (
    <div 
      onClick={onClick}
      style={{ animationDelay: delay }}
      className={`h-[185px] p-6 rounded-3xl cursor-pointer transition-all duration-300 hover:-translate-y-2 group flex flex-col justify-between animate-spring-up shadow-2xl relative overflow-hidden ${currentTheme}`}
    >
      <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-10 transition-opacity">
        <Icon size={120} />
      </div>

      <div className="flex justify-between items-start relative z-10">
        <div className={`p-2.5 rounded-xl transition-all duration-500 group-hover:scale-110 ${accent}`}>
          <Icon size={20} strokeWidth={2.5} />
        </div>
        <div className="px-3 py-1 rounded-lg bg-white/5 text-[8px] font-black uppercase tracking-widest text-white/40 group-hover:bg-white/10 group-hover:text-white transition-all">
          {actionLabel}
        </div>
      </div>
      
      <div className="relative z-10">
        <p className="text-[10px] font-black uppercase tracking-[0.25em] text-white/50">{title}</p>
        <h3 className="text-4xl font-black text-white mt-1.5 tracking-tighter animate-count-up">
          {value}
        </h3>
      </div>
      
      <div className="pt-4 border-t border-white/5 flex flex-col gap-2 relative z-10">
         <p className="text-[9px] font-bold text-white/40 uppercase tracking-widest truncate">{insight}</p>
         <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-1000 ${theme === 'emerald' ? 'bg-emerald-400' : theme === 'blue' ? 'bg-blue-400' : theme === 'purple' ? 'bg-purple-400' : 'bg-rose-400'}`}
              style={{ width: '65%' }}
            ></div>
         </div>
      </div>
    </div>
  );
};

const ActionRow = ({ type, title, desc, client, urgency, icon: Icon, onClick }: any) => (
  <div className="group flex items-center gap-3.5 p-3.5 hover:bg-gray-50 rounded-2xl transition-all cursor-pointer border border-transparent hover:border-gray-100 active:scale-[0.98]" onClick={onClick}>
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${urgency === 'high' ? 'bg-rose-50 text-rose-500' : urgency === 'med' ? 'bg-amber-50 text-amber-500' : 'bg-gray-50 text-gray-400'}`}>
      <Icon size={18} strokeWidth={2.5} />
    </div>
    <div className="flex-1 overflow-hidden">
      <div className="flex items-center gap-2">
        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{type}</p>
        <span className="w-1 h-1 bg-gray-200 rounded-full"></span>
        <p className="text-[9px] font-black text-gray-900 uppercase truncate tracking-tight">{client}</p>
      </div>
      <p className="text-xs font-bold text-gray-800 mt-1 leading-tight group-hover:text-blue-600 transition-colors uppercase tracking-tight truncate">{title}</p>
      <p className="text-[10px] text-gray-400 font-medium mt-0.5 truncate">{desc}</p>
    </div>
    <div className="flex items-center">
       <div className={`w-1.5 h-1.5 rounded-full ${urgency === 'high' ? 'bg-rose-500' : urgency === 'med' ? 'bg-amber-400' : 'bg-gray-300'}`}></div>
    </div>
  </div>
);

export default Dashboard;
