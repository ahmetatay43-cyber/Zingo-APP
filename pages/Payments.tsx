
import React, { useState, useEffect, useMemo } from 'react';
import Layout from '../components/Layout';
import { repository } from '../lib/storage';
import { Payment, Invoice, Client } from '../types';
import { Card, EmptyState } from '../components/UI';
import { Search, Plus, CreditCard, Calendar, User, Hash, X, CheckCircle2, History } from 'lucide-react';

const PaymentsPage: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  
  // Form State
  const [newPayment, setNewPayment] = useState({
    invoiceId: '',
    amount: '',
    method: 'check' as Payment['method'],
    reference: '',
    dateReceived: new Date().toISOString().split('T')[0],
    notes: ''
  });

  useEffect(() => {
    setPayments(repository.getPayments());
    setInvoices(repository.getInvoices());
    setClients(repository.getClients());
  }, []);

  const handleAddPayment = () => {
    if (!newPayment.invoiceId || !newPayment.amount) {
      alert("Please select an invoice and enter an amount.");
      return;
    }

    const amount = parseFloat(newPayment.amount);
    const invoice = invoices.find(inv => inv.id === newPayment.invoiceId);
    if (!invoice) return;

    // Create Payment
    const payment: Payment = {
      id: Math.random().toString(36).substr(2, 9),
      invoiceId: newPayment.invoiceId,
      amount: amount,
      method: newPayment.method,
      reference: newPayment.reference,
      dateReceived: newPayment.dateReceived,
      notes: newPayment.notes
    };

    // Update Invoice
    const updatedInvoices = invoices.map(inv => {
      if (inv.id === invoice.id) {
        const newPaid = inv.amountPaid + amount;
        const newBalance = Math.max(0, inv.total - newPaid);
        return {
          ...inv,
          amountPaid: newPaid,
          balanceDue: newBalance,
          status: newBalance <= 0 ? 'Paid' : inv.status,
          paymentDate: payment.dateReceived,
          paymentMethod: payment.method === 'ACH' ? 'Bank Transfer' : payment.method.charAt(0).toUpperCase() + payment.method.slice(1),
          updatedAt: new Date().toISOString()
        } as Invoice;
      }
      return inv;
    });

    const updatedPayments = [payment, ...payments];
    
    setPayments(updatedPayments);
    setInvoices(updatedInvoices);
    
    repository.savePayments(updatedPayments);
    repository.saveInvoices(updatedInvoices);
    
    setShowModal(false);
    setNewPayment({
      invoiceId: '',
      amount: '',
      method: 'check',
      reference: '',
      dateReceived: new Date().toISOString().split('T')[0],
      notes: ''
    });
  };

  const getInvoiceDetails = (invoiceId: string) => {
    const inv = invoices.find(i => i.id === invoiceId);
    if (!inv) return { number: 'Unknown', clientName: 'Unknown' };
    const client = clients.find(c => c.id === inv.clientId);
    return { number: inv.invoiceNumber, clientName: client?.name || 'Unknown' };
  };

  const filteredPayments = useMemo(() => {
    return payments.filter(p => {
      const details = getInvoiceDetails(p.invoiceId);
      return details.clientName.toLowerCase().includes(search.toLowerCase()) || 
             details.number.includes(search) ||
             p.reference?.toLowerCase().includes(search.toLowerCase());
    });
  }, [payments, search, invoices, clients]);

  return (
    <Layout title="Payments">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header Actions */}
        <div className="flex items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by client, invoice #, or reference..." 
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 outline-none shadow-sm transition-all"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="bg-green-500 hover:bg-green-600 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-sm transition-all"
          >
            <Plus size={18} /> New Payment
          </button>
        </div>

        {/* Payments List */}
        <Card className="overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                <th className="py-4 px-6">Date</th>
                <th className="py-4 px-6">Invoice</th>
                <th className="py-4 px-6">Client</th>
                <th className="py-4 px-6">Method</th>
                <th className="py-4 px-6">Reference</th>
                <th className="py-4 px-6 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredPayments.map(payment => {
                const { number, clientName } = getInvoiceDetails(payment.invoiceId);
                return (
                  <tr key={payment.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-6 text-sm text-gray-600 font-medium">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-gray-300" />
                        {payment.dateReceived}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-sm font-bold text-gray-800">#{number}</td>
                    <td className="py-4 px-6 text-sm text-gray-600">{clientName}</td>
                    <td className="py-4 px-6">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">
                        {payment.method}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-400 font-mono">
                      {payment.reference || '—'}
                    </td>
                    <td className="py-4 px-6 text-right font-bold text-green-600 text-base">
                      ${payment.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredPayments.length === 0 && (
            <div className="p-20 flex flex-col items-center justify-center text-gray-400">
              <History size={48} className="mb-4 text-gray-100" />
              <p className="text-sm font-medium">No payment records found.</p>
            </div>
          )}
        </Card>

        {/* Totals Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <Card className="p-6 bg-green-50/50 border-green-100">
             <div className="flex justify-between items-center">
               <div>
                 <p className="text-[10px] font-bold text-green-600 uppercase tracking-widest">Total Collected</p>
                 <p className="text-3xl font-black text-green-700 mt-1">
                   ${payments.reduce((sum, p) => sum + p.amount, 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                 </p>
               </div>
               <CheckCircle2 size={48} className="text-green-200" />
             </div>
           </Card>
           <Card className="p-6 bg-red-50/50 border-red-100">
             <div className="flex justify-between items-center">
               <div>
                 <p className="text-[10px] font-bold text-red-600 uppercase tracking-widest">Total Outstanding</p>
                 <p className="text-3xl font-black text-red-700 mt-1">
                   ${invoices.reduce((sum, i) => sum + i.balanceDue, 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                 </p>
               </div>
               <CreditCard size={48} className="text-red-200" />
             </div>
           </Card>
        </div>
      </div>

      {/* New Payment Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in">
          <Card className="w-full max-w-xl shadow-2xl overflow-hidden border-none">
            <div className="bg-gray-800 p-6 flex justify-between items-center text-white">
              <div className="flex items-center gap-3">
                <div className="bg-green-500 p-2 rounded-lg">
                  <Plus size={20} />
                </div>
                <h2 className="text-xl font-bold">Record New Payment</h2>
              </div>
              <button 
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-white/10 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-8 space-y-6">
              {/* Select Invoice */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center gap-1.5">
                    <Hash size={12} /> Target Invoice
                  </label>
                  <select 
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 outline-none transition-all"
                    value={newPayment.invoiceId}
                    onChange={(e) => {
                      const inv = invoices.find(i => i.id === e.target.value);
                      setNewPayment({
                        ...newPayment, 
                        invoiceId: e.target.value,
                        amount: inv ? inv.balanceDue.toString() : ''
                      });
                    }}
                  >
                    <option value="">Select Invoice...</option>
                    {invoices.filter(i => i.balanceDue > 0).map(inv => {
                      const client = clients.find(c => c.id === inv.clientId);
                      return (
                        <option key={inv.id} value={inv.id}>
                          #{inv.invoiceNumber} — {client?.name} (Bal: ${inv.balanceDue.toFixed(2)})
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center gap-1.5">
                    <CreditCard size={12} /> Payment Amount
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">$</span>
                    <input 
                      type="number" 
                      step="0.01"
                      placeholder="0.00"
                      className="w-full pl-8 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-green-500 outline-none transition-all"
                      value={newPayment.amount}
                      onChange={(e) => setNewPayment({...newPayment, amount: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              {/* Date & Method */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center gap-1.5">
                    <Calendar size={12} /> Date Received
                  </label>
                  <input 
                    type="date" 
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 outline-none transition-all"
                    value={newPayment.dateReceived}
                    onChange={(e) => setNewPayment({...newPayment, dateReceived: e.target.value})}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Payment Method</label>
                  <div className="flex gap-2">
                    {['check', 'ACH', 'card', 'cash'].map((m) => (
                      <button
                        key={m}
                        onClick={() => setNewPayment({...newPayment, method: m as any})}
                        className={`flex-1 py-3 text-[10px] font-bold uppercase rounded-xl border transition-all ${
                          newPayment.method === m 
                            ? 'bg-green-500 text-white border-green-500 shadow-md shadow-green-100' 
                            : 'bg-white text-gray-400 border-gray-200 hover:border-green-200'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Reference & Notes */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Reference (Check #, Auth Code)</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Check #1024"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 outline-none transition-all"
                    value={newPayment.reference}
                    onChange={(e) => setNewPayment({...newPayment, reference: e.target.value})}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Internal Notes</label>
                  <textarea 
                    placeholder="Optional details about this payment..."
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm h-24 focus:ring-2 focus:ring-green-500 outline-none transition-all resize-none"
                    value={newPayment.notes}
                    onChange={(e) => setNewPayment({...newPayment, notes: e.target.value})}
                  />
                </div>
              </div>

              <div className="pt-4">
                <button 
                  onClick={handleAddPayment}
                  className="w-full bg-green-500 hover:bg-green-600 text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-green-100 transition-all active:scale-[0.98]"
                >
                  Record Payment
                </button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </Layout>
  );
};

export default PaymentsPage;
