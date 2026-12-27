import { DollarSign, Ticket, UserMinus, Users } from "lucide-react";

export const MOCK_KPIS = [
  { id: "revenue", label: "Ingresos", value: "$48,290", delta: 12.4, trend: "up" as const },
  { id: "users", label: "Usuarios activos", value: "2,145", delta: 8.1, trend: "up" as const },
  { id: "churn", label: "Tasa de cancelación", value: "2.3%", delta: -1.2, trend: "down" as const },
  { id: "tickets", label: "Tickets abiertos", value: "18", delta: -4.0, trend: "down" as const },
];

export const MOCK_ACTIVITIES = [
  { id: "a1", user: "Ada Lovelace", action: "creó el proyecto", target: "ACME Redesign", timestamp: "Hace 5 min", avatar: "AL" },
  { id: "a2", user: "Alan Turing", action: "comentó en", target: "Ticket #482", timestamp: "Hace 18 min", avatar: "AT" },
  { id: "a3", user: "Grace Hopper", action: "actualizó el plan de", target: "Enterprise", timestamp: "Hace 45 min", avatar: "GH" },
  { id: "a4", user: "Linus Torvalds", action: "invitó a un miembro a", target: "Equipo Core", timestamp: "Hace 1 h", avatar: "LT" },
  { id: "a5", user: "Margaret Hamilton", action: "cerró el ticket", target: "#471", timestamp: "Hace 2 h", avatar: "MH" },
  { id: "a6", user: "Tim Berners-Lee", action: "publicó", target: "Documentación v1.0", timestamp: "Hace 3 h", avatar: "TB" },
  { id: "a7", user: "Barbara Liskov", action: "aprobó el PR", target: "#129", timestamp: "Hace 4 h", avatar: "BL" },
  { id: "a8", user: "Ken Thompson", action: "archivó", target: "Proyecto Legacy", timestamp: "Hace 6 h", avatar: "KT" },
  { id: "a9", user: "Dennis Ritchie", action: "creó", target: "Nueva integración", timestamp: "Hace 8 h", avatar: "DR" },
  { id: "a10", user: "Donald Knuth", action: "actualizó", target: "Facturación", timestamp: "Ayer", avatar: "DK" },
];

export const MOCK_CUSTOMERS = [
  { id: "c1", name: "Acme Corp", email: "billing@acme.corp", role: "admin", status: "active" as const, amount: "$12,400", date: "2026-12-01" },
  { id: "c2", name: "Stark Industries", email: "tony@stark.com", role: "member", status: "active" as const, amount: "$8,200", date: "2026-12-03" },
  { id: "c3", name: "Wayne Enterprises", email: "bruce@wayne.tech", role: "admin", status: "active" as const, amount: "$15,000", date: "2026-12-04" },
  { id: "c4", name: "Oscorp", email: "norman@oscorp.com", role: "member", status: "suspended" as const, amount: "$3,100", date: "2026-12-05" },
  { id: "c5", name: "Initech", email: "bill@initech.com", role: "viewer", status: "pending" as const, amount: "$1,900", date: "2026-12-06" },
  { id: "c6", name: "Globex", email: "hank@globex.com", role: "member", status: "active" as const, amount: "$5,600", date: "2026-12-07" },
  { id: "c7", name: "Umbrella Corp", email: "alice@umbrella.co", role: "viewer", status: "suspended" as const, amount: "$2,400", date: "2026-12-08" },
  { id: "c8", name: "Soylent", email: "ops@soylent.io", role: "member", status: "active" as const, amount: "$4,300", date: "2026-12-09" },
  { id: "c9", name: "Tyrell Corp", email: "eldon@tyrell.com", role: "admin", status: "active" as const, amount: "$9,750", date: "2026-12-10" },
  { id: "c10", name: "Cyberdyne", email: "miles@cyberdyne.ai", role: "viewer", status: "pending" as const, amount: "$1,200", date: "2026-12-11" },
  { id: "c11", name: "Wonka Industries", email: "willy@wonka.com", role: "member", status: "active" as const, amount: "$6,800", date: "2026-12-12" },
  { id: "c12", name: "Duff Corp", email: "homer@duff.com", role: "viewer", status: "pending" as const, amount: "$900", date: "2026-12-13" },
  { id: "c13", name: "Massive Dynamic", email: "nina@massive.dyn", role: "admin", status: "active" as const, amount: "$21,000", date: "2026-12-14" },
  { id: "c14", name: "Aperture Labs", email: "cave@aperture.com", role: "member", status: "active" as const, amount: "$7,300", date: "2026-12-15" },
  { id: "c15", name: "Black Mesa", email: "freeman@blackmesa.com", role: "viewer", status: "suspended" as const, amount: "$2,100", date: "2026-12-16" },
  { id: "c16", name: "Vandelay", email: "art@vandelay.com", role: "member", status: "active" as const, amount: "$3,900", date: "2026-12-17" },
  { id: "c17", name: "Hooli", email: "richard@hooli.com", role: "admin", status: "active" as const, amount: "$14,500", date: "2026-12-18" },
  { id: "c18", name: "Pied Piper", email: "richard@piedpiper.com", role: "viewer", status: "pending" as const, amount: "$800", date: "2026-12-19" },
  { id: "c19", name: "Dunder Mifflin", email: "michael@dundermifflin.com", role: "member", status: "active" as const, amount: "$4,700", date: "2026-12-20" },
  { id: "c20", name: "Sterling Cooper", email: "don@sterlingcooper.com", role: "admin", status: "active" as const, amount: "$10,200", date: "2026-12-21" },
];

