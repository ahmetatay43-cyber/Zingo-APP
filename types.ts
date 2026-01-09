
export type UnitType = 'each' | 'hour' | 'sqft' | 'day' | 'lump sum';

export interface Address {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  zip: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phoneMobile: string;
  phoneOther?: string;
  billingAddress: Address;
  privateNotes?: string;
  createdAt: string;
  updatedAt: string;
  logoImage?: string; // base64 logo for the client
}

export interface Staff {
  id: string;
  name: string;
  jobDescription: string;
  hourlyRate: number;
  totalHours: number;
  email: string;
  phone: string;
  createdAt: string;
  updatedAt: string;
}

export interface TimeEntry {
  id: string;
  staffId: string;
  date: string;
  hours: number;
  description: string;
  projectId?: string;
}

export interface Paystub {
  id: string;
  staffId: string;
  periodStart: string;
  periodEnd: string;
  issueDate: string;
  totalHours: number;
  hourlyRate: number;
  grossPay: number;
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  clientId: string;
  jobSiteAddress: Address;
  status: 'Planned' | 'Active' | 'On Hold' | 'Completed';
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Item {
  id: string;
  name: string;
  description: string;
  unit: UnitType;
  defaultUnitPrice: number;
  taxable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LineItem {
  id: string;
  itemId?: string;
  name: string;
  description: string;
  qty: number;
  unit: UnitType;
  unitPrice: number;
  taxable: boolean;
  markup?: number;
  tax?: number;
}

export type EstimateStatus = 'Draft' | 'Sent' | 'Approved' | 'Declined';

export interface FileAsset {
  id: string;
  name: string;
  data: string; // base64
  mimeType: string;
}

export interface Estimate {
  id: string;
  estimateNumber: string;
  clientId: string;
  projectId?: string;
  poNumber?: string;
  status: EstimateStatus;
  issueDate: string;
  validUntil: string;
  lineItems: LineItem[];
  notes?: string;
  terms?: string;
  subtotal: number;
  markupTotal?: number;
  taxRate: number;
  taxAmount: number;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  total: number;
  lastSentAt?: string;
  lastOpenedAt?: string;
  createdAt: string;
  updatedAt: string;
  photos?: FileAsset[];
  attachments?: FileAsset[];
  clientSignature?: string; // base64
  mySignature?: string; // base64
  showClientSignature?: boolean;
  showMySignature?: boolean;
}

export type InvoiceStatus = 'Draft' | 'Sent' | 'Overdue' | 'Paid';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  relatedEstimateId?: string;
  clientId: string;
  projectId?: string;
  poNumber?: string;
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string;
  lineItems: LineItem[];
  notes?: string;
  terms?: string;
  subtotal: number;
  markupTotal?: number;
  taxRate: number;
  taxAmount: number;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  total: number;
  amountPaid: number;
  balanceDue: number;
  paymentDate?: string;
  paymentMethod?: string;
  lastSentAt?: string;
  lastOpenedAt?: string;
  createdAt: string;
  updatedAt: string;
  photos?: FileAsset[];
  attachments?: FileAsset[];
  clientSignature?: string; // base64
  mySignature?: string; // base64
  showClientSignature?: boolean;
  showMySignature?: boolean;
}

export interface Payment {
  id: string;
  invoiceId: string;
  amount: number;
  method: 'cash' | 'check' | 'card' | 'ACH';
  reference?: string;
  dateReceived: string;
  notes?: string;
}

export interface CompanySettings {
  companyName: string;
  firstName?: string;
  lastName?: string;
  logoImage?: string; // base64
  phone: string;
  phone2?: string;
  faxNumber?: string;
  email: string;
  website: string;
  address: Address;
  country?: string;
  industry?: string;
  licenseNumber: string;
  defaultTaxRate: number;
  defaultPaymentTerms: string;
  paymentTermsDays?: number;
  organizeLineItemsBySection?: boolean;
  currency: string;
  locale: string;
  invoiceFooterNote: string;
  estimateFooterNote: string;
  savedSignature?: string; // base64
  // Payment Options
  zelle?: string;
  venmo?: string;
  cashapp?: string;
  applePay?: string;
  paypal?: string;
  bankAccount?: string;
  paymentInstructions?: string;
  // Preferences
  estimateEmailMessage?: string;
  invoiceEmailMessage?: string;
  notifications?: {
    clientOpensEmail: boolean;
    emailNotDelivered: boolean;
    clientSignsDocument: boolean;
    clientViewsDocument: boolean;
  };
}
