/**
 * TicketFlow API Client — connected to FastAPI backend
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('tf_token') : null;
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(error.detail || 'API request failed');
  }
  return res.json();
}

// ── Auth ──────────────────────────────────────────────────────────────────

export const auth = {
  login: (email: string, password: string) =>
    request<{ access_token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: new URLSearchParams({ username: email, password }).toString(),
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    }),

  register: (data: { name: string; email: string; password: string; role?: string; department?: string }) =>
    request<User>('/api/auth/register', { method: 'POST', body: JSON.stringify(data) }),

  me: () => request<User>('/api/auth/me'),
};

// ── Tickets ───────────────────────────────────────────────────────────────

export const tickets = {
  list: (params?: {
    status?: string; priority?: string; assignee_id?: number;
    submitter_id?: number; department?: string; page?: number; limit?: number;
  }) => {
    const qs = new URLSearchParams(
      Object.entries(params || {}).filter(([, v]) => v != null) as [string, string][]
    );
    return request<Ticket[]>(`/api/tickets?${qs}`);
  },

  get: (id: number) => request<Ticket>(`/api/tickets/${id}`),

  create: (data: {
    title: string; description: string; category?: string;
    priority?: string; department?: string; submitter_id: number; tags?: string[];
  }) => request<Ticket>('/api/tickets', { method: 'POST', body: JSON.stringify(data) }),

  update: (id: number, data: Partial<Ticket>) =>
    request<Ticket>(`/api/tickets/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  delete: (id: number) =>
    request<{ message: string }>(`/api/tickets/${id}`, { method: 'DELETE' }),

  messages: (id: number) => request<Message[]>(`/api/tickets/${id}/messages`),

  addMessage: (ticketId: number, data: { content: string; sender_id?: number; is_ai?: boolean }) =>
    request<Message>(`/api/tickets/${ticketId}/messages`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// ── AI Services ───────────────────────────────────────────────────────────

export const ai = {
  classify: (title: string, description: string) =>
    request<{ priority: string; category: string; sentiment: string; confidence: number; tags: string[]; routed_team: string }>(
      '/api/ai/classify', { method: 'POST', body: JSON.stringify({ title, description }) }
    ),

  risk: (title: string, description: string) =>
    request<{ score: number; level: string; summary: string; factors: string[] }>(
      '/api/ai/risk', { method: 'POST', body: JSON.stringify({ title, description }) }
    ),

  summarize: (content: string) =>
    request<{ summary: string; key_points: string[]; estimated_resolution: string }>(
      '/api/ai/summarize', { method: 'POST', body: JSON.stringify({ content }) }
    ),

  suggestReply: (ticketId: number, context: string) =>
    request<{ reply: string; sources: string[]; confidence: number }>(
      '/api/ai/suggest-reply', { method: 'POST', body: JSON.stringify({ ticket_id: ticketId, context }) }
    ),

  chat: (message: string, history: Array<{ role: string; content: string }> = [], department?: string) =>
    request<{
      response: string; sources: string[]; can_resolve: boolean;
      suggest_ticket: boolean; suggested_ticket_title?: string;
      suggested_ticket_description?: string; confidence: number;
    }>('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ message, history, department }),
    }),
    assign: async (
  ticketId: number,
  category: string,
  priority: string
) => {
  const response = await fetch('/api/ai/assign', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      ticketId,
      category,
      priority,
    }),
  });

  return response.json();
},
};

// ── Knowledge Base ────────────────────────────────────────────────────────

export const knowledge = {
  list: (params?: { category?: string; search?: string }) => {
    const qs = new URLSearchParams(Object.entries(params || {}).filter(([, v]) => v) as [string, string][]);
    return request<KBArticle[]>(`/api/knowledge?${qs}`);
  },

  create: (data: { title: string; content: string; category: string; tags?: string[] }) =>
    request<KBArticle>('/api/knowledge', { method: 'POST', body: JSON.stringify(data) }),

  search: (query: string, limit = 5) =>
    request<{ query: string; results: KBSearchResult[]; total: number }>(
      `/api/knowledge/search?query=${encodeURIComponent(query)}&limit=${limit}`, { method: 'POST' }
    ),

  uploadPdf: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    const token = typeof window !== 'undefined' ? localStorage.getItem('tf_token') : null;
    return fetch(`${API_BASE}/api/knowledge/upload-pdf`, {
      method: 'POST', body: form,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }).then(r => r.json());
  },
};

// ── Analytics ─────────────────────────────────────────────────────────────

export const analytics = {
  overview: () => request<{
    total_tickets: number; open_tickets: number;
    resolved_tickets: number; critical_tickets: number; resolution_rate: number;
  }>('/api/analytics/overview'),

  tickets: (days = 7) =>
    request<{ data: Array<{ date: string; count: number; status: string }> }>(
      `/api/analytics/tickets?days=${days}`
    ),

  team: () =>
    request<{ agents: Array<{ name: string; resolved: number }> }>('/api/analytics/team'),

  aiMetrics: () =>
    request<{ total_classifications: number; auto_assignments: number; auto_assignment_rate: number }>(
      '/api/analytics/ai-metrics'
    ),
};

// ── Users ─────────────────────────────────────────────────────────────────

export const users = {
  list: (role?: string) => request<User[]>(`/api/users${role ? `?role=${role}` : ''}`),
  get: (id: number) => request<User>(`/api/users/${id}`),
  update: (id: number, data: Partial<User>) =>
    request<User>(`/api/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) =>
    request<{ message: string }>(`/api/users/${id}`, { method: 'DELETE' }),
};

// ── Incidents ─────────────────────────────────────────────────────────────

export const incidents = {
  list: (status?: string) =>
    request<Incident[]>(`/api/incidents${status ? `?status=${status}` : ''}`),
  create: (data: { title: string; description?: string; severity: string; affected_systems?: string[] }) =>
    request<Incident>('/api/incidents', { method: 'POST', body: JSON.stringify(data) }),
  updateStatus: (id: number, status: string) =>
    request<Incident>(`/api/incidents/${id}?status=${status}`, { method: 'PUT' }),
};

// ── Departments ───────────────────────────────────────────────────────────

export const departments = {
  list: () => request<Department[]>('/api/departments'),
};

// ── Health ────────────────────────────────────────────────────────────────

export const health = () =>
  request<{ status: string; version: string; services: Record<string, string> }>('/api/health');

// ── Types ─────────────────────────────────────────────────────────────────

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'employee' | 'support' | 'admin';
  department?: string;
  status: string;
  workload_pct: number;
  tickets_resolved: number;
  avg_response_time_hrs: number;
  created_at: string;
}

export interface Ticket {
  id: number;
  title: string;
  description: string;
  status: string;
  priority: string;
  category?: string;
  department?: string;
  submitter_id: number;
  assignee_name?: string;
  assignee_id?: number;
  sla_deadline?: string;
  sla_breached: boolean;
  sentiment?: string;
  risk_score: number;
  risk_level: string;
  ai_summary?: string;
  ai_suggested_reply?: string;
  tags?: string;
  created_at: string;
  updated_at?: string;
}

export interface Message {
  id: number;
  ticket_id: number;
  sender_id?: number;
  content: string;
  is_ai: boolean;
  created_at: string;
}

export interface KBArticle {
  id: number;
  title: string;
  content: string;
  category: string;
  tags?: string[];
  views: number;
  helpful_votes: number;
  created_at: string;
}

export interface KBSearchResult {
  title: string;
  category: string;
  excerpt: string;
  relevance: number;
}

export interface Incident {
  id: number;
  title: string;
  description?: string;
  severity: string;
  status: string;
  affected_systems?: string[];
  risk_type?: string;
  created_at: string;
}

export interface Department {
  id: number;
  name: string;
  manager_id?: number;
}

// ── Helpers ───────────────────────────────────────────────────────────────

/** Save token + basic user info after login */
export function saveSession(token: string, user: User) {
  localStorage.setItem('tf_token', token);
  localStorage.setItem('tf_user', JSON.stringify(user));
  localStorage.setItem('tf_role', user.role);
  localStorage.setItem('tf_email', user.email);
}

/** Get the stored user (parsed from localStorage) */
export function getStoredUser(): User | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('tf_user');
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

export function clearSession() {
  ['tf_token','tf_user','tf_role','tf_email'].forEach(k => localStorage.removeItem(k));
}