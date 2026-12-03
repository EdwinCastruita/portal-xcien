// Contrato del API del Portal de Clientes (`wispi_customer_api`,
// rutas `/api/portal/cliente/*`). Fechas: `YYYY-MM-DD`; fechas con hora: ISO
// UTC con "Z". Importes en la moneda de cada documento.

export type Currency = {
  name: string;
  symbol: string;
  position: "before" | "after";
};

export type Page<T> = { items: T[]; total: number };

export type Invoice = {
  id: number;
  name: string;
  type: "invoice" | "refund";
  date: string | null;
  date_due: string | null;
  amount_total: number;
  amount_residual: number;
  currency: Currency;
  /** not_paid | partial | in_payment | paid | reversed | … */
  payment_state: string;
  overdue: boolean;
  reference: string;
  cfdi_uuid: string | null;
  has_xml: boolean;
};

export type InvoiceLine = {
  name: string;
  quantity: number;
  price_unit: number;
  subtotal: number;
};

export type Payment = {
  id: number;
  name: string;
  date: string | null;
  amount: number;
  currency: Currency;
  method: string;
  memo: string;
  invoices: { id: number; name: string }[];
};

export type InvoiceDetail = Invoice & {
  amount_untaxed: number;
  amount_tax: number;
  lines: InvoiceLine[];
  payments: Payment[];
};

export type ServiceState = "active" | "suspended" | "cancel";

export type Site = {
  name: string;
  street: string;
  colony: string;
  city: string;
  state: string;
  zip: string;
};

export type Service = {
  id: number;
  name: string;
  description: string;
  state: ServiceState;
  product: string;
  download_speed: number;
  upload_speed: number;
  site: Site | null;
  start_date: string | null;
  suspended_date: string | null;
};

export type Ticket = {
  id: number;
  ref: string;
  name: string;
  stage: string;
  closed: boolean;
  create_date: string | null;
  close_date: string | null;
  service: { id: number; name: string } | null;
  report: string;
};

export type ServiceDetail = Service & {
  technical_contact: { name: string; email: string } | null;
  latitude: number | null;
  longitude: number | null;
  recent_tickets: Ticket[];
};

export type TicketMessage = {
  id: number;
  author: string;
  from_customer: boolean;
  date: string | null;
  body: string;
};

export type TicketDetail = Ticket & {
  description: string;
  messages: TicketMessage[];
};

export type ReportType = { id: number; name: string };

export type Balance = {
  currency: Currency;
  balance: number;
  overdue: number;
  overdue_count: number;
};

export type Summary = {
  customer: { id: number; name: string; vat: string };
  balances: Balance[];
  open_invoices: number;
  next_due: Invoice | null;
  services: Record<ServiceState, number>;
  open_tickets: number;
};