export const MOCK_MESSAGES = [
  {
    id: "m1",
    sender: "Ada Lovelace",
    subject: "Propuesta de rediseño del dashboard",
    preview: "He preparado la primera versión de los nuevos KPIs...",
    body: "He preparado la primera versión de los nuevos KPIs y la jerarquía de superficies. Necesito feedback sobre los tokens semánticos antes del viernes.",
    date: "Hoy, 09:24",
    unread: true,
    tags: ["diseño", "urgente"],
    attachments: ["dashboard-v2.fig", "tokens-notes.md"],
  },
  {
    id: "m2",
    sender: "Alan Turing",
    subject: "Revisión de los estados de DataState",
    preview: "El orden pending > error > empty > success está...",
    body: "El orden pending > error > empty > success está correctamente implementado en todas las vistas. Añadí distribución de skeletons para tablas.",
    date: "Hoy, 08:10",
    unread: true,
    tags: ["review", "estados"],
    attachments: [],
  },
  {
    id: "m3",
    sender: "Grace Hopper",
    subject: "Contratos v1.0 congelados",
    preview: "Los 40 contratos pasaron la validación...",
    body: "Los 40 contratos pasaron la validación y el registry ya sirve los 40 items sin ciclos. Podemos etiquetar contractsVersion 1.0.0.",
    date: "Ayer, 17:45",
    unread: false,
    tags: ["release"],
    attachments: ["contracts-report.pdf"],
  },
  {
    id: "m4",
    sender: "Linus Torvalds",
    subject: "CI verde en main",
    preview: "Todos los checks pasan...",
    body: "typecheck, lint, build, registry-validate, contrast-check y docs-compile-from-registry están en verde. Listo para deploy.",
    date: "Ayer, 15:02",
    unread: false,
    tags: ["ci", "deploy"],
    attachments: [],
  },
  {
    id: "m5",
    sender: "Margaret Hamilton",
    subject: "Accesibilidad de formularios",
    preview: "FormField ya enlaza correctamente...",
    body: "FormField ya enlaza correctamente aria-describedby con los mensajes de error. Verifiqué con VoiceOver y teclado.",
    date: "Lun, 11:30",
    unread: false,
    tags: ["a11y"],
    attachments: ["a11y-checklist.txt"],
  },
  {
    id: "m6",
    sender: "Tim Berners-Lee",
    subject: "Migración de la documentación",
    preview: "Las páginas de fundamentos están...",
    body: "Las páginas de fundamentos están generadas desde SPEC.md y tokens.json. La landing ya muestra la demo en vivo.",
    date: "Lun, 09:00",
    unread: false,
    tags: ["docs"],
    attachments: [],
  },
];

export const MOCK_SETTINGS = {
  organizationName: "Acme Corp",
  billingEmail: "billing@acme.corp",
  apiNotifications: true,
  retentionDays: 30,
  tier: "enterprise" as const,
};

/* ── Block-shaped datasets (demos render the registry blocks, §17.11) ──── */

export const MOCK_DASHBOARD_KPIS = [
  {
    id: "revenue",
    label: "Ingresos",
    value: "$48,290",
    delta: 12,
    icon: DollarSign,
    goal: { current: 48, target: 60, label: "k USD" },
  },
  { id: "users", label: "Usuarios activos", value: "2,145", delta: 8, icon: Users },
  { id: "churn", label: "Tasa de cancelación", value: "2.3%", delta: -1, icon: UserMinus },
  {
    id: "tickets",
    label: "Tickets resueltos",
    value: "90",
    delta: 6,
    icon: Ticket,
    goal: { current: 90, target: 120, label: "meta del mes" },
  },
];

