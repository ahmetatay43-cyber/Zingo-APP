
import React from 'react';
import { Package } from 'lucide-react';
import { EstimateStatus, InvoiceStatus } from '../types';

export const StatusPill = ({ status }: { status: EstimateStatus | InvoiceStatus }) => {
  const getStyles = () => {
    switch (status) {
      case 'Draft': return 'bg-gray-100 text-gray-500 border-gray-200';
      case 'Sent': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'Approved': return 'bg-green-50 text-green-600 border-green-100';
      case 'Paid': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'Declined': return 'bg-rose-50 text-rose-600 border-rose-100';
      case 'Overdue': return 'bg-red-50 text-red-600 border-red-200 font-black ring-2 ring-red-100';
      default: return 'bg-gray-50 text-gray-400 border-gray-100';
    }
  };

  return (
    <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-[0.15em] border ${getStyles()}`}>
      {status}
    </span>
  );
};

export const Card: React.FC<{ children?: React.ReactNode, className?: string, onClick?: () => void }> = ({ children, className = '', onClick }) => (
  <div 
    className={`bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100/50 overflow-hidden transition-all duration-300 ${onClick ? 'cursor-pointer hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] hover:-translate-y-1 active:scale-[0.99]' : ''} ${className}`}
    onClick={onClick}
  >
    {children}
  </div>
);

export const TabBar = ({ tabs, activeTab, onTabChange }: { tabs: string[], activeTab: string, onTabChange: (t: string) => void }) => (
  <div className="flex gap-2 mb-8 bg-gray-200/30 p-1.5 rounded-2xl w-fit">
    {tabs.map(tab => (
      <button
        key={tab}
        onClick={() => onTabChange(tab)}
        className={`px-8 py-2.5 text-[10px] font-black tracking-[0.2em] transition-all rounded-xl uppercase ${
          activeTab === tab 
            ? 'bg-white text-green-600 shadow-sm ring-1 ring-gray-100' 
            : 'text-gray-400 hover:text-gray-600'
        }`}
      >
        {tab}
      </button>
    ))}
  </div>
);

export const EmptyState = ({ message }: { message: string }) => (
  <div className="py-32 text-center flex flex-col items-center justify-center bg-white/40 rounded-3xl border-2 border-dashed border-gray-200">
    <div className="w-24 h-24 bg-gray-100/50 rounded-full flex items-center justify-center mb-6 text-gray-300 border border-gray-100">
      <Package size={40} />
    </div>
    <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">{message}</p>
  </div>
);
