
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { repository } from '../lib/storage';
import { Client } from '../types';
import { Card } from '../components/UI';
import { 
  Plus, Search, User, MapPin, Phone, Mail, 
  ChevronRight, Save, Upload, Trash2, ChevronDown,
  FileText, Briefcase, X
} from 'lucide-react';

const Clients: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [search, setSearch] = useState('');
  
  // Accordion state
  const [openSections, setOpenSections] = useState({
    basic: true,
    billing: false,
    notes: false
  });

  const navigate = useNavigate();
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const data = repository.getClients();
    setClients(data);
    if (data.length > 0) setSelectedClientId(data[0].id);
  }, []);

  const selectedClient = clients.find(c => c.id === selectedClientId);

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleAddClient = () => {
    const newClient: Client = {
      id: Math.random().toString(36).substr(2, 9),
      name: 'New Client',
      email: '',
      phoneMobile: '',
      billingAddress: { line1: '', city: '', state: '', zip: '' },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const updated = [...clients, newClient];
    setClients(updated);
    repository.saveClients(updated);
    setSelectedClientId(newClient.id);
    setIsEditing(true);
    setOpenSections({ basic: true, billing: true, notes: true });
  };

  const handleUpdateClient = (updates: Partial<Client>) => {
    if (!selectedClient) return;
    const updated = clients.map(c => c.id === selectedClient.id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c);
    setClients(updated);
    repository.saveClients(updated);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && selectedClient) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleUpdateClient({ logoImage: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const removeLogo = (e: React.MouseEvent) => {
    e.stopPropagation();
    handleUpdateClient({ logoImage: undefined });
  };

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleNewEstimate = () => {
    if (selectedClientId) {
      navigate('/estimates', { state: { clientId: selectedClientId, triggerNew: true } });
    }
  };

  const handleNewInvoice = () => {
    if (selectedClientId) {
      navigate('/invoices', { state: { clientId: selectedClientId, triggerNew: true } });
    }
  };

  return (
    <Layout title="Clients">
      <div className="flex h-[calc(100vh-140px)] gap-6">
        {/* Left Sidebar: Master List */}
        <div className="w-[350px] flex flex-col bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gray-50/50">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input 
                type="text" 
                placeholder="Search clients..." 
                className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 outline-none transition-all"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {filteredClients.length > 0 ? (
              filteredClients.map(client => (
                <button
                  key={client.id}
                  onClick={() => { setSelectedClientId(client.id); setIsEditing(false); }}
                  className={`w-full text-left p-5 border-b border-gray-50 last:border-0 hover:bg-gray-50 flex items-center justify-between transition-all group ${selectedClientId === client.id ? 'bg-green-50/50 border-l-4 border-l-green-500' : ''}`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shadow-sm transition-colors ${selectedClientId === client.id ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-400 group-hover:bg-gray-200'}`}>
                      {client.logoImage ? (
                        <img src={client.logoImage} className="w-full h-full object-cover rounded-xl" alt="logo" />
                      ) : (
                        client.name.charAt(0)
                      )}
                    </div>
                    <div className="overflow-hidden">
                      <h3 className={`font-bold text-sm truncate ${selectedClientId === client.id ? 'text-green-800' : 'text-gray-800'}`}>{client.name}</h3>
                      <p className="text-xs text-gray-400 truncate mt-0.5">{client.email || client.phoneMobile || 'No contact info'}</p>
                    </div>
                  </div>
                  <ChevronRight size={16} className={`transition-transform ${selectedClientId === client.id ? 'text-green-500 translate-x-1' : 'text-gray-300'}`} />
                </button>
              ))
            ) : (
              <div className="p-10 text-center">
                <p className="text-sm text-gray-400 font-medium">No clients found</p>
              </div>
            )}
          </div>

          <div className="p-4 border-t border-gray-100">
            <button 
              onClick={handleAddClient}
              className="w-full py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-md shadow-green-100"
            >
              <Plus size={18} /> Add New Client
            </button>
          </div>
        </div>

        {/* Right Pane: Detail View */}
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
          {selectedClient ? (
            <div className="space-y-6">
              {/* Profile Header */}
              <Card className="p-8 border-none shadow-sm overflow-visible">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-8">
                    <div 
                      onClick={() => logoInputRef.current?.click()}
                      className="relative group cursor-pointer w-24 h-24 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center overflow-hidden hover:border-green-500 hover:bg-green-50 transition-all shadow-inner"
                    >
                      <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={handleLogoUpload} />
                      {selectedClient.logoImage ? (
                        <>
                          <img src={selectedClient.logoImage} className="w-full h-full object-contain p-2" alt="Client Logo" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition-opacity">
                            <Upload size={20} />
                          </div>
                          <button 
                            onClick={removeLogo}
                            className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                          >
                            <X size={10} />
                          </button>
                        </>
                      ) : (
                        <div className="flex flex-col items-center text-gray-300 group-hover:text-green-500">
                          <User size={32} />
                          <span className="text-[8px] font-black uppercase mt-1">Logo</span>
                        </div>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-3">
                        <h2 className="text-3xl font-black text-gray-800 tracking-tighter uppercase">{selectedClient.name}</h2>
                        <StatusBadge text="Active" color="bg-green-100 text-green-600" />
                      </div>
                      <p className="text-sm font-medium text-gray-400 mt-1">Client ID: {selectedClient.id.toUpperCase()}</p>
                      
                      <div className="mt-6 flex gap-3">
                        <button 
                          onClick={handleNewEstimate}
                          className="px-6 py-2 bg-white border-2 border-green-500 text-green-600 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-green-50 transition-all active:scale-95"
                        >
                          New Estimate
                        </button>
                        <button 
                          onClick={handleNewInvoice}
                          className="px-6 py-2 bg-green-500 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-green-600 shadow-lg shadow-green-100 transition-all active:scale-95"
                        >
                          New Invoice
                        </button>
                      </div>
                    </div>
                  </div>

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
                      <Save size={16} className="inline mr-2" /> Save Profile
                    </button>
                  )}
                </div>
              </Card>

              {/* Accordion Detail Sections */}
              <div className="space-y-4">
                {/* Basic Info Dropdown */}
                <CollapsibleSection 
                  title="Basic Information" 
                  icon={User} 
                  isOpen={openSections.basic} 
                  onToggle={() => toggleSection('basic')}
                >
                  <div className="grid grid-cols-2 gap-8">
                    <Field 
                      label="Full Name" 
                      value={selectedClient.name} 
                      editable={isEditing} 
                      onChange={(v) => handleUpdateClient({ name: v })} 
                    />
                    <Field 
                      label="Email Address" 
                      value={selectedClient.email} 
                      editable={isEditing} 
                      onChange={(v) => handleUpdateClient({ email: v })} 
                    />
                    <Field 
                      label="Mobile Phone" 
                      value={selectedClient.phoneMobile} 
                      editable={isEditing} 
                      onChange={(v) => handleUpdateClient({ phoneMobile: v })} 
                    />
                    <Field 
                      label="Work Phone" 
                      value={selectedClient.phoneOther || ''} 
                      editable={isEditing} 
                      onChange={(v) => handleUpdateClient({ phoneOther: v })} 
                    />
                  </div>
                </CollapsibleSection>

                {/* Billing Dropdown */}
                <CollapsibleSection 
                  title="Billing Address" 
                  icon={MapPin} 
                  isOpen={openSections.billing} 
                  onToggle={() => toggleSection('billing')}
                >
                  <div className="grid grid-cols-2 gap-8">
                    <div className="col-span-2">
                      <Field 
                        label="Street Address" 
                        value={selectedClient.billingAddress.line1} 
                        editable={isEditing} 
                        onChange={(v) => handleUpdateClient({ billingAddress: { ...selectedClient.billingAddress, line1: v } })} 
                      />
                    </div>
                    <Field 
                      label="City" 
                      value={selectedClient.billingAddress.city} 
                      editable={isEditing} 
                      onChange={(v) => handleUpdateClient({ billingAddress: { ...selectedClient.billingAddress, city: v } })} 
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <Field 
                        label="State" 
                        value={selectedClient.billingAddress.state} 
                        editable={isEditing} 
                        onChange={(v) => handleUpdateClient({ billingAddress: { ...selectedClient.billingAddress, state: v } })} 
                      />
                      <Field 
                        label="Zip Code" 
                        value={selectedClient.billingAddress.zip} 
                        editable={isEditing} 
                        onChange={(v) => handleUpdateClient({ billingAddress: { ...selectedClient.billingAddress, zip: v } })} 
                      />
                    </div>
                  </div>
                </CollapsibleSection>

                {/* Notes Dropdown */}
                <CollapsibleSection 
                  title="Private Notes" 
                  icon={FileText} 
                  isOpen={openSections.notes} 
                  onToggle={() => toggleSection('notes')}
                >
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Internal Client Notes</label>
                    {isEditing ? (
                      <textarea 
                        className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl text-sm h-40 focus:ring-2 focus:ring-green-500 outline-none transition-all"
                        value={selectedClient.privateNotes || ''}
                        onChange={(e) => handleUpdateClient({ privateNotes: e.target.value })}
                        placeholder="Add private details about this client..."
                      />
                    ) : (
                      <p className="text-sm text-gray-600 bg-gray-50 p-6 rounded-xl border border-gray-100 italic leading-relaxed">
                        {selectedClient.privateNotes || 'No private notes recorded for this client.'}
                      </p>
                    )}
                  </div>
                </CollapsibleSection>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 rounded-3xl bg-white p-20">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                <Briefcase size={40} className="text-gray-200" />
              </div>
              <h3 className="text-xl font-black text-gray-800 uppercase tracking-tighter">No Client Selected</h3>
              <p className="text-sm text-gray-400 mt-2 text-center max-w-xs">Select a customer from the left to view their profile, manage history, and update billing information.</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

// Sub-components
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
    <div className={`transition-all duration-300 ease-in-out overflow-hidden ${isOpen ? 'max-h-[1000px] border-t border-gray-50' : 'max-h-0'}`}>
      <div className="p-8 bg-white">
        {children}
      </div>
    </div>
  </Card>
);

const Field = ({ label, value, editable, onChange }: { label: string, value: string, editable: boolean, onChange: (v: string) => void }) => (
  <div className="space-y-1.5">
    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{label}</label>
    {editable ? (
      <input 
        type="text" 
        value={value} 
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-green-500 outline-none transition-all"
      />
    ) : (
      <p className="text-sm font-bold text-gray-700 h-11 flex items-center bg-gray-50/50 px-4 rounded-xl border border-transparent">
        {value || 'Not provided'}
      </p>
    )}
  </div>
);

const StatusBadge = ({ text, color }: { text: string, color: string }) => (
  <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-sm ${color}`}>
    {text}
  </span>
);

export default Clients;