export const MOCK_DASHBOARD_SERIES = [
  { label: "Ene", value: 42 },
  { label: "Feb", value: 55 },
  { label: "Mar", value: 48 },
  { label: "Abr", value: 63 },
  { label: "May", value: 58 },
  { label: "Jun", value: 71 },
  { label: "Jul", value: 66 },
  { label: "Ago", value: 78 },
  { label: "Sep", value: 73 },
  { label: "Oct", value: 84 },
  { label: "Nov", value: 90 },
  { label: "Dic", value: 97 },
];

export const MOCK_DASHBOARD_ACTIVITY = [
  { id: "d1", title: "Nueva factura INV-0042", meta: "Acme Corp · $4,860", tone: "success" as const, time: "hace 12m" },
  { id: "d2", title: "Pago recibido", meta: "Globex · $2,410", tone: "primary" as const, time: "hace 38m" },
  { id: "d3", title: "Factura vencida", meta: "Soylent · INV-0037", tone: "destructive" as const, time: "hace 1h" },
  { id: "d4", title: "Nuevo usuario invitado", meta: "Equipo Core", tone: "info" as const, time: "hace 2h" },
  { id: "d5", title: "Renovación de plan", meta: "Stark Industries · Enterprise", tone: "muted" as const, time: "hace 5h" },
  { id: "d6", title: "Exportación completada", meta: "Facturas Q4 · 1.240 filas", tone: "success" as const, time: "hace 7h" },
  { id: "d7", title: "Límite de almacenamiento", meta: "92 % de la cuota del plan", tone: "warning" as const, time: "hace 9h" },
  { id: "d8", title: "Acceso revocado", meta: "Initech · 2 usuarios", tone: "destructive" as const, time: "ayer" },
];

export const MOCK_DASHBOARD_INVOICES = [
  { id: "di1", label: "INV-0042", customer: "Acme Corp", status: "Pagada" as const, date: "12 dic 2026", amount: "$4,860" },
  { id: "di2", label: "INV-0041", customer: "Globex", status: "Pendiente" as const, date: "10 dic 2026", amount: "$2,410" },
  { id: "di3", label: "INV-0040", customer: "Stark Industries", status: "Pagada" as const, date: "8 dic 2026", amount: "$9,120" },
  { id: "di4", label: "INV-0039", customer: "Soylent", status: "Vencida" as const, date: "28 nov 2026", amount: "$1,340" },
  { id: "di5", label: "INV-0038", customer: "Wayne Enterprises", status: "Pagada" as const, date: "25 nov 2026", amount: "$6,075" },
];

export type MockInvoice = {
  id: string;
  title: string;
  meta?: string;
  searchText?: string;
  code: string;
  client: string;
  email: string;
  status: "Pagada" | "Pendiente" | "Vencida";
  amount: string;
  due: string;
};

export const MOCK_INVOICES: MockInvoice[] = [
  { id: "inv-0042", title: "INV-0042 · Acme Corp", meta: "Vence el 20 dic 2026", searchText: "INV-0042 Acme Corp factura", code: "INV-0042", client: "Acme Corp", email: "billing@acme.corp", status: "Pagada", amount: "$4,860", due: "20 dic 2026" },
  { id: "inv-0041", title: "INV-0041 · Globex", meta: "Vence el 28 dic 2026", searchText: "INV-0041 Globex factura", code: "INV-0041", client: "Globex", email: "ops@globex.com", status: "Pendiente", amount: "$2,410", due: "28 dic 2026" },
  { id: "inv-0040", title: "INV-0040 · Stark Industries", meta: "Pagada el 8 dic 2026", searchText: "INV-0040 Stark Industries factura", code: "INV-0040", client: "Stark Industries", email: "tony@stark.com", status: "Pagada", amount: "$9,120", due: "15 dic 2026" },
  { id: "inv-0039", title: "INV-0039 · Soylent", meta: "Venció el 28 nov 2026", searchText: "INV-0039 Soylent factura vencida", code: "INV-0039", client: "Soylent", email: "ops@soylent.io", status: "Vencida", amount: "$1,340", due: "28 nov 2026" },
  { id: "inv-0038", title: "INV-0038 · Wayne Enterprises", meta: "Pagada el 25 nov 2026", searchText: "INV-0038 Wayne Enterprises factura", code: "INV-0038", client: "Wayne Enterprises", email: "bruce@wayne.tech", status: "Pagada", amount: "$6,075", due: "2 dic 2026" },
  { id: "inv-0037", title: "INV-0037 · Umbrella Corp", meta: "Vence hoy", searchText: "INV-0037 Umbrella Corp factura", code: "INV-0037", client: "Umbrella Corp", email: "alice@umbrella.co", status: "Pendiente", amount: "$3,980", due: "25 dic 2026" },
];

