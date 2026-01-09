
import React, { useState, useEffect, useMemo, useRef } from 'react';
import Layout from '../components/Layout';
import { repository } from '../lib/storage';
import { Staff, TimeEntry, Paystub, Project, CompanySettings } from '../types';
import { Card, EmptyState, StatusPill } from '../components/UI';
import { 
  Plus, Search, User, Clock, 
  Trash2, Download, Check, X, FileText, DollarSign,
  ChevronRight, ChevronDown, UserCheck, Briefcase,
  Mail, Phone, Calendar, Save, Trash, TrendingUp
} from 'lucide-react';
import { generatePaystubPDF } from '../lib/pdf';

const StaffPage: React.FC = () => {
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([]);
  const [search, setSearch] = useState('');
  const [settings, setSettings] = useState<CompanySettings>(repository.getSettings());
  
  // Master-Detail State
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isAddingHours, setIsAddingHours] = useState(false);
  const [isAddingStaff, setIsAddingStaff] = useState(false);
  const [paystubPreview, setPaystubPreview] = useState<{ staff: Staff, stub: Paystub, entries: TimeEntry[] } | null>(null);
  
  // Accordion State
  const [openSections, setOpenSections] = useState({
    logs: true,
    info: false
  });

  // Form State
  const [newEntry, setNewEntry] = useState({ 
    date: new Date().toISOString().split('T')[0], 
    hours: '', 
    description: '',
    projectId: ''
  });

  const [newStaff, setNewStaff] = useState<Partial<Staff>>({
    name: '',
    jobDescription: '',
    hourlyRate: 20,
    email: '',
    phone: ''
  });

  useEffect(() => {
    const s = repository.getStaff();
    setStaffList(s);
    setProjects(repository.getProjects());
    setTimeEntries(repository.getTimeEntries());
    setSettings(repository.getSettings());
    
    if (s.length > 0) setSelectedStaffId(s[0].id);
  }, []);

  const selectedStaff = staffList.find(s => s.id === selectedStaffId);

  const handleAddStaff = () => {
    if (!newStaff.name) return;
    const staff: Staff = {
      id: Math.random().toString(36).substr(2, 9),
      name: newStaff.name || 'New Staff',
      jobDescription: newStaff.jobDescription || 'General Labor',
      hourlyRate: Number(newStaff.hourlyRate) || 20,
      totalHours: 0,
      email: newStaff.email || '',
      phone: newStaff.phone || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const updated = [...staffList, staff];
    setStaffList(updated);
    repository.saveStaff(updated);
    setSelectedStaffId(staff.id);
    setIsAddingStaff(false);
    setNewStaff({ name: '', jobDescription: '', hourlyRate: 20, email: '', phone: '' });
  };

  const handleUpdateStaff = (updates: Partial<Staff>) => {
    if (!selectedStaff) return;
    const updated = staffList.map(s => s.id === selectedStaff.id ? { ...s, ...updates, updatedAt: new Date().toISOString() } : s);
    setStaffList(updated);
    repository.saveStaff(updated);
  };

  const handleDeleteStaff = () => {
    if (!selectedStaff) return;
    if (window.confirm(`Are you absolutely sure you want to remove ${selectedStaff.name}? This will delete their profile data permanently.`)) {
      const updated = staffList.filter(s => s.id !== selectedStaff.id);
      setStaffList(updated);
      repository.saveStaff(updated);
      setSelectedStaffId(updated.length > 0 ? updated[0].id : null);
      setIsEditing(false);
    }
  };

  const handleAddHours = () => {
    if (!selectedStaff || !newEntry.hours || !newEntry.description) return;
    
    const entry: TimeEntry = {
      id: Math.random().toString(36).substr(2, 9),
      staffId: selectedStaff.id,
      date: newEntry.date,
      hours: parseFloat(newEntry.hours),
      description: newEntry.description,
      projectId: newEntry.projectId || undefined
    };
    
    const updated = [...timeEntries, entry];
    setTimeEntries(updated);
    repository.saveTimeEntries(updated);
    setIsAddingHours(false);
    setNewEntry({ 
      date: new Date().toISOString().split('T')[0], 
      hours: '', 
      description: '', 
      projectId: '' 
    });
  };

  const handleDeleteEntry = (id: string) => {
    if (!window.confirm("Remove this time log?")) return;
    const updated = timeEntries.filter(e => e.id !== id);
    setTimeEntries(updated);
    repository.saveTimeEntries(updated);
  };

  const handlePaystubAction = () => {
    if (!selectedStaff) return;
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const monthEntries = timeEntries
      .filter(e => e.staffId === selectedStaff.id)
      .filter(e => {
        const d = new Date(e.date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      });

    if (monthEntries.length === 0) {
      alert(`No hours found for ${selectedStaff.name} in ${now.toLocaleString('default', { month: 'long' })}.`);
      return;
    }

    const totalHours = monthEntries.reduce((sum, e) => sum + e.hours, 0);
    const grossPay = totalHours * selectedStaff.hourlyRate;
    
    const stub: Paystub = {
      id: Math.random().toString(36).substr(2, 9),
      staffId: selectedStaff.id,
      periodStart: `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-01`,
      periodEnd: now.toISOString().split('T')[0],
      issueDate: now.toISOString().split('T')[0],
      totalHours,
      hourlyRate: selectedStaff.hourlyRate,
      grossPay,
      createdAt: now.toISOString()
    };

    setPaystubPreview({ staff: selectedStaff, stub, entries: monthEntries });
  };

  const confirmAndDownloadPaystub = async () => {
    if (!paystubPreview) return;
    const { staff, stub, entries } = paystubPreview;
    
    const paystubs = repository.getPaystubs();
    repository.savePaystubs([...paystubs, stub]);

    await generatePaystubPDF(staff, stub, entries, settings);
    setPaystubPreview(null);
  };

  const filteredStaff = staffList.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) || 
    s.jobDescription.toLowerCase().includes(search.toLowerCase())
  );

  const hourOptions = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12];

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  return (
    <Layout title="Staff & Payroll">
      <div className="flex h-[calc(100vh-140px)] gap-6">
        {/* Left Sidebar: Staff List */}
        <div className="w-[350px] flex flex-col bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden no-print">
          <div className="p-4 border-b border-gray-100 bg-gray-50/50">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input 
                type="text" 
                placeholder="Search staff..." 
                className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 outline-none transition-all"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {filteredStaff.length > 0 ? (
              filteredStaff.map(member => (
                <button
                  key={member.id}
                  onClick={() => { setSelectedStaffId(member.id); setIsEditing(false); }}
                  className={`w-full text-left p-5 border-b border-gray-50 last:border-0 hover:bg-gray-50 flex items-center justify-between transition-all group ${selectedStaffId === member.id ? 'bg-green-50/50 border-l-4 border-l-green-500' : ''}`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shadow-sm transition-colors ${selectedStaffId === member.id ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-400 group-hover:bg-gray-200'}`}>
                      {member.name.charAt(0)}
                    </div>
                    <div className="overflow-hidden">
                      <h3 className={`font-bold text-sm truncate ${selectedStaffId === member.id ? 'text-green-800' : 'text-gray-800'}`}>{member.name}</h3>
                      <p className="text-xs text-gray-400 truncate mt-0.5">{member.jobDescription}</p>
                    </div>
                  </div>
                  <ChevronRight size={16} className={`transition-transform ${selectedStaffId === member.id ? 'text-green-500 translate-x-1' : 'text-gray-300'}`} />
                </button>
              ))
            ) : (
              <div className="p-10 text-center text-gray-400">No staff found</div>
            )}
          </div>

          <div className="p-4 border-t border-gray-100">
            <button 
              onClick={() => setIsAddingStaff(true)}
              className="w-full py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-md shadow-green-100"
            >
              <Plus size={18} /> Add New Staff
            </button>
          </div>
        </div>

        {/* Right Pane: Staff Detail */}
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
          {selectedStaff ? (
            <div className="space-y-6">
              {/* Profile Header Card */}
              <Card className="p-8 border-none shadow-sm overflow-visible">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-8">
                    <div className="w-24 h-24 bg-blue-100 text-blue-600 rounded-3xl flex items-center justify-center font-black text-4xl shadow-inner uppercase">
                      {selectedStaff.name.charAt(0)}
                    </div>

                    <div>
                      <div className="flex items-center gap-3">
                        <h2 className="text-3xl font-black text-gray-800 tracking-tighter uppercase">{selectedStaff.name}</h2>
                        <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-widest bg-green-100 text-green-600 shadow-sm">Active</span>
                      </div>
                      <p className="text-sm font-medium text-gray-400 mt-1 uppercase tracking-widest">{selectedStaff.jobDescription}</p>
                      
                      <div className="mt-6 flex gap-3 no-print">
                        <button 
                          onClick={() => setIsAddingHours(true)}
                          className="px-6 py-2 bg-white border-2 border-blue-500 text-blue-600 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-50 transition-all active:scale-95 flex items-center gap-2"
                        >
                          <Clock size={14} /> Record Hours
                        </button>
                        <button 
                          onClick={handlePaystubAction}
                          className="px-6 py-2 bg-green-500 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-green-600 shadow-lg shadow-green-100 transition-all active:scale-95 flex items-center gap-2"
                        >
                          <Download size={14} /> Paystub
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 no-print">
                    {!isEditing ? (
                      <button 
                        onClick={() => setIsEditing(true)}
                        className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-gray-200 transition-all"
                      >
                        Edit Profile
                      </button>
                    ) : (
                      <button 
                        onClick={() => setIsEditing(false)}
                        className="px-6 py-2.5 bg-green-500 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-green-600 shadow-md shadow-green-100 transition-all"
                      >
                        <Save size={16} className="inline mr-2" /> Save
                      </button>
                    )}
                  </div>
                </div>
              </Card>

              {/* Stats Bar */}
              <div className="grid grid-cols-3 gap-6 no-print">
                <StatsCard 
                  label="Hourly Rate" 
                  value={`$${selectedStaff.hourlyRate.toFixed(2)}`} 
                  icon={DollarSign} 
                  color="text-green-500" 
                  bgColor="bg-green-50" 
                />
                <StatsCard 
                  label="Total Hours" 
                  value={timeEntries.filter(e => e.staffId === selectedStaff.id).reduce((sum, e) => sum + e.hours, 0).toFixed(1)} 
                  icon={Clock} 
                  color="text-blue-500" 
                  bgColor="bg-blue-50" 
                />
                <StatsCard 
                  label="Gross Earnings" 
                  value={`$${(timeEntries.filter(e => e.staffId === selectedStaff.id).reduce((sum, e) => sum + e.hours, 0) * selectedStaff.hourlyRate).toLocaleString(undefined, { minimumFractionDigits: 2 })}`} 
                  icon={TrendingUpIcon} 
                  color="text-purple-500" 
                  bgColor="bg-purple-50" 
                />
              </div>

              {/* Accordion Sections */}
              <div className="space-y-4">
                {/* Time Logs Section */}
                <CollapsibleSection 
                  title="Time Logs & Activity" 
                  icon={Calendar} 
                  isOpen={openSections.logs} 
                  onToggle={() => toggleSection('logs')}
                >
                  <div className="space-y-6">
                    {isAddingHours && (
                      <div className="bg-blue-50/50 p-6 rounded-2xl border-2 border-dashed border-blue-200 grid grid-cols-4 gap-4 items-end animate-in slide-in-from-top-2">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Date</label>
                          <input type="date" value={newEntry.date} onChange={e => setNewEntry({...newEntry, date: e.target.value})} className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Hours</label>
                          <select value={newEntry.hours} onChange={e => setNewEntry({...newEntry, hours: e.target.value})} className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none">
                            <option value="">Select</option>
                            {hourOptions.map(h => <option key={h} value={h}>{h}h</option>)}
                          </select>
                        </div>
                        <div className="col-span-2 space-y-1.5">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Description</label>
                          <div className="flex gap-2">
                            <input type="text" placeholder="What was done?" value={newEntry.description} onChange={e => setNewEntry({...newEntry, description: e.target.value})} className="flex-1 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                            <button onClick={handleAddHours} className="p-2.5 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-all"><Check size={20}/></button>
                            <button onClick={() => setIsAddingHours(false)} className="p-2.5 bg-gray-200 text-gray-500 rounded-xl hover:bg-gray-300 transition-all"><X size={20}/></button>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="overflow-hidden bg-white border border-gray-100 rounded-2xl shadow-sm">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-gray-50/50 border-b border-gray-100 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                            <th className="py-4 px-6">Date</th>
                            <th className="py-4 px-6">Description</th>
                            <th className="py-4 px-6 text-right">Hours</th>
                            <th className="py-4 px-6 text-right">Subtotal</th>
                            <th className="py-4 px-6"></th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                          {timeEntries.filter(e => e.staffId === selectedStaff.id).sort((a,b) => b.date.localeCompare(a.date)).map(entry => (
                            <tr key={entry.id} className="hover:bg-gray-50 transition-colors">
                              <td className="py-4 px-6 text-sm font-medium text-gray-700">{entry.date}</td>
                              <td className="py-4 px-6 text-sm text-gray-500">{entry.description}</td>
                              <td className="py-4 px-6 text-sm font-black text-gray-800 text-right">{entry.hours.toFixed(1)}h</td>
                              <td className="py-4 px-6 text-sm font-black text-green-600 text-right">${(entry.hours * selectedStaff.hourlyRate).toFixed(2)}</td>
                              <td className="py-4 px-6 text-right">
                                <button onClick={() => handleDeleteEntry(entry.id)} className="text-red-100 hover:text-red-400 transition-colors no-print"><Trash2 size={16}/></button>
                              </td>
                            </tr>
                          ))}
                          {timeEntries.filter(e => e.staffId === selectedStaff.id).length === 0 && (
                            <tr>
                              <td colSpan={5} className="py-10 text-center text-sm text-gray-400 italic">No time logs recorded for this staff member yet.</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </CollapsibleSection>

                {/* Staff Information Section */}
                <CollapsibleSection 
                  title="Employment Details" 
                  icon={User} 
                  isOpen={openSections.info} 
                  onToggle={() => toggleSection('info')}
                >
                  <div className="space-y-8">
                    <div className="grid grid-cols-2 gap-8">
                      <Field 
                        label="Full Name" 
                        value={selectedStaff.name} 
                        editable={isEditing} 
                        onChange={(v) => handleUpdateStaff({ name: v })} 
                      />
                      <Field 
                        label="Job Description" 
                        value={selectedStaff.jobDescription} 
                        editable={isEditing} 
                        onChange={(v) => handleUpdateStaff({ jobDescription: v })} 
                      />
                      <Field 
                        label="Email Address" 
                        value={selectedStaff.email} 
                        editable={isEditing} 
                        onChange={(v) => handleUpdateStaff({ email: v })} 
                      />
                      <Field 
                        label="Phone Number" 
                        value={selectedStaff.phone} 
                        editable={isEditing} 
                        onChange={(v) => handleUpdateStaff({ phone: v })} 
                      />
                      <Field 
                        label="Hourly Rate ($)" 
                        type="number"
                        value={selectedStaff.hourlyRate.toString()} 
                        editable={isEditing} 
                        onChange={(v) => handleUpdateStaff({ hourlyRate: parseFloat(v) || 0 })} 
                      />
                    </div>

                    <div className="pt-8 border-t border-gray-100 flex justify-end no-print">
                      <button 
                        onClick={handleDeleteStaff}
                        className="flex items-center gap-2 px-6 py-2.5 bg-red-50 text-red-500 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-red-100 transition-all"
                      >
                        <Trash size={16} /> Remove Staff Member
                      </button>
                    </div>
                  </div>
                </CollapsibleSection>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 rounded-3xl bg-white p-20">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                <UserCheck size={40} className="text-gray-200" />
              </div>
              <h3 className="text-xl font-black text-gray-800 uppercase tracking-tighter">No Staff Selected</h3>
              <p className="text-sm text-gray-400 mt-2 text-center max-w-xs">Select an employee from the left to view their profile, manage hours, and generate paystubs.</p>
            </div>
          )}
        </div>
      </div>

      {/* Paystub Preview Modal */}
      {paystubPreview && (
        <div className="fixed inset-0 bg-gray-900/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
             <div className="bg-gray-800 p-6 flex justify-between items-center text-white shrink-0">
               <div className="flex items-center gap-3">
                 <div className="bg-green-500 p-2 rounded-lg">
                   <FileText size={20} />
                 </div>
                 <h2 className="text-xl font-bold">Paystub Preview</h2>
               </div>
               <button onClick={() => setPaystubPreview(null)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={20} /></button>
             </div>
             
             <div className="p-10 overflow-y-auto bg-white flex-1 font-sans">
                <div className="border-t-4 border-green-500 pt-8 space-y-8">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-4">
                      {settings.logoImage ? (
                        <img src={settings.logoImage} className="h-16 object-contain" alt="Company Logo" />
                      ) : (
                        <div className="w-16 h-16 bg-gray-50 rounded-lg border border-dashed border-gray-200 flex items-center justify-center">
                          <TrendingUp size={24} className="text-gray-200" />
                        </div>
                      )}
                      <div>
                        <h1 className="text-2xl font-black text-gray-900 uppercase tracking-tighter">PAYSTUB</h1>
                        <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">Ref: #{paystubPreview.stub.id.toUpperCase()}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Issue Date</p>
                      <p className="text-sm font-bold text-gray-800">{paystubPreview.stub.issueDate}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-10">
                    <div>
                      <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Company</h4>
                      <p className="font-bold text-gray-800 leading-tight">{settings.companyName}</p>
                      <p className="text-xs text-gray-500 mt-1">{settings.address.line1}, {settings.address.city}</p>
                    </div>
                    <div>
                      <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Employee</h4>
                      <p className="font-bold text-gray-800 leading-tight">{paystubPreview.staff.name}</p>
                      <p className="text-xs text-gray-500 mt-1">{paystubPreview.staff.jobDescription}</p>
                      <p className="text-xs font-bold text-green-600 mt-1">Rate: ${paystubPreview.staff.hourlyRate.toFixed(2)}/hr</p>
                    </div>
                  </div>

                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Pay Period</span>
                      <span className="text-sm font-black text-gray-800">{paystubPreview.stub.periodStart} to {paystubPreview.stub.periodEnd}</span>
                    </div>
                  </div>

                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-gray-100 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                        <th className="py-2">Date</th>
                        <th className="py-2">Description</th>
                        <th className="py-2 text-right">Hours</th>
                        <th className="py-2 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {paystubPreview.entries.map(e => (
                        <tr key={e.id} className="text-xs text-gray-600">
                          <td className="py-3">{e.date}</td>
                          <td className="py-3">{e.description}</td>
                          <td className="py-3 text-right font-bold">{e.hours.toFixed(1)}</td>
                          <td className="py-3 text-right font-bold text-gray-800">${(e.hours * paystubPreview.staff.hourlyRate).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div className="flex justify-end pt-6 border-t border-gray-100">
                    <div className="bg-green-50 p-6 rounded-2xl border border-green-100 w-64">
                       <div className="flex justify-between items-center mb-1">
                          <span className="text-[10px] font-bold text-green-600 uppercase tracking-widest">Total Hours</span>
                          <span className="text-sm font-bold text-green-700">{paystubPreview.stub.totalHours.toFixed(1)}</span>
                       </div>
                       <div className="flex justify-between items-end">
                          <span className="text-xs font-black text-green-700 uppercase tracking-widest">Gross Pay</span>
                          <span className="text-2xl font-black text-green-800">${paystubPreview.stub.grossPay.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                       </div>
                    </div>
                  </div>
                </div>
             </div>

             <div className="bg-gray-50 p-6 shrink-0 border-t border-gray-100 flex gap-4">
               <button onClick={() => setPaystubPreview(null)} className="flex-1 px-8 py-3 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all">Cancel</button>
               <button onClick={confirmAndDownloadPaystub} className="flex-1 px-8 py-3 bg-green-500 text-white rounded-xl text-sm font-bold hover:bg-green-600 shadow-lg shadow-green-100 transition-all flex items-center justify-center gap-2">
                 <Download size={18} /> Download PDF
               </button>
             </div>
          </div>
        </div>
      )}

      {/* Add Staff Modal */}
      {isAddingStaff && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in">
          <Card className="w-full max-w-xl shadow-2xl overflow-hidden border-none">
            <div className="bg-gray-800 p-6 flex justify-between items-center text-white">
              <div className="flex items-center gap-3">
                <div className="bg-green-500 p-2 rounded-lg">
                  <User size={20} />
                </div>
                <h2 className="text-xl font-bold">New Staff Member</h2>
              </div>
              <button onClick={() => setIsAddingStaff(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={20} /></button>
            </div>
            
            <div className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1.5 col-span-2">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Full Name</label>
                  <input type="text" placeholder="e.g. Marcus Miller" value={newStaff.name} onChange={e => setNewStaff({...newStaff, name: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 outline-none transition-all" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Job Title</label>
                  <input type="text" placeholder="Carpenter" value={newStaff.jobDescription} onChange={e => setNewStaff({...newStaff, jobDescription: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 outline-none transition-all" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Hourly Rate ($)</label>
                  <input type="number" value={newStaff.hourlyRate} onChange={e => setNewStaff({...newStaff, hourlyRate: parseFloat(e.target.value) || 0})} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 outline-none transition-all" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Email</label>
                  <input type="email" value={newStaff.email} onChange={e => setNewStaff({...newStaff, email: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 outline-none transition-all" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Phone</label>
                  <input type="text" value={newStaff.phone} onChange={e => setNewStaff({...newStaff, phone: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 outline-none transition-all" />
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                <button onClick={() => setIsAddingStaff(false)} className="flex-1 py-3 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all">Cancel</button>
                <button onClick={handleAddStaff} className="flex-1 bg-green-500 hover:bg-green-600 text-white py-3 rounded-xl font-bold text-sm shadow-lg shadow-green-100 transition-all active:scale-[0.98]">
                  Create Profile
                </button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </Layout>
  );
};

// Sub-components
const StatsCard = ({ label, value, icon: Icon, color, bgColor }: any) => (
  <Card className={`p-6 border-none shadow-sm ${bgColor}`}>
    <div className="flex items-center justify-between">
      <div>
        <p className={`text-[10px] font-black uppercase tracking-widest opacity-60 ${color}`}>{label}</p>
        <p className={`text-2xl font-black mt-1 ${color}`}>{value}</p>
      </div>
      <div className={`p-3 rounded-2xl bg-white shadow-sm ${color}`}>
        <Icon size={24} />
      </div>
    </div>
  </Card>
);

const CollapsibleSection = ({ title, icon: Icon, children, isOpen, onToggle }: any) => (
  <Card className="overflow-hidden border-none shadow-sm transition-all">
    <button 
      onClick={onToggle}
      className="w-full flex items-center justify-between p-6 bg-white hover:bg-gray-50 transition-colors"
    >
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-gray-50 text-gray-400 rounded-xl flex items-center justify-center">
          <Icon size={20} />
        </div>
        <h3 className="font-black text-xs uppercase tracking-widest text-gray-800">{title}</h3>
      </div>
      <ChevronDown className={`text-gray-300 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} size={20} />
    </button>
    <div className={`transition-all duration-300 ease-in-out overflow-hidden ${isOpen ? 'max-h-[2000px] border-t border-gray-50' : 'max-h-0'}`}>
      <div className="p-8 bg-white">
        {children}
      </div>
    </div>
  </Card>
);

const Field = ({ label, value, type = "text", editable, onChange }: { label: string, value: string, type?: string, editable: boolean, onChange: (v: string) => void }) => (
  <div className="space-y-1.5">
    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{label}</label>
    {editable ? (
      <input 
        type={type} 
        value={value} 
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-green-500 outline-none transition-all"
      />
    ) : (
      <p className="text-sm font-bold text-gray-700 h-11 flex items-center bg-gray-50/50 px-4 rounded-xl border border-transparent truncate">
        {value || 'Not provided'}
      </p>
    )}
  </div>
);

const TrendingUpIcon = (props: any) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>
);

export default StaffPage;
