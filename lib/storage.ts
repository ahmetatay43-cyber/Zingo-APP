
import { Client, Item, Estimate, Invoice, Payment, CompanySettings, Project, Staff, TimeEntry, Paystub } from '../types';
import { SEED_CLIENTS, SEED_ITEMS, SEED_ESTIMATES, SEED_INVOICES, DEFAULT_SETTINGS, SEED_STAFF } from '../constants';

const KEYS = {
  CLIENTS: 'zingo_clients',
  ITEMS: 'zingo_items',
  ESTIMATES: 'zingo_estimates',
  INVOICES: 'zingo_invoices',
  PAYMENTS: 'zingo_payments',
  SETTINGS: 'zingo_settings',
  PROJECTS: 'zingo_projects',
  STAFF: 'zingo_staff',
  TIME_ENTRIES: 'zingo_time_entries',
  PAYSTUBS: 'zingo_paystubs',
  AUTH: 'zingo_auth_token'
};

class StorageRepository {
  private get<T>(key: string, defaultValue: T): T {
    const data = localStorage.getItem(key);
    if (!data) return defaultValue;
    try {
      return JSON.parse(data);
    } catch {
      return defaultValue;
    }
  }

  private set<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  // Auth
  isAuthenticated(): boolean {
    return !!localStorage.getItem(KEYS.AUTH);
  }

  login(): void {
    localStorage.setItem(KEYS.AUTH, 'authenticated_session_token');
  }

  logout(): void {
    localStorage.removeItem(KEYS.AUTH);
  }

  // Clients
  getClients(): Client[] {
    return this.get<Client[]>(KEYS.CLIENTS, SEED_CLIENTS);
  }
  saveClients(clients: Client[]): void {
    this.set(KEYS.CLIENTS, clients);
  }

  // Staff
  getStaff(): Staff[] {
    return this.get<Staff[]>(KEYS.STAFF, SEED_STAFF);
  }
  saveStaff(staff: Staff[]): void {
    this.set(KEYS.STAFF, staff);
  }

  // Time Entries
  getTimeEntries(): TimeEntry[] {
    return this.get<TimeEntry[]>(KEYS.TIME_ENTRIES, []);
  }
  saveTimeEntries(entries: TimeEntry[]): void {
    this.set(KEYS.TIME_ENTRIES, entries);
  }

  // Paystubs
  getPaystubs(): Paystub[] {
    return this.get<Paystub[]>(KEYS.PAYSTUBS, []);
  }
  savePaystubs(stubs: Paystub[]): void {
    this.set(KEYS.PAYSTUBS, stubs);
  }

  // Items
  getItems(): Item[] {
    return this.get<Item[]>(KEYS.ITEMS, SEED_ITEMS);
  }
  saveItems(items: Item[]): void {
    this.set(KEYS.ITEMS, items);
  }

  // Estimates
  getEstimates(): Estimate[] {
    return this.get<Estimate[]>(KEYS.ESTIMATES, SEED_ESTIMATES);
  }
  saveEstimates(estimates: Estimate[]): void {
    this.set(KEYS.ESTIMATES, estimates);
  }

  // Invoices
  getInvoices(): Invoice[] {
    return this.get<Invoice[]>(KEYS.INVOICES, SEED_INVOICES);
  }
  saveInvoices(invoices: Invoice[]): void {
    this.set(KEYS.INVOICES, invoices);
  }

  // Payments
  getPayments(): Payment[] {
    return this.get<Payment[]>(KEYS.PAYMENTS, []);
  }
  savePayments(payments: Payment[]): void {
    this.set(KEYS.PAYMENTS, payments);
  }

  // Settings
  getSettings(): CompanySettings {
    return this.get<CompanySettings>(KEYS.SETTINGS, DEFAULT_SETTINGS);
  }
  saveSettings(settings: CompanySettings): void {
    this.set(KEYS.SETTINGS, settings);
  }

  // Projects
  getProjects(): Project[] {
    return this.get<Project[]>(KEYS.PROJECTS, []);
  }
  saveProjects(projects: Project[]): void {
    this.set(KEYS.PROJECTS, projects);
  }

  // Helper: Reset to Seed
  resetToSeed(): void {
    const auth = localStorage.getItem(KEYS.AUTH);
    localStorage.clear();
    if (auth) localStorage.setItem(KEYS.AUTH, auth);
    window.location.reload();
  }
}

export const repository = new StorageRepository();