export type MockInvoiceDetail = {
  billTo: { name: string; email: string; address: string };
  issued: string;
  due: string;
  lines: Array<{ description: string; qty: number; unitPrice: string; total: string }>;
  subtotal: string;
  tax: string;
  total: string;
  timeline: Array<{ title: string; detail: string; time: string }>;
};

export const MOCK_INVOICE_DETAILS: Record<string, MockInvoiceDetail> = {
  "inv-0042": {
    billTo: { name: "Acme Corp", email: "billing@acme.corp", address: "Av. Reforma 222, CDMX" },
    issued: "5 dic 2026",
    due: "20 dic 2026",
    lines: [
      { description: "Plan Pro — 48 usuarios", qty: 1, unitPrice: "$3,600", total: "$3,600" },
      { description: "Créditos de almacenamiento", qty: 2, unitPrice: "$320", total: "$640" },
    ],
    subtotal: "$4,240",
    tax: "$678.40",
    total: "$4,918.40",
    timeline: [
      { title: "Factura creada", detail: "INV-0042 · Acme Corp", time: "05 dic, 09:14" },
      { title: "Enviada al cliente", detail: "billing@acme.corp", time: "05 dic, 09:20" },
      { title: "Pago registrado", detail: "Transferencia · $4,918.40", time: "12 dic, 11:02" },
    ],
  },
  "inv-0041": {
    billTo: { name: "Globex", email: "ops@globex.com", address: "1200 Market St, Austin" },
    issued: "13 dic 2026",
    due: "28 dic 2026",
    lines: [
      { description: "Plan Team — 12 usuarios", qty: 1, unitPrice: "$1,980", total: "$1,980" },
      { description: "Soporte prioritario", qty: 1, unitPrice: "$420", total: "$420" },
    ],
    subtotal: "$2,400",
    tax: "$384.00",
    total: "$2,784.00",
    timeline: [
      { title: "Factura creada", detail: "INV-0041 · Globex", time: "13 dic, 08:40" },
      { title: "Enviada al cliente", detail: "ops@globex.com", time: "13 dic, 08:47" },
    ],
  },
  "inv-0040": {
    billTo: { name: "Stark Industries", email: "tony@stark.com", address: "200 Park Avenue, NY" },
    issued: "1 dic 2026",
    due: "15 dic 2026",
    lines: [
      { description: "Plan Enterprise — 200 usuarios", qty: 1, unitPrice: "$7,900", total: "$7,900" },
    ],
    subtotal: "$7,900",
    tax: "$1,264.00",
    total: "$9,164.00",
    timeline: [
      { title: "Factura creada", detail: "INV-0040 · Stark Industries", time: "01 dic, 10:05" },
      { title: "Enviada al cliente", detail: "tony@stark.com", time: "01 dic, 10:12" },
      { title: "Pago registrado", detail: "Tarjeta corporativa · $9,164.00", time: "08 dic, 16:30" },
    ],
  },
};

export type MockConversation = {
  id: string;
  title: string;
  meta?: string;
  searchText?: string;
  name: string;
  initials: string;
  preview: string;
  time: string;
  unread: boolean;
};

export const MOCK_CONVERSATIONS: MockConversation[] = [
  { id: "conv-acme", title: "Lucía Fernández", meta: "Acme Corp", searchText: "Lucía Fernández Acme Corp", name: "Lucía Fernández", initials: "LF", preview: "Te envío la propuesta actualizada con los nuevos precios.", time: "09:24", unread: true },
  { id: "conv-globex", title: "Marco Ruiz", meta: "Globex", searchText: "Marco Ruiz Globex", name: "Marco Ruiz", initials: "MR", preview: "¿Podemos adelantar la reunión del jueves?", time: "08:10", unread: true },
  { id: "conv-stark", title: "Tony Stark", meta: "Stark Industries", searchText: "Tony Stark Stark Industries", name: "Tony Stark", initials: "TS", preview: "El prototipo ya está listo para la demo.", time: "Ayer", unread: false },
  { id: "conv-wayne", title: "Bruce Wayne", meta: "Wayne Enterprises", searchText: "Bruce Wayne Wayne Enterprises", name: "Bruce Wayne", initials: "BW", preview: "Revisa el contrato adjunto cuando puedas.", time: "Ayer", unread: false },
  { id: "conv-soylent", title: "Elena Navarro", meta: "Soylent", searchText: "Elena Navarro Soylent", name: "Elena Navarro", initials: "EN", preview: "Quedo atento a tus comentarios sobre la factura.", time: "Lun", unread: false },
  { id: "conv-umbrella", title: "Alice Correa", meta: "Umbrella Corp", searchText: "Alice Correa Umbrella Corp", name: "Alice Correa", initials: "AC", preview: "Gracias, lo reviso y te confirmo hoy mismo.", time: "Lun", unread: false },
];

