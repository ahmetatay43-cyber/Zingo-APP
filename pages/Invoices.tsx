
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { repository } from '../lib/storage';
import { Invoice, Client, LineItem, FileAsset } from '../types';
import { Card, StatusPill, TabBar } from '../components/UI';
import { 
  Search, Plus, Mail, Eye, Download, X, 
  UserPlus, Check, Send, ThumbsUp, Camera, Paperclip, 
  Trash2, File, ChevronDown, TrendingUp, CreditCard, Info,
  Upload, Phone, Wallet
} from 'lucide-react';
import { generateDocumentPDF } from '../lib/pdf';

const Invoices: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [activeTab, setActiveTab] = useState('Active');
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const photoInputRef = useRef<HTMLInputElement>(null);
  const attachmentInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Editor State
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [isNew, setIsNew] = useState(false);

  useEffect(() => {
    const inv = repository.getInvoices();
    const cl = repository.getClients();
    setInvoices(inv);
    setClients(cl);

    if (location.state?.triggerNew) {
      handleCreateNew(location.state.clientId);
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  const handleCreateNew = (preselectedClientId?: string) => {
    const currentSettings = repository.getSettings();
    const nextNum = (invoices.length + 313).toString();
    const newInv: Invoice = {
      id: Math.random().toString(36).substr(2, 9),
      invoiceNumber: nextNum,
      clientId: preselectedClientId || '',
      status: 'Draft',
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      poNumber: '',
      lineItems: [],
      subtotal: 0,
      markupTotal: 0,
      taxRate: currentSettings.defaultTaxRate,
      taxAmount: 0,
      discountType: 'fixed',
      discountValue: 0,
      total: 0,
      amountPaid: 0,
      balanceDue: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      photos: [],
      attachments: [],
      showClientSignature: true,
      showMySignature: false
    };
    setEditingInvoice(newInv);
    setIsNew(true);
  };

  const handleEdit = (inv: Invoice) => {
    setEditingInvoice({ ...inv });
    setIsNew(false);
  };

  const handleSave = () => {
    if (!editingInvoice) return;
    const updatedInvoice = { 
      ...editingInvoice, 
      balanceDue: editingInvoice.total - editingInvoice.amountPaid,
      updatedAt: new Date().toISOString() 
    };
    const updatedList = isNew 
      ? [updatedInvoice, ...invoices]
      : invoices.map(i => i.id === updatedInvoice.id ? updatedInvoice : i);
    
    setInvoices(updatedList);
    repository.saveInvoices(updatedList);
    setEditingInvoice(null);
  };

  const calculateTotals = (inv: Invoice) => {
    const subtotal = inv.lineItems.reduce((sum, li) => sum + (li.qty * li.unitPrice), 0);
    // Markup is removed from Invoice calculations
    const taxAmount = (subtotal) * (inv.taxRate / 100);
    const total = subtotal + taxAmount - inv.discountValue;
    
    setEditingInvoice({
      ...inv,
      subtotal,
      markupTotal: 0, // Ensure markup is 0 for invoices
      taxAmount,
      total,
      balanceDue: total - inv.amountPaid
    });
  };

  const addLineItem = () => {
    if (!editingInvoice) return;
    const newItem: LineItem = {
      id: Math.random().toString(36).substr(2, 9),
      name: '',
      description: '',
      qty: 1,
      unit: 'each',
      unitPrice: 0,
      taxable: true,
      markup: 0
    };
    const updated = { ...editingInvoice, lineItems: [...editingInvoice.lineItems, newItem] };
    calculateTotals(updated);
  };

  const updateLineItem = (id: string, updates: Partial<LineItem>) => {
    if (!editingInvoice) return;
    const updatedLineItems = editingInvoice.lineItems.map(li => li.id === id ? { ...li, ...updates } : li);
    const updated = { ...editingInvoice, lineItems: updatedLineItems };
    calculateTotals(updated);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'photo' | 'attachment') => {
    const file = e.target.files?.[0];
    if (!file || !editingInvoice) return;
    const reader = new FileReader();
    reader.onload = () => {
      const asset: FileAsset = { id: Math.random().toString(36).substr(2, 9), name: file.name, data: reader.result as string, mimeType: file.type };
      if (type === 'photo') setEditingInvoice({ ...editingInvoice, photos: [...(editingInvoice.photos || []), asset] });
      else setEditingInvoice({ ...editingInvoice, attachments: [...(editingInvoice.attachments || []), asset] });
    };
    reader.readAsDataURL(file);
  };

  const handleStatusAction = (status: Invoice['status']) => {
    if (!editingInvoice) return;
    const updatedInvoice = { ...editingInvoice, status, updatedAt: new Date().toISOString() };
    if (status === 'Sent') updatedInvoice.lastSentAt = new Date().toISOString();
    const updatedList = isNew ? [updatedInvoice, ...invoices] : invoices.map(i => i.id === updatedInvoice.id ? updatedInvoice : i);
    setInvoices(updatedList);
    repository.saveInvoices(updatedList);
    setEditingInvoice(null);
  };

  const handleDownloadPDF = async () => {
    if (!editingInvoice || !selectedClient) return;
    const currentSettings = repository.getSettings();
    await generateDocumentPDF(editingInvoice, selectedClient, currentSettings, 'INVOICE');
  };

  const filteredInvoices = useMemo(() => {
    return invoices.filter(inv => {
      const client = clients.find(c => c.id === inv.clientId);
      const matchSearch = inv.invoiceNumber.includes(searchQuery) || client?.name.toLowerCase().includes(searchQuery.toLowerCase());
      const isActive = inv.status !== 'Paid';
      const isPaid = inv.status === 'Paid';
      if (activeTab === 'Active') return matchSearch && isActive;
      if (activeTab === 'Paid') return matchSearch && isPaid;
      return matchSearch;
    });
  }, [invoices, activeTab, searchQuery, clients]);

  const groupedInvoices = useMemo(() => {
    const groups: Record<string, { totalOutstanding: number, items: Invoice[] }> = {};
    filteredInvoices.forEach(inv => {
      const date = new Date(inv.issueDate);
      const monthStr = date.toLocaleString('default', { month: 'long', year: 'numeric' });
      if (!groups[monthStr]) groups[monthStr] = { totalOutstanding: 0, items: [] };
      groups[monthStr].items.push(inv);
      if (inv.status !== 'Paid') groups[monthStr].totalOutstanding += inv.balanceDue;
    });
    return groups;
  }, [filteredInvoices]);

  const selectedClient = editingInvoice ? clients.find(c => c.id === editingInvoice.clientId) : null;
  const currentSettings = repository.getSettings();

  if (editingInvoice) {
    return (
      <Layout title={isNew ? "New Invoice" : "Edit Invoice"}>
        <div className="max-w-5xl mx-auto space-y-6 mb-24">
          <div className="bg-gray-50 px-8 py-4 border border-gray-100 rounded-2xl flex justify-between items-center no-print shadow-sm">
            <button 
              onClick={() => { if(window.confirm("Discard changes?")) setEditingInvoice(null); }} 
              className="text-gray-400 hover:text-gray-800 font-black text-xs uppercase tracking-widest transition-colors"
            >
              BACK TO LIST
            </button>
            <div className="flex gap-4">
               <button onClick={handleDownloadPDF} className="p-3 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors" title="Download PDF"><Download size={20} className="text-gray-500" /></button>
               <div className="w-px h-10 bg-gray-100 mx-2"></div>
               <button onClick={() => handleStatusAction('Sent')} className="bg-blue-600 text-white px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 transition-all flex items-center gap-3 shadow-lg shadow-blue-100 active:scale-[0.98]">
                 <Send size={18} /> SEND
               </button>
               <button onClick={handleSave} className="bg-green-500 text-white px-12 py-3 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-green-100 hover:bg-green-600 transition-all active:scale-[0.98]">
                 SAVE
               </button>
            </div>
          </div>

          <Card className="p-10 space-y-12 shadow-xl border-gray-100 ring-1 ring-gray-200">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-8">
                <div className="relative w-28 h-28 bg-gray-50 rounded-2xl border border-gray-100 flex items-center justify-center overflow-hidden">
                  {currentSettings.logoImage ? (
                    <img src={currentSettings.logoImage} className="w-full h-full object-contain p-2" alt="Logo" />
                  ) : (
                    <div className="flex flex-col items-center text-gray-300">
                      <TrendingUp size={32} />
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <h2 className="font-black text-gray-800 text-3xl uppercase tracking-tighter leading-none">{currentSettings.companyName}</h2>
                  <div className="text-xs text-gray-400 space-y-0.5 font-medium">
                    <p>{currentSettings.address.line1}</p>
                    <p>{currentSettings.address.city}, {currentSettings.address.state} {currentSettings.address.zip}</p>
                    <div className="pt-2 flex items-center gap-3">
                      <span className="flex items-center gap-1.5"><Phone size={12}/> {currentSettings.phone}</span>
                      <span className="w-1 h-1 bg-gray-200 rounded-full"></span>
                      <span className="flex items-center gap-1.5"><Mail size={12}/> {currentSettings.email}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="w-80 space-y-6">
                <div className="bg-gray-50 border border-gray-100 rounded-2xl p-6 flex flex-col items-center justify-center gap-2 hover:bg-green-50 hover:border-green-200 cursor-pointer transition-all group relative overflow-hidden">
                  {selectedClient?.logoImage ? (
                    <img src={selectedClient.logoImage} className="w-12 h-12 object-contain mb-1" alt="Client Logo" />
                  ) : (
                    <UserPlus className="text-gray-300 group-hover:text-green-500 transition-colors" size={24} />
                  )}
                  <select 
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    value={editingInvoice.clientId}
                    onChange={(e) => setEditingInvoice({...editingInvoice, clientId: e.target.value})}
                  >
                    <option value="">Select Client</option>
                    {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  <span className="text-gray-400 group-hover:text-green-600 font-black uppercase text-[10px] tracking-widest text-center px-4">
                    {selectedClient ? selectedClient.name : 'CLICK TO ADD CLIENT'}
                  </span>
                </div>

                <div className="space-y-4">
                  <MetaInput label="Invoice #" value={editingInvoice.invoiceNumber} onChange={(v: string) => setEditingInvoice({...editingInvoice, invoiceNumber: v})} />
                  <MetaInput label="Issue Date" type="date" value={editingInvoice.issueDate} onChange={(v: string) => setEditingInvoice({...editingInvoice, issueDate: v})} />
                  <MetaInput label="Due Date" type="date" value={editingInvoice.dueDate} onChange={(v: string) => setEditingInvoice({...editingInvoice, dueDate: v})} />
                  <MetaInput label="P.O. Number" value={editingInvoice.poNumber || ''} onChange={(v: string) => setEditingInvoice({...editingInvoice, poNumber: v})} />
                </div>
              </div>
            </div>

            <div className="pt-8">
              <div className="grid grid-cols-12 gap-4 pb-4 border-b-2 border-gray-800 text-[10px] font-black text-gray-800 uppercase tracking-widest px-2">
                <div className="col-span-6">Description</div>
                <div className="col-span-1 text-right">Rate</div>
                <div className="col-span-1 text-center">Qty</div>
                <div className="col-span-1 text-right">Tax</div>
                <div className="col-span-3 text-right">Total</div>
              </div>

              <div className="divide-y divide-gray-100">
                {editingInvoice.lineItems.map((li) => (
                  <div key={li.id} className="grid grid-cols-12 gap-3 py-4 group items-start px-2 hover:bg-gray-50/50 transition-colors">
                    <div className="col-span-6 bg-white border border-gray-200 rounded-xl p-4 shadow-sm focus-within:ring-2 focus-within:ring-green-500/20 focus-within:border-green-500 transition-all">
                      <input type="text" placeholder="Item name" className="w-full text-sm font-black text-gray-800 focus:ring-0 border-none p-0 outline-none bg-transparent" value={li.name} onChange={(e) => updateLineItem(li.id, { name: e.target.value })} />
                      <textarea placeholder="Detailed description..." className="w-full text-xs text-gray-500 mt-2 focus:ring-0 border-none p-0 outline-none bg-transparent resize-none h-12 leading-relaxed" value={li.description} onChange={(e) => updateLineItem(li.id, { description: e.target.value })} />
                    </div>
                    <div className="col-span-1 bg-white border border-gray-200 rounded-xl p-4 shadow-sm focus-within:ring-2 focus-within:ring-green-500/20 focus-within:border-green-500 transition-all">
                      <input type="number" className="w-full text-sm font-bold text-right focus:ring-0 border-none p-0 outline-none bg-transparent" value={li.unitPrice || ''} onChange={(e) => updateLineItem(li.id, { unitPrice: parseFloat(e.target.value) || 0 })} />
                    </div>
                    <div className="col-span-1 bg-white border border-gray-200 rounded-xl p-4 shadow-sm focus-within:ring-2 focus-within:ring-green-500/20 focus-within:border-green-500 transition-all">
                      <input type="number" className="w-full text-sm font-bold text-center focus:ring-0 border-none p-0 outline-none bg-transparent" value={li.qty} onChange={(e) => updateLineItem(li.id, { qty: parseFloat(e.target.value) || 0 })} />
                    </div>
                    <div className="col-span-1 bg-white border border-gray-200 rounded-xl p-4 shadow-sm flex items-center justify-center transition-all">
                      <input type="checkbox" className="rounded border-gray-300 text-green-500 focus:ring-green-500 w-4 h-4" checked={li.taxable} onChange={(e) => updateLineItem(li.id, { taxable: e.target.checked })} />
                    </div>
                    <div className="col-span-3 flex items-center justify-end gap-3">
                      <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 shadow-sm text-right flex-1">
                        <span className="text-base font-black text-gray-900">${(li.qty * li.unitPrice).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                      </div>
                      <button onClick={() => setEditingInvoice({...editingInvoice, lineItems: editingInvoice.lineItems.filter(i => i.id !== li.id)})} className="text-gray-200 hover:text-red-500 transition-colors shrink-0"><Trash2 size={16} /></button>
                    </div>
                  </div>
                ))}
              </div>

              <button 
                onClick={addLineItem}
                className="mt-8 w-full py-4 border-2 border-green-500 border-solid rounded-2xl text-green-600 font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-green-500 hover:text-white transition-all shadow-sm active:scale-[0.99]"
              >
                <Plus size={20} /> ADD LINE ITEM
              </button>
            </div>

            <div className="grid grid-cols-12 gap-10 pt-10">
              <div className="col-span-7">
                <div className="bg-gray-50 p-8 rounded-3xl border border-gray-100 space-y-6">
                   <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
                      <Wallet size={18} className="text-green-500" />
                      <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Payment Methods</h4>
                   </div>
                   <div className="grid grid-cols-2 gap-6 text-xs">
                      {currentSettings.zelle && (
                        <div>
                          <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Zelle</p>
                          <p className="font-bold text-gray-800">{currentSettings.zelle}</p>
                        </div>
                      )}
                      {currentSettings.venmo && (
                        <div>
                          <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Venmo</p>
                          <p className="font-bold text-gray-800">{currentSettings.venmo}</p>
                        </div>
                      )}
                      {currentSettings.applePay && (
                        <div>
                          <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Apple Pay</p>
                          <p className="font-bold text-gray-800">{currentSettings.applePay}</p>
                        </div>
                      )}
                      {currentSettings.cashapp && (
                        <div>
                          <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Cash App</p>
                          <p className="font-bold text-gray-800">{currentSettings.cashapp}</p>
                        </div>
                      )}
                      {currentSettings.paypal && (
                        <div>
                          <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">PayPal</p>
                          <p className="font-bold text-gray-800">{currentSettings.paypal}</p>
                        </div>
                      )}
                      {currentSettings.bankAccount && (
                        <div>
                          <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Bank Account</p>
                          <p className="font-bold text-gray-800">{currentSettings.bankAccount}</p>
                        </div>
                      )}
                      {currentSettings.paymentInstructions && (
                        <div className="col-span-2">
                          <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Notes</p>
                          <p className="text-gray-600 italic">{currentSettings.paymentInstructions}</p>
                        </div>
                      )}
                   </div>
                </div>
              </div>

              <div className="col-span-5">
                <div className="space-y-3 bg-gray-50 p-8 rounded-3xl border border-gray-100">
                  <TotalRow label="Subtotal" value={`$${editingInvoice.subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}`} />
                  
                  <div className="flex justify-between items-center py-1 group">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Tax</span>
                      <div className="flex items-center bg-white border border-gray-200 rounded px-1.5 py-0.5 group-hover:border-green-300 transition-colors">
                          <input 
                            type="number" 
                            step="0.01"
                            className="w-10 text-[10px] font-bold text-gray-700 outline-none p-0 border-none focus:ring-0 bg-transparent text-right" 
                            value={editingInvoice.taxRate} 
                            onChange={(e) => {
                              const rate = parseFloat(e.target.value) || 0;
                              calculateTotals({ ...editingInvoice, taxRate: rate });
                            }} 
                          />
                          <span className="text-[10px] font-bold text-gray-400 ml-0.5">%</span>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-gray-700">${editingInvoice.taxAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  
                  <div className="pt-8 mt-8 border-t border-gray-200">
                    <div className="flex justify-between items-end mb-2">
                        <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest">Total (USD)</h3>
                        <p className="text-3xl font-black text-gray-900 leading-none">${editingInvoice.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                    </div>
                    <div className="flex justify-between items-end pt-4 border-t border-dashed border-gray-200">
                        <h3 className="text-[10px] font-black text-red-400 uppercase tracking-widest">Balance Due</h3>
                        <p className="text-xl font-black text-red-500">${editingInvoice.balanceDue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Invoices">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="relative flex-1 max-w-lg">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by name, address, or invoice #"
              className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 outline-none shadow-sm transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-3">
            <button className="px-8 py-3 bg-green-500 text-white rounded-xl text-sm font-bold hover:bg-green-600 flex items-center gap-2 shadow-lg shadow-green-100 transition-all active:scale-[0.98]" onClick={() => handleCreateNew()}>
              <Plus size={18} /> New Invoice
            </button>
          </div>
        </div>

        <TabBar tabs={['Active', 'Paid']} activeTab={activeTab} onTabChange={setActiveTab} />

        <div className="space-y-10">
          {Object.keys(groupedInvoices).map((month) => {
            const data = groupedInvoices[month];
            return (
              <div key={month}>
                <div className="flex justify-between items-end mb-4 border-b border-gray-200 pb-2">
                  <h2 className="text-lg font-black text-gray-800 uppercase tracking-tight">{month}</h2>
                  <p className="text-sm font-semibold text-gray-500">Total Outstanding: <span className="text-red-500 font-bold">${data.totalOutstanding.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span></p>
                </div>
                <div className="grid gap-4">
                  {data.items.sort((a,b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime()).map(inv => (
                    <Card key={inv.id} onClick={() => handleEdit(inv)} className="p-5 flex items-center justify-between hover:border-green-300 transition-all group cursor-pointer">
                      <div className="flex-1 flex items-center gap-8">
                        <div className="min-w-[200px]">
                          <h3 className="font-bold text-gray-800 text-base leading-tight">
                            {clients.find(c => c.id === inv.clientId)?.name || 'Unknown Client'}
                          </h3>
                          <p className="text-xs font-black text-gray-400 mt-1 uppercase tracking-widest">#{inv.invoiceNumber}</p>
                        </div>
                        <div className="min-w-[120px]"><StatusPill status={inv.status} /></div>
                        <div className="flex-1">
                          <p className="text-sm text-gray-500 truncate font-medium">
                            {clients.find(c => c.id === inv.clientId)?.billingAddress.line1 || ''}
                          </p>
                        </div>
                        <div className="text-right px-6">
                           <p className="font-black text-gray-900 text-xl tracking-tight">${inv.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                        </div>
                      </div>
                      <div className="px-5 py-2.5 bg-gray-50 text-gray-400 rounded-xl text-[10px] font-black uppercase tracking-widest group-hover:bg-green-500 group-hover:text-white transition-all">Details</div>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Layout>
  );
};

const MetaInput = ({ label, type = "text", value, onChange }: any) => (
  <div className="relative border-b border-gray-200 py-2.5 hover:border-green-300 transition-colors group">
    <label className="absolute -top-1 left-0 text-[8px] font-black text-gray-400 uppercase tracking-widest group-hover:text-green-500 transition-colors">{label}</label>
    <input 
      type={type} 
      className="w-full text-sm font-bold text-gray-800 focus:ring-0 border-none p-0 outline-none bg-transparent" 
      value={value} 
      onChange={e => onChange(e.target.value)} 
    />
  </div>
);

const TotalRow = ({ label, value }: { label: string, value: string }) => (
  <div className="flex justify-between items-center py-1">
    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</span>
    <span className="text-sm font-bold text-gray-700">{value}</span>
  </div>
);

export default Invoices;
