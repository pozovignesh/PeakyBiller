export const navLinks = [
  { label: 'Product', href: '/#product' },
  { label: 'Solutions', href: '/#solutions' },
  { label: 'Customers', href: '/#customers' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'Contact Us', href: '/contact' },
];

export const platforms = [
  { name: 'Web', body: 'Any browser, nothing to install.' },
  { name: 'Desktop', body: 'Windows and Mac app for the counter.' },
  { name: 'Android', body: 'Bill from a phone at the counter.' },
  { name: 'iOS', body: 'Same screens on iPhone and iPad.' },
  { name: 'Tablet', body: 'Big buttons for fast billing.' },
];

export interface PricingPlan {
  name: string;
  price: string;
  monthlyPrice?: string;
  yearlyPrice?: string;
  period: string;
  body: string;
  features: string[];
  cta: string;
  highlight?: boolean;
  badge?: string;
  href?: string;
}

export const pricingPlans: PricingPlan[] = [
  {
    name: 'Starter',
    price: '₹0',
    monthlyPrice: '₹0',
    yearlyPrice: '₹0',
    period: 'free forever',
    body: 'For one counter that is still finding its feet.',
    features: [
      '1 counter, 1 user',
      '300 bills a month',
      'GST invoices and receipts',
      'UPI QR on every bill',
    ],
    cta: 'Start free',
    href: '/app/pos',
  },
  {
    name: 'Counter',
    price: '₹799',
    monthlyPrice: '₹799',
    yearlyPrice: '₹665',
    period: 'per month, per store',
    body: 'The full counter kit for a shop that bills all day.',
    features: [
      'Unlimited bills and 3 users',
      'Inventory and low-stock alerts',
      'GSTR-1 and 3B drafts',
      'Offline billing with auto sync',
      'WhatsApp daily summary',
    ],
    cta: 'Start 14-day trial',
    highlight: true,
    badge: 'Most picked',
    href: '/app/pos',
  },
  {
    name: 'Chain',
    price: '₹2,499',
    monthlyPrice: '₹2,499',
    yearlyPrice: '₹2,080',
    period: 'per month, up to 5 stores',
    body: 'For owners who watch every branch from one screen.',
    features: [
      'Unlimited users and counters',
      'Multi-store stock and transfers',
      'Owner dashboard and role controls',
      'API access and data export',
      'Priority support on call',
    ],
    cta: 'Talk to sales',
    href: '/contact',
  },
];

export const pricingNotes = [
  'Cancel anytime',
  'Free setup call',
  'GST invoice for your plan',
  'No per-bill charge',
];

export const heroCards = [
  {
    title: 'GST-ready billing',
    body: 'Tax invoices, e-invoice and returns — built in from day one.',
    tone: 'gold',
  },
  {
    title: 'Works offline',
    body: 'Bill without internet. Data syncs the moment you reconnect.',
    tone: 'mint',
  },
  {
    title: 'Paid on UPI',
    body: 'Speed pay, QR and card settlement straight to your account.',
    tone: 'coral',
  },
];

export const customers = [
  'Sri Balaji Traders',
  'Kaapi Kadaai',
  'Nova Retail',
  'FreshCart',
  'MediCare Clinic',
  'Urban Threads',
  'Anand Sweets',
  'Blue Ocean Cafe',
];

export const productTabs = [
  {
    id: 'billing',
    label: 'Billing',
    title: 'One screen. Three seconds. Bill done.',
    body: 'Barcode scan, quick keys and favourites. Your cashier learns it in ten minutes.',
    points: [
      'Barcode and quick-key billing',
      'Hold, merge and split bills',
      'Thermal, A4 and WhatsApp receipts',
    ],
    metric: '3.1s',
    metricLabel: 'average bill time',
  },
  {
    id: 'inventory',
    label: 'Inventory',
    title: 'Stock that counts itself.',
    body: 'Every bill moves stock. Low stock, batch and expiry alerts reach you before you run dry.',
    points: ['Live stock across stores', 'Batch, expiry and serial tracking', 'Auto purchase orders'],
    metric: '99.4%',
    metricLabel: 'stock accuracy',
  },
  {
    id: 'gst',
    label: 'GST & Returns',
    title: 'GST files itself.',
    body: 'GSTR-1 and 3B drafts from your real invoices. Export JSON and file in minutes.',
    points: ['Auto GSTIN and HSN lookup', 'GSTR-1 / 3B drafts', 'E-invoice and e-way bills'],
    metric: '0',
    metricLabel: 'manual reconciles',
  },
  {
    id: 'payments',
    label: 'Payments',
    title: 'Money reaches you faster.',
    body: 'UPI, cards and wallets settle to your account. Reconcile in one tap.',
    points: ['Dynamic UPI QR on every bill', 'Auto payment matching', 'Split and part payments'],
    metric: 'T+1',
    metricLabel: 'settlement cycle',
  },
  {
    id: 'reports',
    label: 'Reports',
    title: 'Know your day before it ends.',
    body: 'Sales, margin, staff and counter performance in a live dashboard you can trust.',
    points: ['Live sales and margin view', 'Counter and staff reports', 'Daily summary on WhatsApp'],
    metric: '24/7',
    metricLabel: 'live reporting',
  },
];

