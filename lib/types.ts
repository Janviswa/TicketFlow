export type UserRole = 'employee' | 'support' | 'admin';
export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed' | 'escalated';
export type TicketPriority = 'low' | 'medium' | 'high' | 'critical';
export type Sentiment = 'positive' | 'neutral' | 'frustrated' | 'angry';
export type RiskLevel = 'none' | 'low' | 'medium' | 'high' | 'critical';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  avatar?: string;
  status: 'active' | 'inactive';
  ticketsResolved?: number;
  avgResponseTime?: string;
  expertise?: string[];
  workload?: number;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  category: string;
  submittedBy: string;
  submittedByUser?: User;
  assignee_id?: number;
  assignee_name?: string;
  assignedTo?: string;
  assignedUser?: User;
  department: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  slaDeadline: string;
  slaBreached: boolean;
  tags: string[];
  sentiment?: Sentiment;
  riskScore?: number;
  riskLevel?: RiskLevel;
  aiSummary?: string;
  aiSuggestedReply?: string;
  messages?: Message[];
  attachments?: Attachment[];
}

export interface Message {
  id: string;
  ticketId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  content: string;
  createdAt: string;
  isAI?: boolean;
}

export interface Attachment {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
}

export interface Department {
  id: string;
  name: string;
  manager: string;
  memberCount: number;
  ticketCount: number;
  avgResolutionTime: string;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  views: number;
  helpful: number;
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsData {
  ticketsByDay: { date: string; open: number; resolved: number; critical: number }[];
  ticketsByCategory: { name: string; value: number; color: string }[];
  ticketsByPriority: { priority: string; count: number }[];
  resolutionTime: { month: string; avg: number }[];
  teamPerformance: { name: string; resolved: number; avgTime: number; satisfaction: number }[];
  aiMetrics: { metric: string; value: number; change: number }[];
  slaCompliance: { week: string; compliant: number; breached: number }[];
}

export interface Incident {
  id: string;
  title: string;
  severity: 'P1' | 'P2' | 'P3' | 'P4';
  status: 'active' | 'investigating' | 'resolved';
  affectedSystems: string[];
  startTime: string;
  description: string;
  riskType: string;
}
