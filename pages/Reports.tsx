
import React, { useState, useEffect, useMemo } from 'react';
import Layout from '../components/Layout';
import { repository } from '../lib/storage';
import { Card, TabBar, StatusPill } from '../components/UI';
import { 
  TrendingUp, 
  CreditCard, 
  FileText, 
  Download, 
  Filter, 
  Calendar, 
  User, 
  ChevronDown, 
  Search,
  ArrowUpRight,
  ArrowDownRight,
  Clock
} from 'lucide-react';
import { Invoice, Estimate, Payment, Client } from '../types';

const Reports: React.FC = () => {
  const [activeTab, setActiveTab] = useState('Revenue');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [estimates, setEstimates] = useState<Estimate[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [clients, setClients] = useState<Client[]>([]);

  // Filters State
  const [dateRange, setDateRange] = useState('This Month');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [selectedClientId, setSelectedClientId] = useState('All Clients');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setInvoices(repository.getInvoices());
    setEstimates(repository.getEstimates());
    setPayments(repository.getPayments());
    setClients(repository.getClients());

    // Default dates for custom if needed
    const now = new Date();
    setCustomStartDate(new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]);
    setCustomEndDate(now.toISOString().split('T')[0]);
  }, []);

  // Helper to determine if a date is within selected range
  const isDateInRange = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const start = new Date();
    const end = new Date();

    if (dateRange === 'This Month') {
      start.setDate(1);
      start.setHours(0,0,0,0);
      return date >= start && date <= now;
    } else if (dateRange === 'Last Month') {
      start.setMonth(now.getMonth() - 1);
      start.setDate(1);
      start.setHours(0,0,0,0);
      end.setMonth(now.getMonth());
      end.setDate(0);
      end.setHours(23,59,59,999);
      return date >= start && date <= end;
    } else if (dateRange === 'Year to Date') {
      start.setMonth(0);
      start.setDate(1);
      start.setHours(0,0,0,0);
      return date >= start && date <= now;
    } else if (dateRange === 'Custom') {
      const s = new Date(customStartDate);
      s.setHours(0,0,0,0);
      const e = new Date(customEndDate);
      e.setHours(23,59,59,999);
      return date >= s && date <= e;
    }
    return true; // "All Time"
  };

  // Filtered Data
  const filteredPayments = useMemo(() => {
    return payments.filter(p => {
      const inv = invoices.find(i => i.id === p.invoiceId);
      const clientMatch = selectedClientId === 'All Clients' || inv?.clientId === selectedClientId;
      const rangeMatch = isDateInRange(p.dateReceived);
      const searchMatch = !searchQuery || inv?.invoiceNumber.includes(searchQuery) || 
                          clients.find(c => c.id === inv?.clientId)?.name.toLowerCase().includes(searchQuery.toLowerCase());
      return clientMatch && rangeMatch && searchMatch;
    });
  }, [payments, invoices, dateRange, customStartDate, customEndDate, selectedClientId, searchQuery]);

  const filteredInvoices = useMemo(() => {
    return invoices.filter(i => {
      const clientMatch = selectedClientId === 'All Clients' || i.clientId === selectedClientId;
      const rangeMatch = isDateInRange(i.issueDate);
      const searchMatch = !searchQuery || i.invoiceNumber.includes(searchQuery) || 
                          clients.find(c => c.id === i.clientId)?.name.toLowerCase().includes(searchQuery.toLowerCase());
      return clientMatch && rangeMatch && searchMatch;
    });
  }, [invoices, dateRange, customStartDate, customEndDate, selectedClientId, searchQuery]);

  const filteredEstimates = useMemo(() => {
    return estimates.filter(e => {
      const clientMatch = selectedClientId === 'All Clients' || e.clientId === selectedClientId;
      const rangeMatch = isDateInRange(e.issueDate);
      const searchMatch = !searchQuery || e.estimateNumber.includes(searchQuery) || 
                          clients.find(c => c.id === e.clientId)?.name.toLowerCase().includes(searchQuery.toLowerCase());
      return clientMatch && rangeMatch && searchMatch;
    });
  }, [estimates, dateRange, customStartDate, customEndDate, selectedClientId, searchQuery]);

  // Summaries
  const revenueTotal = filteredPayments.reduce((sum, p) => sum + p.amount, 0);
  const invoiceTotalVol = filteredInvoices.reduce((sum, i) => sum + i.total, 0);
  const invoiceTotalCollected = filteredInvoices.reduce((sum, i) => sum + i.amountPaid, 0);
  const invoiceTotalBalance = filteredInvoices.reduce((sum, i) => sum + i.balanceDue, 0);
  const estimateTotalVol = filteredEstimates.reduce((sum, e) => sum + e.total, 0);

  const handleExportCSV = () => {
    let rows: string[][] = [];
    let filename = `report_${activeTab.toLowerCase()}.csv`;

    if (activeTab === 'Revenue') {
      rows = [['Date', 'Invoice #', 'Client', 'Method', 'Reference', 'Amount']];
      filteredPayments.forEach(p => {
        const inv = invoices.find(i => i.id === p.invoiceId);
        const client = clients.find(c => c.id === inv?.clientId);
        rows.push([p.dateReceived, inv?.invoiceNumber || '', client?.name || '', p.method, p.reference || '', p.amount.toString()]);
      });
    } else if (activeTab === 'Invoices') {
      rows = [['Date', 'Invoice #', 'Client', 'Status', 'Total', 'Paid', 'Balance']];
      filteredInvoices.forEach(i => {
        const client = clients.find(c => c.id === i.clientId);
        rows.push([i.issueDate, i.invoiceNumber, client?.name || '', i.status, i.total.toString(), i.amountPaid.toString(), i.balanceDue.toString()]);
      });
    } else if (activeTab === 'Estimates') {
      rows = [['Date', 'Estimate #', 'Client', 'Status', 'Total']];
      filteredEstimates.forEach(e => {
        const client = clients.find(c => c.id === e.clientId);
        rows.push([e.issueDate, e.estimateNumber, client?.name || '', e.status, e.total.toString()]);
      });
    }

    const csvContent = "data:text/csv;charset=utf-8," + rows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Layout title="Reports">
      <div className="max-w-6xl mx-auto space-y-6 pb-20">
        
        {/* Filter Bar */}
        <Card className="p-5 flex flex-wrap items-center gap-4 no-print border-none shadow-sm bg-white/80 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <Calendar size={18} className="text-gray-400" />
            <select 
              className="bg-gray-100 border-none rounded-xl px-4 py-2 text-sm font-bold text-gray-700 outline-none focus:ring-2 focus:ring-green-500"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
            >
              <option>This Month</option>
              <option>Last Month</option>
              <option>Year to Date</option>
              <option>All Time</option>
              <option>Custom</option>
            </select>
          </div>

          {dateRange === 'Custom' && (
            <div className="flex items-center gap-2 animate-in slide-in-from-left-2 duration-200">
              <input type="date" className="bg-gray-100 border-none rounded-xl px-4 py-2 text-sm font-medium outline-none" value={customStartDate} onChange={e => setCustomStartDate(e.target.value)} />
              <span className="text-gray-300">to</span>
              <input type="date" className="bg-gray-100 border-none rounded-xl px-4 py-2 text-sm font-medium outline-none" value={customEndDate} onChange={e => setCustomEndDate(e.target.value)} />
            </div>
          )}

          <div className="flex items-center gap-2 ml-auto">
            <User size={18} className="text-gray-400" />
            <select 
              className="bg-gray-100 border-none rounded-xl px-4 py-2 text-sm font-bold text-gray-700 outline-none focus:ring-2 focus:ring-green-500 min-w-[200px]"
              value={selectedClientId}
              onChange={(e) => setSelectedClientId(e.target.value)}
            >
              <option>All Clients</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div className="h-8 w-px bg-gray-200 mx-2"></div>

          <button 
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition-all shadow-sm"
          >
            <Download size={16} /> Export CSV
          </button>
        </Card>

        {/* Tab Selection */}
        <TabBar 
          tabs={['Revenue', 'Invoices', 'Estimates']} 
          activeTab={activeTab} 
          onTabChange={setActiveTab} 
        />

        {/* Report Content */}
        {activeTab === 'Revenue' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <SummaryCard title="Total Revenue" value={`$${revenueTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}`} icon={CreditCard} color="bg-green-500" />
              <SummaryCard title="Payments Count" value={filteredPayments.length.toString()} icon={FileText} color="bg-blue-500" />
              <SummaryCard title="Avg Payment" value={`$${(filteredPayments.length ? revenueTotal / filteredPayments.length : 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`} icon={TrendingUp} color="bg-purple-500" />
            </div>

            <Card className="overflow-hidden border-none shadow-sm">
              <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-white">
                <h3 className="font-black text-gray-800 uppercase tracking-widest text-xs">Revenue Details</h3>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={14} />
                  <input 
                    type="text" 
                    placeholder="Search by invoice or client..." 
                    className="pl-9 pr-4 py-1.5 bg-gray-50 border border-gray-100 rounded-full text-xs focus:ring-2 focus:ring-green-500 outline-none w-64"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              <table className="w-full text-left">
                <thead className="bg-gray-50/50 border-b border-gray-100 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  <tr>
                    <th className="py-4 px-6">Date</th>
                    <th className="py-4 px-6">Invoice #</th>
                    <th className="py-4 px-6">Client</th>
                    <th className="py-4 px-6">Method</th>
                    <th className="py-4 px-6 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 bg-white">
                  {filteredPayments.map(p => {
                    const inv = invoices.find(i => i.id === p.invoiceId);
                    const client = clients.find(c => c.id === inv?.clientId);
                    return (
                      <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                        <td className="py-4 px-6 text-sm text-gray-600 font-medium">{p.dateReceived}</td>
                        <td className="py-4 px-6 text-sm font-black text-gray-800">#{inv?.invoiceNumber || '—'}</td>
                        <td className="py-4 px-6 text-sm text-gray-500">{client?.name || '—'}</td>
                        <td className="py-4 px-6">
                          <span className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded-md text-[10px] font-black uppercase tracking-wider">{p.method}</span>
                        </td>
                        <td className="py-4 px-6 text-sm font-black text-green-600 text-right">${p.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filteredPayments.length === 0 && <EmptyReportState message="No revenue recorded for the selected period." />}
            </Card>
          </div>
        )}

        {activeTab === 'Invoices' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <SummaryCard title="Total Volume" value={`$${invoiceTotalVol.toLocaleString(undefined, { minimumFractionDigits: 2 })}`} icon={FileText} color="bg-gray-800" />
              <SummaryCard title="Collected" value={`$${invoiceTotalCollected.toLocaleString(undefined, { minimumFractionDigits: 2 })}`} icon={CheckCircle2} color="bg-green-500" />
              <SummaryCard title="Balance Due" value={`$${invoiceTotalBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}`} icon={ArrowUpRight} color="bg-red-500" />
              <SummaryCard title="Unpaid Count" value={filteredInvoices.filter(i => i.balanceDue > 0).length.toString()} icon={Clock} color="bg-yellow-500" />
            </div>

            <Card className="overflow-hidden border-none shadow-sm">
              <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-white">
                <h3 className="font-black text-gray-800 uppercase tracking-widest text-xs">Invoice Performance</h3>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={14} />
                  <input 
                    type="text" 
                    placeholder="Search invoice or client..." 
                    className="pl-9 pr-4 py-1.5 bg-gray-50 border border-gray-100 rounded-full text-xs focus:ring-2 focus:ring-green-500 outline-none w-64"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              <table className="w-full text-left">
                <thead className="bg-gray-50/50 border-b border-gray-100 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  <tr>
                    <th className="py-4 px-6">Date</th>
                    <th className="py-4 px-6">Invoice #</th>
                    <th className="py-4 px-6">Client</th>
                    <th className="py-4 px-6">Status</th>
                    <th className="py-4 px-6 text-right">Total</th>
                    <th className="py-4 px-6 text-right">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 bg-white">
                  {filteredInvoices.map(i => {
                    const client = clients.find(c => c.id === i.clientId);
                    return (
                      <tr key={i.id} className="hover:bg-gray-50 transition-colors">
                        <td className="py-4 px-6 text-sm text-gray-600 font-medium">{i.issueDate}</td>
                        <td className="py-4 px-6 text-sm font-black text-gray-800">#{i.invoiceNumber}</td>
                        <td className="py-4 px-6 text-sm text-gray-500">{client?.name || '—'}</td>
                        <td className="py-4 px-6"><StatusPill status={i.status} /></td>
                        <td className="py-4 px-6 text-sm font-black text-gray-800 text-right">${i.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                        <td className="py-4 px-6 text-sm font-black text-red-500 text-right">${i.balanceDue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filteredInvoices.length === 0 && <EmptyReportState message="No invoices found for the selected criteria." />}
            </Card>
          </div>
        )}

        {activeTab === 'Estimates' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <SummaryCard title="Estimate Volume" value={`$${estimateTotalVol.toLocaleString(undefined, { minimumFractionDigits: 2 })}`} icon={FileText} color="bg-blue-600" />
              <SummaryCard title="Approved Rate" value={`${filteredEstimates.length ? (filteredEstimates.filter(e => e.status === 'Approved').length / filteredEstimates.length * 100).toFixed(1) : 0}%`} icon={TrendingUp} color="bg-green-500" />
              <SummaryCard title="Total Estimates" value={filteredEstimates.length.toString()} icon={ArrowUpRight} color="bg-gray-500" />
            </div>

            <Card className="overflow-hidden border-none shadow-sm">
              <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-white">
                <h3 className="font-black text-gray-800 uppercase tracking-widest text-xs">Estimate Tracking</h3>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={14} />
                  <input 
                    type="text" 
                    placeholder="Search estimate or client..." 
                    className="pl-9 pr-4 py-1.5 bg-gray-50 border border-gray-100 rounded-full text-xs focus:ring-2 focus:ring-green-500 outline-none w-64"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              <table className="w-full text-left">
                <thead className="bg-gray-50/50 border-b border-gray-100 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  <tr>
                    <th className="py-4 px-6">Date</th>
                    <th className="py-4 px-6">Estimate #</th>
                    <th className="py-4 px-6">Client</th>
                    <th className="py-4 px-6">Status</th>
                    <th className="py-4 px-6 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 bg-white">
                  {filteredEstimates.map(e => {
                    const client = clients.find(c => c.id === e.clientId);
                    return (
                      <tr key={e.id} className="hover:bg-gray-50 transition-colors">
                        <td className="py-4 px-6 text-sm text-gray-600 font-medium">{e.issueDate}</td>
                        <td className="py-4 px-6 text-sm font-black text-gray-800">#{e.estimateNumber}</td>
                        <td className="py-4 px-6 text-sm text-gray-500">{client?.name || '—'}</td>
                        <td className="py-4 px-6"><StatusPill status={e.status} /></td>
                        <td className="py-4 px-6 text-sm font-black text-gray-800 text-right">${e.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filteredEstimates.length === 0 && <EmptyReportState message="No estimates found for the selected criteria." />}
            </Card>
          </div>
        )}
      </div>
    </Layout>
  );
};

const SummaryCard = ({ title, value, icon: Icon, color }: any) => (
  <Card className="p-6 flex items-center gap-6 border-none shadow-sm transition-transform hover:scale-[1.02] cursor-default bg-white">
    <div className={`${color} p-4 rounded-3xl text-white shadow-lg`}>
      <Icon size={24} />
    </div>
    <div>
      <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{title}</h4>
      <p className="text-2xl font-black text-gray-800 mt-1">{value}</p>
    </div>
  </Card>
);

const EmptyReportState = ({ message }: { message: string }) => (
  <div className="py-20 flex flex-col items-center justify-center text-gray-300">
    <div className="bg-gray-50 p-6 rounded-full mb-4">
      <Filter size={48} className="opacity-20" />
    </div>
    <p className="text-sm font-bold uppercase tracking-widest opacity-50">{message}</p>
  </div>
);

const CheckCircle2 = (props: any) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"></path><path d="m9 12 2 2 4-4"></path></svg>
);

export default Reports;