export const outcomes = [
  {
    label: 'Retail & grocery',
    title: 'Bill a queue, not a person',
    body: 'Barcode billing, weight scale and offers that your staff can run without training.',
  },
  {
    label: 'Restaurants & cafes',
    title: 'Table to kitchen, no slips',
    body: 'KOT, table merge and split bills. Kitchen screen updates the moment you punch an order.',
  },
  {
    label: 'Clinics & services',
    title: 'Patients, not paperwork',
    body: 'Appointments, prescriptions and package billing in one ledger.',
  },
];

export const platformCards = [
  { title: 'GST compliant', body: 'Aligned with e-invoice and e-way bill rules.', tone: 'gold' },
  { title: 'Multi-store', body: 'One owner view across every branch.', tone: 'mint' },
  { title: 'Role controls', body: 'Cashier, manager and owner permissions.', tone: 'coral' },
  { title: 'Bank-grade security', body: 'AES-256 at rest, TLS 1.3 in transit.', tone: 'lilac' },
];

export const stats = [
  { value: '12M+', label: 'invoices raised every month' },
  { value: '₹4,800 Cr', label: 'billed through PeakyBiller' },
  { value: '99.98%', label: 'billing uptime' },
];

export const stories = [
  {
    quote:
      'Our counters used to close late because of billing. Now the last customer leaves on time and the daily report is already on my phone.',
    name: 'Meena Ravi',
    role: 'Owner, Kaapi Kadaai — 6 outlets',
    metric: '38% faster billing',
  },
  {
    quote:
      'GST returns took two days every month. PeakyBiller gives me the draft and I file it in an hour.',
    name: 'Arun Selvam',
    role: 'Partner, Sri Balaji Traders',
    metric: '2 days → 1 hour',
  },
  {
    quote:
      'We opened three stores in a year. Stock, staff and reports stayed in one place the whole time.',
    name: 'Divya Kumar',
    role: 'Founder, Urban Threads',
    metric: '3 stores, 1 dashboard',
  },
];

export const useCases = [
  {
    tag: 'Retail & grocery',
    title: 'Power your counter with billing that keeps up',
    body: 'Barcode billing, live stock and UPI settlement in one screen. Your cashier bills faster and you see every rupee.',
    points: ['Barcode and weighing scale support', 'Low-stock alerts on WhatsApp', 'Offline billing with auto sync'],
  },
  {
    tag: 'Restaurants & cafes',
    title: 'From table to kitchen in one tap',
    body: 'Punch orders, send KOTs, split bills and close the day with a report that matches your cash box.',
    points: ['KOT and kitchen display', 'Table merge and split', 'Daily closing report'],
  },
];

export const posts = [
  {
    tag: 'Product',
    title: 'PeakyBiller 3.0: GST returns, multi-store sync and UPI in one place',
    date: '4 min read',
    tone: 'coral',
  },
  {
    tag: 'Guides',
    title: 'How to cut billing time at a busy counter — a practical checklist',
    date: '6 min read',
    tone: 'gold',
  },
  {
    tag: 'Customers',
    title: 'How Kaapi Kadaai opened 6 outlets without adding accounting staff',
    date: '5 min read',
    tone: 'mint',
  },
  {
    tag: 'Engineering',
    title: 'Offline-first billing: how we keep the counter running without internet',
    date: '7 min read',
    tone: 'lilac',
  },
];

export const footerColumns = [
  {
    title: 'Product',
    links: ['Billing', 'Inventory', 'GST & Returns', 'Payments', 'Reports'],
  },
  {
    title: 'Solutions',
    links: ['Retail', 'Restaurants', 'Clinics', 'Wholesale', 'Multi-store'],
  },
  {
    title: 'Company',
    links: ['About', 'Customers', 'Careers', 'Press', 'Contact'],
  },
  {
    title: 'Support',
    links: ['Help centre', 'Hardware setup', 'Status', 'Privacy', 'Terms'],
  },
];
