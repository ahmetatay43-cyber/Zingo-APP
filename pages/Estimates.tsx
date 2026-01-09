
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Layout from '../components/Layout';
import { repository } from '../lib/storage';
import { Estimate, Client, LineItem, FileAsset } from '../types';
import { Card, StatusPill, TabBar } from '../components/UI';
import { 
  Search, Plus, Edit, FileText, Mail, X, UserPlus, 
  Trash2, Camera, Paperclip, ChevronDown, Check, 
  TrendingUp, CreditCard, Download, 
  ThumbsUp, ThumbsDown, Send, File, Image as ImageIcon,
  PenTool
} from 'lucide-react';
import { generateDocumentPDF } from '../lib/pdf';
import SignaturePad from '../components/SignaturePad';

const Estimates: React.FC = () => {
  const [estimates, setEstimates] = useState<Estimate[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [activeTab, setActiveTab] = useState('Pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSigning, setIsSigning] = useState<'client' | 'me' | null>(null);
  
  const location = useLocation();
  const photoInputRef = useRef<HTMLInputElement>(null);
  
  // Editor State
  const [editingEstimate, setEditingEstimate] = useState<Estimate | null>(null);
  const [isNew, setIsNew] = useState(false);

  useEffect(() => {
    const e = repository.getEstimates();
    const c = repository.getClients();
    setEstimates(e);
    setClients(c);

    if (location.state?.triggerNew) {
      handleCreateNew(location.state.clientId);
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  const handleCreateNew = (preselectedClientId?: string) => {
    const currentSettings = repository.getSettings();
    const nextNum = (estimates.length + 424).toString();
    const newEst: Estimate = {
      id: Math.random().toString(36).substr(2, 9),
      estimateNumber: nextNum,
      clientId: preselectedClientId || clients[0]?.id || '',
      status: 'Draft',
      issueDate: new Date().toISOString().split('T')[0],
      validUntil: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0],
      poNumber: '',
      lineItems: [],
      subtotal: 0,
      markupTotal: 0,
      taxRate: currentSettings.defaultTaxRate,
      taxAmount: 0,
      discountType: 'fixed',
      discountValue: 0,
      total: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      photos: [],
      attachments: [],
      showClientSignature: true,
      showMySignature: true
    };
    setEditingEstimate(newEst);
    setIsNew(true);
  };

  const handleEdit = (est: Estimate) => {
    setEditingEstimate({ ...est });
    setIsNew(false);
  };

  const handleSave = () => {
    if (!editingEstimate) return;
    const updatedEstimate = { ...editingEstimate, updatedAt: new Date().toISOString() };
    const updatedList = isNew 
      ? [updatedEstimate, ...estimates]
      : estimates.map(e => e.id === updatedEstimate.id ? updatedEstimate : e);
    
    setEstimates(updatedList);
    repository.saveEstimates(updatedList);
    setEditingEstimate(null);
  };

  const addLineItem = () => {
    if (!editingEstimate) return;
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
    const updated = { ...editingEstimate, lineItems: [...editingEstimate.lineItems, newItem] };
    calculateTotals(updated);
  };

  const removeLineItem = (id: string) => {
    if (!editingEstimate) return;
    const updated = { ...editingEstimate, lineItems: editingEstimate.lineItems.filter(li => li.id !== id) };
    calculateTotals(updated);
  };

  const updateLineItem = (id: string, updates: Partial<LineItem>) => {
    if (!editingEstimate) return;
    const updatedLineItems = editingEstimate.lineItems.map(li => li.id === id ? { ...li, ...updates } : li);
    const updatedEst = { ...editingEstimate, lineItems: updatedLineItems };
    calculateTotals(updatedEst);
  };

  const calculateTotals = (est: Estimate) => {
    const subtotal = est.lineItems.reduce((sum, li) => sum + (li.qty * li.unitPrice), 0);
    const markupTotal = est.lineItems.reduce((sum, li) => sum + (li.markup || 0), 0);
    const taxAmount = (subtotal + markupTotal) * (est.taxRate / 100);
    const total = subtotal + markupTotal + taxAmount - est.discountValue;
    
    setEditingEstimate({
      ...est,
      subtotal,
      markupTotal,
      taxAmount,
      total
    });
  };

  const handleDownloadPDF = async () => {
    if (!editingEstimate) return;
    const client = clients.find(c => c.id === editingEstimate.clientId);
    if (!client) return alert("Select a client first.");
    const currentSettings = repository.getSettings();
    await generateDocumentPDF(editingEstimate, client, currentSettings, 'ESTIMATE');
  };

  const handleStatusAction = (status: Estimate['status']) => {
    if (!editingEstimate) return;
    const updatedEstimate = { 
      ...editingEstimate, 
      status, 
      updatedAt: new Date().toISOString()
    };
    
    if (status === 'Sent') {
      updatedEstimate.lastSentAt = new Date().toISOString();
    }
    
    const updatedList = isNew 
      ? [updatedEstimate, ...estimates]
      : estimates.map(e => e.id === updatedEstimate.id ? updatedEstimate : e);
    
    setEstimates(updatedList);
    repository.saveEstimates(updatedList);
    setEditingEstimate(null);
    alert(`Estimate status updated to '${status}' and saved.`);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'photo' | 'attachment') => {
    const file = e.target.files?.[0];
    if (!file || !editingEstimate) return;

    const reader = new FileReader();
    reader.onload = () => {
      const asset: FileAsset = {
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        data: reader.result as string,
        mimeType: file.type
      };

      if (type === 'photo') {
        setEditingEstimate({
          ...editingEstimate,
          photos: [...(editingEstimate.photos || []), asset]
        });
      } else {
        setEditingEstimate({
          ...editingEstimate,
          attachments: [...(editingEstimate.attachments || []), asset]
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const removeAsset = (id: string, type: 'photo' | 'attachment') => {
    if (!editingEstimate) return;
    if (type === 'photo') {
      setEditingEstimate({
        ...editingEstimate,
        photos: editingEstimate.photos?.filter(p => p.id !== id)
      });
    } else {
      setEditingEstimate({
        ...editingEstimate,
        attachments: editingEstimate.attachments?.filter(a => a.id !== id)
      });
    }
  };

  const onSignatureSave = (signatureDataUrl: string) => {
    if (editingEstimate) {
      if (isSigning === 'client') {
        setEditingEstimate({ ...editingEstimate, clientSignature: signatureDataUrl });
      } else {
        setEditingEstimate({ ...editingEstimate, mySignature: signatureDataUrl });
      }
    }
    setIsSigning(null);
  };

  const filteredEstimates = useMemo(() => {
    return estimates.filter(est => {
      const client = clients.find(c => c.id === est.clientId);
      const clientName = client?.name || 'Unknown';
      const matchSearch = est.estimateNumber.includes(searchQuery) || clientName.toLowerCase().includes(searchQuery.toLowerCase());
      const isPending = est.status === 'Draft' || est.status === 'Sent';
      const isApproved = est.status === 'Approved';
      const isDeclined = est.status === 'Declined';
      if (activeTab === 'Pending') return matchSearch && isPending;
      if (activeTab === 'Approved') return matchSearch && isApproved;
      if (activeTab === 'Declined') return matchSearch && isDeclined;
      return matchSearch;
    });
  }, [estimates, activeTab, searchQuery, clients]);

  const groupedEstimates = useMemo(() => {
    const groups: Record<string, { total: number, items: Estimate[] }> = {};
    filteredEstimates.forEach(est => {
      const date = new Date(est.issueDate);
      const monthStr = date.toLocaleString('default', { month: 'long', year: 'numeric' });
      if (!groups[monthStr]) groups[monthStr] = { total: 0, items: [] };
      groups[monthStr].items.push(est);
      groups[monthStr].total += est.total;
    });
    return groups;
  }, [filteredEstimates]);

  if (editingEstimate) {
    const selectedClient = clients.find(c => c.id === editingEstimate.clientId);
    const currentSettings = repository.getSettings();
    return (
      <Layout title={isNew ? "New Estimate" : "Edit Estimate"}>
        {/* Signature Pad Modal Overlay */}
        {isSigning && (
          <SignaturePad 
            title={isSigning === 'client' ? "Capture Client Signature" : "Capture My Signature"}
            onSave={onSignatureSave}
            onCancel={() => setIsSigning(null)}
          />
        )}

        <div className="max-w-5xl mx-auto space-y-6 mb-20">
          <div className="bg-gray-50 px-8 py-4 border border-gray-100 rounded-2xl flex justify-between items-center no-print shadow-sm">
            <button 
              onClick={() => { if(window.confirm("Discard changes?")) setEditingEstimate(null); }} 
              className="text-gray-400 hover:text-gray-800 font-black text-xs uppercase tracking-widest transition-colors"
            >
              BACK TO LIST
            </button>
            <div className="flex gap-4">
              <button onClick={handleDownloadPDF} className="p-3 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors" title="Download PDF"><Download size={20} className="text-gray-500" /></button>
              <div className="w-px h-10 bg-gray-100 mx-2"></div>
              <button onClick={() => handleStatusAction('Sent')} className="bg-blue-500 text-white px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-blue-600 transition-all shadow-sm">
                <Send size={18} /> SEND
              </button>
              <button onClick={() => handleStatusAction('Approved')} className="bg-green-100 text-green-700 px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-green-200 transition-all">
                <ThumbsUp size={18} /> APPROVE
              </button>
              <button onClick={handleSave} className="bg-green-500 text-white px-12 py-3 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-green-100 hover:bg-green-600 transition-all">
                SAVE
              </button>
            </div>
          </div>

          <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100 p-10 space-y-12">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-6">
                {currentSettings.logoImage ? (
                  <img src={currentSettings.logoImage} className="h-24 object-contain" alt="Logo" />
                ) : (
                  <div className="w-24 h-24 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center group hover:border-green-300 transition-colors">
                    <TrendingUp size={32} className="text-gray-200 group-hover:text-green-200" />
                  </div>
                )}
                <div>
                    <h2 className="font-black text-gray-800 text-3xl uppercase tracking-tighter leading-none">{currentSettings.companyName}</h2>
                    <div className="mt-4 text-xs text-gray-400 space-y-0.5">
                        <p>{currentSettings.address.line1}, {currentSettings.address.city}</p>
                        <p>{currentSettings.phone} • {currentSettings.email}</p>
                    </div>
                </div>
              </div>

              <div className="w-80 space-y-4">
                <div className="bg-white border-2 border-green-500/20 border-dashed rounded-xl p-4 flex flex-col items-center justify-center gap-2 hover:bg-green-50/50 cursor-pointer transition-colors group relative overflow-hidden min-h-[100px]">
                  {selectedClient?.logoImage ? (
                    <img src={selectedClient.logoImage} className="w-12 h-12 object-contain mb-1" alt="Client Logo" />
                  ) : (
                    <UserPlus className="text-green-500" size={24} />
                  )}
                  <select 
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    value={editingEstimate.clientId}
                    onChange={(e) => setEditingEstimate({...editingEstimate, clientId: e.target.value})}
                  >
                    <option value="">Select Client</option>
                    {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  <span className="text-green-600 font-bold text-center text-xs uppercase tracking-widest">{selectedClient ? selectedClient.name : 'Select Client'}</span>
                </div>

                <div className="space-y-2 pt-4">
                  <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2">
                    <span className="text-[10px] font-bold text-gray-400 uppercase w-24">Estimate #</span>
                    <input type="text" className="flex-1 text-sm font-bold focus:ring-0 border-none p-0 outline-none" value={editingEstimate.estimateNumber} onChange={(e) => setEditingEstimate({...editingEstimate, estimateNumber: e.target.value})} />
                  </div>
                  <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2">
                    <span className="text-[10px] font-bold text-gray-400 uppercase w-24">Date</span>
                    <input type="date" className="flex-1 text-sm focus:ring-0 border-none p-0 outline-none" value={editingEstimate.issueDate} onChange={(e) => setEditingEstimate({...editingEstimate, issueDate: e.target.value})} />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className="grid grid-cols-12 gap-4 pb-4 border-b-2 border-gray-800 text-[10px] font-black text-gray-800 uppercase tracking-widest px-2">
                <div className="col-span-6">Description</div>
                <div className="col-span-1 text-right">Rate</div>
                <div className="col-span-1 text-right">Markup</div>
                <div className="col-span-1 text-center">Qty</div>
                <div className="col-span-3 text-right">Total</div>
              </div>
              <div className="divide-y divide-gray-50">
                {editingEstimate.lineItems.map((li) => (
                  <div key={li.id} className="grid grid-cols-12 gap-3 py-4 group items-start px-2 hover:bg-gray-50/50 transition-colors">
                    <div className="col-span-6 bg-white border border-gray-200 rounded-xl p-4 shadow-sm focus-within:ring-2 focus-within:ring-green-500/20 focus-within:border-green-500 transition-all">
                      <input type="text" placeholder="Item name" className="w-full text-sm font-bold focus:ring-0 border-none p-0 outline-none bg-transparent" value={li.name} onChange={(e) => updateLineItem(li.id, { name: e.target.value })} />
                      <textarea placeholder="Detailed description..." className="w-full text-xs text-gray-500 mt-1 focus:ring-0 border-none p-0 outline-none bg-transparent resize-none h-12" value={li.description} onChange={(e) => updateLineItem(li.id, { description: e.target.value })} />
                    </div>
                    <div className="col-span-1 bg-white border border-gray-200 rounded-xl p-4 shadow-sm focus-within:ring-2 focus-within:ring-green-500/20 focus-within:border-green-500 transition-all">
                      <input type="number" className="w-full text-sm text-right focus:ring-0 border-none p-0 outline-none bg-transparent" value={li.unitPrice || ''} onChange={(e) => updateLineItem(li.id, { unitPrice: parseFloat(e.target.value) || 0 })} />
                    </div>
                    <div className="col-span-1 bg-white border border-gray-200 rounded-xl p-4 shadow-sm focus-within:ring-2 focus-within:ring-green-500/20 focus-within:border-green-500 transition-all">
                      <input type="number" className="w-full text-sm text-right focus:ring-0 border-none p-0 outline-none bg-transparent text-gray-400" value={li.markup || ''} placeholder="0" onChange={(e) => updateLineItem(li.id, { markup: parseFloat(e.target.value) || 0 })} />
                    </div>
                    <div className="col-span-1 bg-white border border-gray-200 rounded-xl p-4 shadow-sm focus-within:ring-2 focus-within:ring-green-500/20 focus-within:border-green-500 transition-all">
                      <input type="number" className="w-full text-sm text-center focus:ring-0 border-none p-0 outline-none bg-transparent" value={li.qty} onChange={(e) => updateLineItem(li.id, { qty: parseFloat(e.target.value) || 0 })} />
                    </div>
                    <div className="col-span-3 flex items-center justify-end gap-3">
                      <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 shadow-sm text-right flex-1">
                        <span className="text-base font-black text-gray-900">${((li.qty * li.unitPrice) + (li.markup || 0)).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                      </div>
                      <button onClick={() => removeLineItem(li.id)} className="text-red-300 hover:text-red-500 transition-all no-print shrink-0"><Trash2 size={16} /></button>
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={addLineItem} className="mt-6 w-full py-4 border-2 border-dashed border-gray-100 rounded-xl text-green-500 font-bold flex items-center justify-center gap-2 hover:bg-green-50/50 transition-colors no-print">
                <Plus size={20} /> ADD LINE ITEM
              </button>
            </div>

            <div className="grid grid-cols-12 gap-12">
              <div className="col-span-7 space-y-8">
                <div className="space-y-3">
                  <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex justify-between items-center">
                    Photos 
                    <button onClick={() => photoInputRef.current?.click()} className="text-green-500 hover:underline">Add Photo</button>
                  </h4>
                  <input type="file" ref={photoInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'photo')} />
                  <div className="grid grid-cols-4 gap-2">
                    {editingEstimate.photos?.map(p => (
                      <div key={p.id} className="relative aspect-square bg-gray-50 rounded-lg overflow-hidden border border-gray-100 group">
                        <img src={p.data} className="w-full h-full object-cover" alt="Estimate photo" />
                        <button onClick={() => removeAsset(p.id, 'photo')} className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={10}/></button>
                      </div>
                    ))}
                    <button onClick={() => photoInputRef.current?.click()} className="aspect-square border-2 border-dashed border-gray-100 rounded-lg flex flex-col items-center justify-center text-gray-300 hover:bg-gray-50 transition-colors">
                      <Camera size={20} />
                    </button>
                  </div>
                </div>

                {/* Real Signature Section */}
                <div className="grid grid-cols-2 gap-6">
                  {/* Client Signature */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Client Signature</h4>
                      <div className={`w-10 h-5 rounded-full p-0.5 cursor-pointer transition-colors ${editingEstimate.showClientSignature ? 'bg-green-500' : 'bg-gray-200'}`} onClick={() => setEditingEstimate({...editingEstimate, showClientSignature: !editingEstimate.showClientSignature})}>
                        <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${editingEstimate.showClientSignature ? 'translate-x-5' : 'translate-x-0'}`}></div>
                      </div>
                    </div>
                    {editingEstimate.showClientSignature && (
                      <div className="relative border-2 border-dashed border-gray-200 rounded-xl h-32 flex items-center justify-center cursor-pointer hover:bg-gray-50 group overflow-hidden transition-all bg-white shadow-sm" onClick={() => setIsSigning('client')}>
                        {editingEstimate.clientSignature ? (
                          <div className="relative w-full h-full flex items-center justify-center">
                            <img src={editingEstimate.clientSignature} className="max-h-full object-contain p-4" alt="Client signature" />
                            <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <PenTool className="text-gray-400" size={24} />
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-2 text-gray-300 group-hover:text-green-500">
                             <PenTool size={32} />
                             <span className="text-[10px] font-bold uppercase tracking-widest">Click to sign</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* My Signature */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">My Signature</h4>
                      <div className={`w-10 h-5 rounded-full p-0.5 cursor-pointer transition-colors ${editingEstimate.showMySignature ? 'bg-green-500' : 'bg-gray-200'}`} onClick={() => setEditingEstimate({...editingEstimate, showMySignature: !editingEstimate.showMySignature})}>
                        <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${editingEstimate.showMySignature ? 'translate-x-5' : 'translate-x-0'}`}></div>
                      </div>
                    </div>
                    {editingEstimate.showMySignature && (
                      <div className="relative border-2 border-dashed border-gray-200 rounded-xl h-32 flex items-center justify-center cursor-pointer hover:bg-gray-50 group overflow-hidden transition-all bg-white shadow-sm" onClick={() => setIsSigning('me')}>
                        {editingEstimate.mySignature ? (
                          <div className="relative w-full h-full flex items-center justify-center">
                            <img src={editingEstimate.mySignature} className="max-h-full object-contain p-4" alt="My signature" />
                            <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <PenTool className="text-gray-400" size={24} />
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-2 text-gray-300 group-hover:text-green-500">
                             <PenTool size={32} />
                             <span className="text-[10px] font-bold uppercase tracking-widest">Click to sign</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-span-5 space-y-2 text-sm">
                <div className="w-full space-y-3 bg-gray-50 p-8 rounded-3xl border border-gray-100">
                  <div className="flex justify-between py-2 text-gray-500">
                    <span className="text-[10px] font-black uppercase tracking-widest">Subtotal</span>
                    <span className="font-bold">${editingEstimate.subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  
                  <div className="flex justify-between items-center py-2 text-gray-500 group">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-widest">Tax</span>
                      <div className="flex items-center bg-white border border-gray-200 rounded px-1.5 py-0.5 group-hover:border-green-300 transition-colors">
                          <input 
                            type="number" 
                            step="0.01"
                            className="w-10 text-[10px] font-bold text-gray-700 outline-none p-0 border-none focus:ring-0 bg-transparent text-right" 
                            value={editingEstimate.taxRate} 
                            onChange={(e) => {
                              const rate = parseFloat(e.target.value) || 0;
                              calculateTotals({ ...editingEstimate, taxRate: rate });
                            }} 
                          />
                          <span className="text-[10px] font-bold text-gray-400 ml-0.5">%</span>
                      </div>
                    </div>
                    <span className="font-bold">${editingEstimate.taxAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>

                  <div className="flex justify-between py-2 text-gray-500 items-center">
                    <span className="text-[10px] font-black uppercase tracking-widest">Discount</span>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-400 font-bold">$</span>
                      <input type="number" className="w-20 bg-transparent border-b border-gray-100 text-right focus:ring-0 outline-none font-bold" value={editingEstimate.discountValue || 0} onChange={(e) => calculateTotals({ ...editingEstimate, discountValue: parseFloat(e.target.value) || 0 })} />
                    </div>
                  </div>
                  
                  <div className="pt-6 mt-6 border-t border-gray-200">
                    <div className="flex justify-between items-end">
                      <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest">Total (USD)</h3>
                      <p className="text-3xl font-black text-gray-900 leading-none">${editingEstimate.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Estimates">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="relative flex-1 max-w-lg">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input type="text" placeholder="Search by name, address, or estimate #" className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 outline-none shadow-sm transition-all" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
          <div className="flex gap-3">
            <button className="px-8 py-3 bg-green-500 text-white rounded-xl text-sm font-bold hover:bg-green-600 flex items-center gap-2 shadow-lg shadow-green-100 transition-all active:scale-[0.98]" onClick={() => handleCreateNew()}>
              <Plus size={18} /> New Estimate
            </button>
          </div>
        </div>
        <TabBar tabs={['Pending', 'Approved', 'Declined']} activeTab={activeTab} onTabChange={setActiveTab} />
        <div className="space-y-10">
          {Object.keys(groupedEstimates).map((month) => {
            const data = groupedEstimates[month];
            return (
              <div key={month}>
                <div className="flex justify-between items-end mb-4 border-b border-gray-200 pb-2">
                  <h2 className="text-lg font-black text-gray-800 uppercase tracking-tight">{month}</h2>
                  <p className="text-sm font-semibold text-gray-500">Total: <span className="text-gray-900">${data.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span></p>
                </div>
                <div className="grid gap-3">
                  {data.items.sort((a,b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime()).map(est => (
                    <Card key={est.id} onClick={() => handleEdit(est)} className="p-5 flex items-center justify-between hover:border-green-300 transition-all group cursor-pointer">
                      <div className="flex-1 flex items-center gap-8">
                        <div className="min-w-[200px]">
                          <h3 className="font-bold text-gray-800 text-base leading-tight">
                            {clients.find(c => c.id === est.clientId)?.name || 'Unknown Client'}
                          </h3>
                          <p className="text-xs font-black text-gray-400 mt-1 uppercase tracking-widest">#{est.estimateNumber}</p>
                        </div>
                        <div className="min-w-[120px]"><StatusPill status={est.status} /></div>
                        <div className="flex-1">
                          <p className="text-sm text-gray-500 truncate font-medium">
                            {clients.find(c => c.id === est.clientId)?.billingAddress.line1 || ''}
                          </p>
                          {est.lastSentAt && (
                            <div className="flex items-center gap-1.5 mt-1 text-[10px] text-blue-500 font-bold uppercase tracking-wider"><Mail size={12} /> Email Sent</div>
                          )}
                        </div>
                        <div className="text-right px-6">
                           <p className="font-black text-gray-900 text-xl tracking-tight">${est.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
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

export default Estimates;