export type MockThreadMessage = {
  id: string;
  from: "me" | "them";
  text: string;
  time: string;
  read?: boolean;
};

export const MOCK_THREADS: Record<string, MockThreadMessage[]> = {
  "conv-acme": [
    { id: "t1", from: "them", text: "Hola, ¿cómo va la propuesta para el nuevo plan?", time: "09:02" },
    { id: "t2", from: "me", text: "Hola Lucía, ya está lista. Te comparto los precios actualizados.", time: "09:10", read: true },
    { id: "t3", from: "them", text: "Perfecto. ¿Incluye el soporte prioritario?", time: "09:18" },
    { id: "t4", from: "me", text: "Sí, y dos llamadas de onboarding este mes.", time: "09:21", read: true },
    { id: "t5", from: "them", text: "Te envío la propuesta actualizada con los nuevos precios.", time: "09:24" },
  ],
  "conv-globex": [
    { id: "t1", from: "them", text: "Buenos días. Necesitamos mover la quincena de pagos.", time: "08:01" },
    { id: "t2", from: "me", text: "Claro, puedo ajustar el calendario de cobro.", time: "08:05", read: true },
    { id: "t3", from: "them", text: "¿Podemos adelantar la reunión del jueves?", time: "08:10" },
  ],
  "conv-stark": [
    { id: "t1", from: "them", text: "El prototipo ya está listo para la demo.", time: "17:45" },
    { id: "t2", from: "me", text: "Genial, lo reviso y agendamos la sesión.", time: "18:02", read: true },
  ],
};

export type MockConversationResources = {
  company: string;
  role: string;
  tags: Array<{ label: string; variant: "secondary" | "defaultSoft" | "outline" }>;
  attachments: Array<{ name: string; size: string }>;
  invoices: Array<{ label: string; amount: string; status: "Pagada" | "Pendiente" | "Vencida" }>;
};

export const MOCK_CONVERSATION_RESOURCES: Record<string, MockConversationResources> = {
  "conv-acme": {
    company: "Acme Corp",
    role: "Directora de operaciones",
    tags: [
      { label: "SaaS", variant: "secondary" },
      { label: "Enterprise", variant: "defaultSoft" },
      { label: "Prioritario", variant: "outline" },
    ],
    attachments: [
      { name: "propuesta-2027.pdf", size: "2.4 MB" },
      { name: "precios-q1.xlsx", size: "840 KB" },
    ],
    invoices: [
      { label: "INV-0042", amount: "$4,860", status: "Pagada" },
      { label: "INV-0036", amount: "$4,120", status: "Pagada" },
    ],
  },
  "conv-globex": {
    company: "Globex",
    role: "Gerente de compras",
    tags: [{ label: "SaaS", variant: "secondary" }],
    attachments: [{ name: "orden-compra-118.pdf", size: "312 KB" }],
    invoices: [{ label: "INV-0041", amount: "$2,410", status: "Pendiente" }],
  },
  "conv-stark": {
    company: "Stark Industries",
    role: "CTO",
    tags: [
      { label: "Enterprise", variant: "defaultSoft" },
      { label: "Prioritario", variant: "outline" },
    ],
    attachments: [{ name: "prototipo-demo.mp4", size: "48 MB" }],
    invoices: [{ label: "INV-0040", amount: "$9,120", status: "Pagada" }],
  },
};

export const MOCK_SETTINGS_VALUES = {
  name: "Lucía Fernández",
  description: "Administro el workspace de Acme y coordino al equipo de operaciones.",
  email: "lucia.fernandez@acme.com",
  role: "Administradora",
  billingEmail: "billing@acme.corp",
  notifications: { emailUpdates: true, mentions: true, weeklyDigest: false },
  appearance: "light" as const,
  density: 40,
};

export const MOCK_FIRST_PROJECT = {
  id: "p1",
  name: "Mi primer proyecto",
  meta: "Creado hace un momento",
  description: "Este es tu primer proyecto. Edítalo o elimínalo cuando quieras.",
};
