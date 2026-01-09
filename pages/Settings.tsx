
import React, { useState, useRef } from 'react';
import Layout from '../components/Layout';
import { repository } from '../lib/storage';
import { Card } from '../components/UI';
import { 
  Save, Building2, Globe, Mail, Phone, Percent, 
  FileText, Trash2, ShieldCheck, Upload, Wallet, 
  CreditCard, ChevronRight, ChevronDown, Trash, 
  HelpCircle, CheckCircle2 
} from 'lucide-react';

const Settings: React.FC = () => {
  const [settings, setSettings] = useState(repository.getSettings());
  const [activeSection, setActiveSection] = useState('My Company');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
    setSaveStatus('saving');
    // Save to local storage repository
    repository.saveSettings(settings);
    
    // Simulate professional delay and feedback
    setTimeout(() => {
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }, 600);
  };

  const handleCancel = () => {
    if (confirm('Discard all unsaved changes in this section?')) {
      // Revert state to what is currently in storage
      setSettings(repository.getSettings());
    }
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to reset all application data? This will clear all clients, invoices, and custom settings. This cannot be undone.')) {
      repository.resetToSeed();
    }
  };

  const handleLogoClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSettings({ ...settings, logoImage: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const removeLogo = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSettings({ ...settings, logoImage: undefined });
  };

  const toggleNotification = (key: string) => {
    if (!settings.notifications) return;
    setSettings({
      ...settings,
      notifications: {
        ...settings.notifications,
        [key]: !((settings.notifications as any)[key])
      }
    });
  };

  const getPaymentTermsLabel = (days: number) => {
    if (days === 0) return 'Due Upon Receipt';
    return `Net ${days}`;
  };

  return (
    <Layout title="Settings">
      <div className="flex gap-8 max-w-6xl mx-auto h-full">
        {/* Sidebar Nav */}
        <div className="w-56 space-y-1">
          {['My Account', 'My Company', 'Doc Settings', 'Payment Methods', 'Taxes', 'Preferences'].map(item => (
            <button
              key={item}
              onClick={() => setActiveSection(item)}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                activeSection === item ? 'bg-white text-green-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {item}
            </button>
          ))}
          <div className="pt-8 px-4 border-t border-gray-100 mt-4">
             <button 
              onClick={handleReset}
              className="flex items-center gap-2 text-red-500 text-xs font-bold uppercase tracking-widest hover:text-red-600 transition-colors"
            >
              <Trash2 size={14} /> Reset App Data
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1">
          {/* Header Actions */}
          <div className="flex justify-end items-center gap-3 mb-4 h-12">
            {saveStatus === 'saved' && (
              <div className="mr-auto flex items-center gap-2 text-green-600 animate-in fade-in slide-in-from-left-2">
                <CheckCircle2 size={18} />
                <span className="text-xs font-black uppercase tracking-widest">Changes Saved</span>
              </div>
            )}
            
            <button 
              onClick={handleCancel}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-10 py-3 rounded-full font-black text-xs uppercase tracking-widest transition-all active:scale-95"
            >
              CANCEL
            </button>
            <button 
              onClick={handleSave}
              disabled={saveStatus === 'saving'}
              className={`min-w-[140px] bg-green-500 hover:bg-green-600 text-white px-12 py-3 rounded-full font-black text-xs uppercase tracking-widest transition-all active:scale-95 shadow-md shadow-green-100 flex items-center justify-center gap-2 ${saveStatus === 'saving' ? 'opacity-70 cursor-wait' : ''}`}
            >
              {saveStatus === 'saving' ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>SAVE</>
              )}
            </button>
          </div>

          <Card className="p-10 border-none shadow-xl bg-white min-h-[600px] overflow-y-auto custom-scrollbar">
            {activeSection === 'My Account' && (
              <div className="space-y-10 animate-in fade-in duration-300">
                <h2 className="text-xl font-bold text-gray-600 mb-8">Account Information</h2>
                
                <div className="space-y-12">
                  <MetaInput 
                    label="First Name" 
                    value={settings.firstName || ''} 
                    onChange={v => setSettings({ ...settings, firstName: v })} 
                  />
                  <MetaInput 
                    label="Last Name" 
                    value={settings.lastName || ''} 
                    onChange={v => setSettings({ ...settings, lastName: v })} 
                  />
                  <MetaInput 
                    label="Email Address" 
                    value={settings.email} 
                    onChange={v => setSettings({ ...settings, email: v })} 
                  />

                  <div className="flex items-center justify-between py-4 border-b border-gray-300 cursor-pointer hover:bg-gray-50 transition-colors">
                    <span className="text-gray-700 font-medium">Update Password</span>
                    <ChevronRight size={20} className="text-gray-400" />
                  </div>

                  <div className="space-y-2 group relative">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Currency</label>
                    <div className="flex items-center justify-between py-2 border-b border-gray-300">
                      <div className="flex items-center gap-3">
                        <span className="text-lg">🇺🇸</span>
                        <span className="text-gray-800 font-medium">US Dollar (USD)</span>
                      </div>
                      <ChevronDown size={14} className="text-gray-400" />
                    </div>
                  </div>

                  <div className="space-y-2 group relative">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Locale</label>
                    <div className="flex items-center justify-between py-2 border-b border-gray-300">
                      <span className="text-gray-800 font-medium">United States</span>
                      <ChevronDown size={14} className="text-gray-400" />
                    </div>
                    <p className="text-[10px] text-gray-400 font-medium mt-3">
                      Locale changes date, number format and language on documents
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'My Company' && (
              <div className="space-y-10 animate-in fade-in duration-300">
                {/* Logo Header */}
                <div className="space-y-6">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-gray-600">Company Logo</h2>
                    <span className="bg-blue-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded tracking-tighter">PRO</span>
                  </div>
                  
                  <div className="flex items-center justify-center p-8">
                    <div 
                      onClick={handleLogoClick}
                      className="relative w-full max-w-lg aspect-[3/1] bg-gray-50 border border-gray-200 flex items-center justify-center group cursor-pointer hover:bg-gray-100 transition-all"
                    >
                      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                      {settings.logoImage ? (
                        <>
                          <img src={settings.logoImage} className="max-h-full max-w-full object-contain p-4" alt="Company Logo" />
                          <div className="absolute bottom-2 right-2 p-1 bg-gray-500 rounded-md text-white opacity-0 group-hover:opacity-100 transition-opacity">
                             <Trash2 size={16} onClick={removeLogo} />
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-col items-center text-gray-300 group-hover:text-green-500">
                          <Upload size={32} />
                          <span className="text-[10px] font-bold uppercase mt-2 tracking-widest">Click to upload logo</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Basic Information */}
                <div className="space-y-8">
                  <h2 className="text-lg font-bold text-gray-600">Basic Information</h2>
                  <div className="space-y-10">
                    <MetaInput 
                      label="Company Name" 
                      value={settings.companyName} 
                      onChange={v => setSettings({...settings, companyName: v})} 
                    />
                    <MetaInput 
                      label="Phone Number" 
                      value={settings.phone} 
                      onChange={v => setSettings({...settings, phone: v})} 
                    />
                    <MetaInput 
                      label="Address #1" 
                      value={settings.address.line1} 
                      onChange={v => setSettings({...settings, address: {...settings.address, line1: v}})} 
                    />
                    <MetaInput 
                      label="Address #2" 
                      value={settings.address.line2 || ''} 
                      onChange={v => setSettings({...settings, address: {...settings.address, line2: v}})} 
                    />
                    
                    <div className="grid grid-cols-2 gap-10">
                      <MetaInput 
                        label="City" 
                        value={settings.address.city} 
                        onChange={v => setSettings({...settings, address: {...settings.address, city: v}})} 
                      />
                      <MetaInput 
                        label="State / Province" 
                        value={settings.address.state} 
                        onChange={v => setSettings({...settings, address: {...settings.address, state: v}})} 
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-10">
                      <MetaInput 
                        label="Country" 
                        value={settings.country || 'United States'} 
                        onChange={v => setSettings({...settings, country: v})} 
                      />
                      <MetaInput 
                        label="Zip / Postal Code" 
                        value={settings.address.zip} 
                        onChange={v => setSettings({...settings, address: {...settings.address, zip: v}})} 
                      />
                    </div>

                    <MetaInput 
                      label="Business / Tax Number" 
                      value={settings.licenseNumber} 
                      onChange={v => setSettings({...settings, licenseNumber: v})} 
                    />
                  </div>
                </div>

                {/* Additional Information */}
                <div className="space-y-8">
                  <h2 className="text-lg font-bold text-gray-600">Additional Information</h2>
                  <div className="space-y-10">
                    <MetaInput 
                      label="Company Email" 
                      value={settings.email} 
                      onChange={v => setSettings({...settings, email: v})} 
                    />
                    <MetaInput 
                      label="Phone Number #2" 
                      value={settings.phone2 || ''} 
                      onChange={v => setSettings({...settings, phone2: v})} 
                    />
                    <MetaInput 
                      label="Fax Number" 
                      value={settings.faxNumber || ''} 
                      onChange={v => setSettings({...settings, faxNumber: v})} 
                    />
                    <MetaInput 
                      label="Website" 
                      value={settings.website} 
                      onChange={v => setSettings({...settings, website: v})} 
                    />
                    
                    <div className="space-y-2 group relative">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Industry</label>
                      <div className="flex items-center justify-between py-2 border-b border-gray-300">
                        <select 
                          className="w-full bg-transparent text-gray-800 text-base font-medium outline-none appearance-none"
                          value={settings.industry || 'General Contracting'}
                          onChange={e => setSettings({...settings, industry: e.target.value})}
                        >
                          <option>General Contracting</option>
                          <option>HVAC</option>
                          <option>Plumbing</option>
                          <option>Electrical</option>
                          <option>Roofing</option>
                          <option>Landscaping</option>
                        </select>
                        <ChevronDown size={14} className="text-gray-400 pointer-events-none" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'Doc Settings' && (
              <div className="space-y-12 animate-in fade-in duration-300">
                {/* Document Settings Section */}
                <div className="space-y-6">
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-blue-600">Document Settings</h2>
                    <span className="bg-blue-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded tracking-tighter">ELITE</span>
                  </div>
                  
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-600 text-sm font-medium">Organize line items into Sections</span>
                      <HelpCircle size={16} className="text-gray-300 cursor-help" />
                    </div>
                    <button 
                      onClick={() => setSettings({...settings, organizeLineItemsBySection: !settings.organizeLineItemsBySection})}
                      className={`w-12 h-6 rounded-full relative transition-colors duration-200 ease-in-out ${settings.organizeLineItemsBySection ? 'bg-green-500' : 'bg-gray-200'}`}
                    >
                      <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform duration-200 ease-in-out ${settings.organizeLineItemsBySection ? 'translate-x-6' : 'translate-x-0'}`} />
                    </button>
                  </div>
                  <div className="h-px bg-gray-100" />
                </div>

                {/* Invoice Payments Settings Section */}
                <div className="space-y-8">
                  <h2 className="text-lg font-bold text-gray-600">Invoice Payments Settings</h2>
                  <div className="space-y-2 group relative">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Payment Terms (Days)</label>
                    <div className="flex items-end justify-between border-b border-gray-300 pb-2">
                      <input 
                        type="number" 
                        value={settings.paymentTermsDays} 
                        onChange={e => setSettings({...settings, paymentTermsDays: parseInt(e.target.value) || 0})}
                        className="w-full bg-transparent text-gray-800 text-base font-medium outline-none"
                      />
                      <span className="text-gray-300 text-sm whitespace-nowrap ml-4">
                        {getPaymentTermsLabel(settings.paymentTermsDays || 0)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer Message Section */}
                <div className="space-y-6">
                  <h2 className="text-lg font-bold text-gray-600">Footer Message</h2>
                  <div className="relative mt-2">
                    <label className="absolute -top-2 left-4 bg-white px-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest z-10">Additional Notes</label>
                    <textarea 
                      className="w-full p-6 bg-white border border-gray-200 rounded-lg text-gray-700 text-sm h-32 outline-none focus:border-green-500 transition-colors resize-none"
                      value={settings.invoiceFooterNote || ''}
                      onChange={e => setSettings({ ...settings, invoiceFooterNote: e.target.value })}
                    />
                  </div>
                </div>

                {/* Project Templates Section */}
                <div className="space-y-4 pt-4">
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-blue-600">Project Templates</h2>
                    <span className="bg-blue-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded tracking-tighter">PRO</span>
                    <HelpCircle size={16} className="text-gray-300 ml-auto cursor-help" />
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-500 font-medium">View and Edit your invoice/estimate templates</p>
                    <button className="text-green-600 font-bold text-sm hover:underline">Manage</button>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'Payment Methods' && (
              <div className="space-y-8 animate-in fade-in duration-300">
                 <h2 className="text-xl font-bold text-gray-800 uppercase tracking-tight mb-8">Payment Methods</h2>
                 <div className="grid grid-cols-2 gap-8">
                    <ClassicInput label="Zelle Email / Phone" value={settings.zelle || ''} onChange={(v: string) => setSettings({ ...settings, zelle: v })} icon={Wallet} />
                    <ClassicInput label="Venmo @Username" value={settings.venmo || ''} onChange={(v: string) => setSettings({ ...settings, venmo: v })} icon={CreditCard} />
                    <ClassicInput label="Apple Pay Phone / Email" value={settings.applePay || ''} onChange={(v: string) => setSettings({ ...settings, applePay: v })} icon={Phone} />
                    <ClassicInput label="Cash App $Cashtag" value={settings.cashapp || ''} onChange={(v: string) => setSettings({ ...settings, cashapp: v })} icon={Wallet} />
                 </div>
                 <div className="space-y-3">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Payment Instructions</label>
                    <textarea 
                      className="w-full p-6 bg-gray-50 border border-gray-200 rounded-2xl text-sm h-32 outline-none focus:ring-2 focus:ring-green-500"
                      value={settings.paymentInstructions || ''}
                      onChange={e => setSettings({ ...settings, paymentInstructions: e.target.value })}
                      placeholder="Enter detailed payment notes for your clients..."
                    />
                 </div>
              </div>
            )}

            {activeSection === 'Taxes' && (
              <div className="space-y-10 animate-in fade-in duration-300">
                <h2 className="text-xl font-bold text-gray-600 mb-8">Tax Settings</h2>
                <div className="space-y-12">
                  <div className="space-y-2 group">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Default Tax Rate (%)</label>
                    <div className="relative">
                      <input 
                        type="number" 
                        step="0.01"
                        value={settings.defaultTaxRate} 
                        onChange={e => setSettings({ ...settings, defaultTaxRate: parseFloat(e.target.value) || 0 })}
                        className="w-full py-2 bg-transparent border-b border-gray-300 text-gray-800 text-base font-medium outline-none focus:border-green-500 transition-colors"
                      />
                      <Percent size={14} className="absolute right-0 bottom-3 text-gray-400" />
                    </div>
                    <p className="text-[10px] text-gray-400 font-medium mt-3">
                      This rate will be applied by default to all new estimates and invoices.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'Preferences' && (
              <div className="space-y-12 animate-in fade-in duration-300">
                {/* Email Estimate Message */}
                <div className="space-y-4">
                  <h2 className="text-base font-bold text-gray-600">Email Estimate Message</h2>
                  <div className="relative mt-2">
                    <label className="absolute -top-2 left-4 bg-white px-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest z-10">Type a Message</label>
                    <textarea 
                      className="w-full p-6 bg-white border border-gray-200 rounded-xl text-gray-700 text-sm h-28 outline-none focus:border-green-500 transition-colors resize-none"
                      value={settings.estimateEmailMessage || ''}
                      onChange={e => setSettings({ ...settings, estimateEmailMessage: e.target.value })}
                    />
                  </div>
                </div>

                {/* Email Invoice Message */}
                <div className="space-y-4">
                  <h2 className="text-base font-bold text-gray-600">Email Invoice Message</h2>
                  <div className="relative mt-2">
                    <label className="absolute -top-2 left-4 bg-white px-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest z-10">Type a Message</label>
                    <textarea 
                      className="w-full p-6 bg-white border border-gray-200 rounded-xl text-gray-700 text-sm h-28 outline-none focus:border-green-500 transition-colors resize-none"
                      value={settings.invoiceEmailMessage || ''}
                      onChange={e => setSettings({ ...settings, invoiceEmailMessage: e.target.value })}
                    />
                  </div>
                </div>

                {/* Notifications */}
                <div className="space-y-6">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-gray-600">Notifications</h2>
                    <span className="bg-blue-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded tracking-tighter">PRO</span>
                  </div>
                  <p className="text-sm text-gray-500">Turn "ON" to receive instant notifications when a client opens or signs your documents.</p>
                  
                  <div className="divide-y divide-gray-100">
                    <ToggleItem 
                      label="Client opens email" 
                      isOn={settings.notifications?.clientOpensEmail || false} 
                      onToggle={() => toggleNotification('clientOpensEmail')} 
                    />
                    <ToggleItem 
                      label="Email not delivered" 
                      isOn={settings.notifications?.emailNotDelivered || false} 
                      onToggle={() => toggleNotification('emailNotDelivered')} 
                    />
                    <ToggleItem 
                      label="Client signs document" 
                      isOn={settings.notifications?.clientSignsDocument || false} 
                      onToggle={() => toggleNotification('clientSignsDocument')} 
                    />
                    <ToggleItem 
                      label="Client views document" 
                      isOn={settings.notifications?.clientViewsDocument || false} 
                      onToggle={() => toggleNotification('clientViewsDocument')} 
                    />
                  </div>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </Layout>
  );
};

// Toggle Item Component
const ToggleItem = ({ label, isOn, onToggle }: { label: string, isOn: boolean, onToggle: () => void }) => (
  <div className="flex items-center justify-between py-4">
    <span className="text-gray-700 font-medium">{label}</span>
    <button 
      onClick={onToggle}
      className={`w-12 h-6 rounded-full relative transition-colors duration-200 ease-in-out ${isOn ? 'bg-green-500' : 'bg-gray-200'}`}
    >
      <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform duration-200 ease-in-out ${isOn ? 'translate-x-6' : 'translate-x-0'}`} />
    </button>
  </div>
);

// Redesigned Underlined Input Component
const MetaInput = ({ label, value, onChange }: any) => (
  <div className="space-y-2 group">
    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</label>
    <input 
      type="text" 
      value={value} 
      onChange={e => onChange(e.target.value)}
      className="w-full py-2 bg-transparent border-b border-gray-300 text-gray-800 text-base font-medium outline-none focus:border-green-500 transition-colors"
    />
  </div>
);

const ClassicInput = ({ label, value, onChange, icon: Icon }: any) => (
  <div className="space-y-1.5">
    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</label>
    <div className="relative">
      {Icon && <Icon size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />}
      <input 
        type="text" 
        value={value} 
        onChange={e => onChange(e.target.value)}
        className={`w-full ${Icon ? 'pl-11' : 'px-4'} pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 outline-none transition-all`}
      />
    </div>
  </div>
);

export default Settings;
