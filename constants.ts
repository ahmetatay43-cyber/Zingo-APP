
import { Client, Item, Estimate, Invoice, CompanySettings, Staff } from './types';

export const COLORS = {
  primary: '#22c55e', // green-500
  secondary: '#374151', // gray-700
  sidebar: '#1f2937', // gray-800
};

export const DEFAULT_SETTINGS: CompanySettings = {
  companyName: 'Zingo Construction Inc.',
  firstName: 'Umit',
  lastName: 'Yilmaz',
  phone: '3109978297',
  phone2: '2132655648',
  faxNumber: '',
  email: 'info@zingocontractors.com',
  website: 'www.zingocontractors.com',
  industry: 'General Contracting',
  country: 'United States',
  address: {
    line1: '564 S Ogden Dr',
    line2: '',
    city: 'Los Angeles',
    state: 'CA',
    zip: '90036'
  },
  licenseNumber: 'Lic No: 969638',
  defaultTaxRate: 0.36,
  defaultPaymentTerms: 'Due upon receipt',
  paymentTermsDays: 0,
  organizeLineItemsBySection: false,
  currency: 'USD',
  locale: 'en-US',
  invoiceFooterNote: '',
  estimateFooterNote: 'Estimate valid for 30 days.',
  zelle: 'payments@zingo.com',
  venmo: '@ZingoConstruction',
  applePay: '(310) 997-8297',
  paypal: 'billing@zingo.com',
  paymentInstructions: 'Please include the invoice number in your payment memo.',
  estimateEmailMessage: 'We are excited about the possibility of working with you.',
  invoiceEmailMessage: 'Thanks for your business!',
  notifications: {
    clientOpensEmail: true,
    emailNotDelivered: true,
    clientSignsDocument: true,
    clientViewsDocument: true
  }
};

export const SEED_CLIENTS: Client[] = [
  {
    id: 'c1',
    name: 'Magnolia Science Academy Anaheim',
    email: 'admin@magnolia.edu',
    phoneMobile: '(555) 987-6543',
    billingAddress: { line1: '412 W Carl Karcher Way', city: 'Anaheim', state: 'California', zip: '92801' },
    createdAt: new Date('2025-11-01').toISOString(),
    updatedAt: new Date('2025-11-01').toISOString(),
  }
];

export const SEED_INVOICES: Invoice[] = [
  {
    id: 'v1',
    invoiceNumber: '284',
    clientId: 'c1',
    status: 'Paid',
    issueDate: '2025-07-28',
    dueDate: '2025-07-28',
    lineItems: [
      { 
        id: 'li1', 
        name: 'Paint', 
        description: 'Paint all Interior of the building\nPaint Exterior front face of the building\nPaint playground floor lines\nPaint all interior doors with customers choice semi gloss cleanable paint.', 
        qty: 1, 
        unit: 'lump sum', 
        unitPrice: 45500, 
        taxable: true 
      },
      { 
        id: 'li2', 
        name: 'Roof Repairs', 
        description: 'Repair damaged shingles and flashing', 
        qty: 1, 
        unit: 'lump sum', 
        unitPrice: 19500, 
        taxable: true 
      },
      { 
        id: 'li3', 
        name: 'Window Blinds', 
        description: 'All interior window blinds for the school.\nTeachers lunch room not included.', 
        qty: 1, 
        unit: 'lump sum', 
        unitPrice: 8162.55, 
        taxable: true 
      }
    ],
    subtotal: 73162.55,
    taxRate: 1.08,
    taxAmount: 795.85,
    discountType: 'fixed',
    discountValue: 0,
    total: 73958.40,
    amountPaid: 73958.40,
    balanceDue: 0,
    paymentDate: '2025-08-08',
    paymentMethod: 'Bank Transfer',
    createdAt: '2025-07-28T09:00:00Z',
    updatedAt: '2025-08-08T09:00:00Z'
  }
];

export const SEED_STAFF: Staff[] = [
  {
    id: 's1',
    name: 'Marcus Miller',
    jobDescription: 'Lead Carpenter',
    hourlyRate: 45.00,
    totalHours: 160,
    email: 'marcus@zingoconstruction.com',
    phone: '(555) 123-0001',
    createdAt: new Date('2025-01-01').toISOString(),
    updatedAt: new Date('2025-01-01').toISOString(),
  }
];

export const SEED_ITEMS: Item[] = [];
export const SEED_ESTIMATES: Estimate[] = [];
