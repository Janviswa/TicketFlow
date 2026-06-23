import { User, Ticket, Department, KnowledgeArticle, AnalyticsData, Incident } from './types';

export const mockUsers: User[] = [
  { id: 'u1', name: 'Alex Chen', email: 'alex@company.com', role: 'employee', department: 'Engineering', status: 'active' },
  { id: 'u2', name: 'Sarah Miller', email: 'sarah@company.com', role: 'employee', department: 'Marketing', status: 'active' },
  { id: 'u3', name: 'James Wilson', email: 'james@company.com', role: 'support', department: 'IT Support', ticketsResolved: 247, avgResponseTime: '1.2h', expertise: ['Network', 'Security', 'Cloud'], workload: 65, status: 'active' },
  { id: 'u4', name: 'Priya Patel', email: 'priya@company.com', role: 'support', department: 'IT Support', ticketsResolved: 312, avgResponseTime: '0.9h', expertise: ['Software', 'Database', 'API'], workload: 40, status: 'active' },
  { id: 'u5', name: 'Marcus Johnson', email: 'marcus@company.com', role: 'admin', department: 'IT Operations', status: 'active' },
  { id: 'u6', name: 'Elena Rodriguez', email: 'elena@company.com', role: 'support', department: 'IT Support', ticketsResolved: 189, avgResponseTime: '1.5h', expertise: ['Hardware', 'OS', 'Networking'], workload: 80, status: 'active' },
  { id: 'u7', name: 'David Kim', email: 'david@company.com', role: 'employee', department: 'Finance', status: 'active' },
  { id: 'u8', name: 'Lisa Thompson', email: 'lisa@company.com', role: 'employee', department: 'HR', status: 'active' },
];

export const mockTickets: Ticket[] = [
  {
    id: 'TKT-001', title: 'VPN Connection Failing After Windows Update', description: 'After the latest Windows update KB5034441, our VPN client (Cisco AnyConnect) fails to connect. Error code: 0x80000003. Multiple users affected across Engineering dept.', status: 'open', priority: 'critical', category: 'Network', submittedBy: 'u1', assignedTo: 'u3', department: 'Engineering', createdAt: '2025-06-09T08:30:00Z', updatedAt: '2025-06-09T10:15:00Z', slaDeadline: '2025-06-09T12:30:00Z', slaBreached: false, tags: ['vpn', 'windows', 'network'], sentiment: 'frustrated', riskScore: 87, riskLevel: 'high', aiSummary: 'Critical VPN connectivity issue affecting Engineering team post-Windows update. 12+ users unable to work remotely.', aiSuggestedReply: 'I understand the urgency. Please try rolling back KB5034441 via Settings > Update & Security > View update history. Meanwhile, I\'m escalating this to our network team for an immediate fix.', messages: [
      { id: 'm1', ticketId: 'TKT-001', senderId: 'u1', senderName: 'Alex Chen', senderRole: 'employee', content: 'This is blocking our entire remote team. We have a critical deployment today!', createdAt: '2025-06-09T08:35:00Z' },
      { id: 'm2', ticketId: 'TKT-001', senderId: 'u3', senderName: 'James Wilson', senderRole: 'support', content: 'Investigating now. Have you tried the manual connection method?', createdAt: '2025-06-09T09:00:00Z' },
      { id: 'm3', ticketId: 'TKT-001', senderId: 'ai', senderName: 'Opsenza AI', senderRole: 'support', content: 'Based on similar tickets, KB5034441 has a known conflict with Cisco AnyConnect 4.x. Suggested fix: Uninstall the update and wait for Cisco patch 4.10.08.', createdAt: '2025-06-09T09:01:00Z', isAI: true },
    ]
  },
  {
    id: 'TKT-002', title: 'Suspicious Login Attempts - Possible Breach', description: 'Multiple failed login attempts from IP 185.220.101.x (TOR exit node). Account flagged: david.kim@company.com. Occurred at 2:47 AM.', status: 'in_progress', priority: 'critical', category: 'Security', submittedBy: 'u7', assignedTo: 'u3', department: 'Finance', createdAt: '2025-06-09T07:00:00Z', updatedAt: '2025-06-09T09:30:00Z', slaDeadline: '2025-06-09T11:00:00Z', slaBreached: false, tags: ['security', 'breach', 'authentication'], sentiment: 'angry', riskScore: 95, riskLevel: 'critical', aiSummary: 'Critical security incident: brute force attack from TOR node targeting Finance account. Immediate account lockout recommended.', messages: []
  },
  {
    id: 'TKT-003', title: 'Email Not Syncing on Mobile - Outlook App', description: 'Outlook on iOS stopped syncing emails since this morning. Calendar still works. Error: "Cannot connect to Exchange Server"', status: 'in_progress', priority: 'high', category: 'Email', submittedBy: 'u2', assignedTo: 'u4', department: 'Marketing', createdAt: '2025-06-09T09:00:00Z', updatedAt: '2025-06-09T10:00:00Z', slaDeadline: '2025-06-09T17:00:00Z', slaBreached: false, tags: ['email', 'mobile', 'outlook'], sentiment: 'frustrated', riskScore: 35, riskLevel: 'low', aiSummary: 'iOS Outlook sync issue affecting Marketing. Exchange server connection failure. Likely certificate or auth token expiry.', messages: []
  },
  {
    id: 'TKT-004', title: 'Printer Not Found on Network After Floor Move', description: 'After moving to floor 3, HP LaserJet Pro MFP M428 is not discoverable on the network. Other devices on same floor work fine.', status: 'open', priority: 'medium', category: 'Hardware', submittedBy: 'u8', assignedTo: 'u6', department: 'HR', createdAt: '2025-06-09T08:00:00Z', updatedAt: '2025-06-09T08:00:00Z', slaDeadline: '2025-06-10T08:00:00Z', slaBreached: false, tags: ['printer', 'network', 'hardware'], sentiment: 'neutral', riskScore: 15, riskLevel: 'none', aiSummary: 'Printer discovery issue post-office relocation. Likely VLAN misconfiguration or IP assignment needed.', messages: []
  },
  {
    id: 'TKT-005', title: 'Salesforce CRM Slow Load Times - Dashboard Timeout', description: 'Salesforce dashboards taking 45+ seconds to load. Reports timing out. Affected 15+ sales reps. Issue started after yesterday\'s Salesforce release.', status: 'resolved', priority: 'high', category: 'Software', submittedBy: 'u2', assignedTo: 'u4', department: 'Marketing', createdAt: '2025-06-08T14:00:00Z', updatedAt: '2025-06-09T07:00:00Z', resolvedAt: '2025-06-09T07:00:00Z', slaDeadline: '2025-06-09T02:00:00Z', slaBreached: false, tags: ['salesforce', 'performance', 'crm'], sentiment: 'neutral', riskScore: 45, riskLevel: 'medium', aiSummary: 'Salesforce performance degradation resolved by disabling the newly released Lightning Component that caused API throttling.', messages: []
  },
  {
    id: 'TKT-006', title: 'Password Reset Not Working - MFA Loop', description: 'Cannot reset password. After entering email, receive MFA code, but system loops back to the start. Tried 3 different browsers.', status: 'open', priority: 'medium', category: 'Authentication', submittedBy: 'u1', department: 'Engineering', createdAt: '2025-06-09T11:00:00Z', updatedAt: '2025-06-09T11:00:00Z', slaDeadline: '2025-06-10T11:00:00Z', slaBreached: false, tags: ['password', 'mfa', 'auth'], sentiment: 'frustrated', riskScore: 40, riskLevel: 'medium', aiSummary: 'Password reset flow broken with MFA loop. Possible session state issue in authentication middleware.', messages: []
  },
  {
    id: 'TKT-007', title: 'AWS S3 Bucket Permissions - Data Leak Risk', description: 'Security scan detected S3 bucket "prod-marketing-assets" is publicly accessible. Contains customer data. Immediate action required.', status: 'escalated', priority: 'critical', category: 'Cloud', submittedBy: 'u5', assignedTo: 'u3', department: 'IT Operations', createdAt: '2025-06-09T06:00:00Z', updatedAt: '2025-06-09T06:30:00Z', slaDeadline: '2025-06-09T10:00:00Z', slaBreached: true, tags: ['aws', 's3', 'security', 'data-leak'], sentiment: 'angry', riskScore: 98, riskLevel: 'critical', aiSummary: 'CRITICAL: Public S3 bucket with customer data detected. Immediate bucket policy remediation required. GDPR breach risk.', messages: []
  },
];

export const mockDepartments: Department[] = [
  { id: 'd1', name: 'Engineering', manager: 'Alex Chen', memberCount: 45, ticketCount: 127, avgResolutionTime: '3.2h' },
  { id: 'd2', name: 'Marketing', manager: 'Sarah Miller', memberCount: 23, ticketCount: 89, avgResolutionTime: '4.8h' },
  { id: 'd3', name: 'Finance', manager: 'David Kim', memberCount: 18, ticketCount: 56, avgResolutionTime: '2.9h' },
  { id: 'd4', name: 'HR', manager: 'Lisa Thompson', memberCount: 12, ticketCount: 34, avgResolutionTime: '5.1h' },
  { id: 'd5', name: 'IT Operations', manager: 'Marcus Johnson', memberCount: 8, ticketCount: 203, avgResolutionTime: '1.8h' },
  { id: 'd6', name: 'Sales', manager: 'Chris Park', memberCount: 38, ticketCount: 112, avgResolutionTime: '3.7h' },
];

export const mockKnowledgeBase: KnowledgeArticle[] = [
  { id: 'kb1', title: 'VPN Setup Guide for Remote Workers', content: 'Complete guide for setting up Cisco AnyConnect VPN...', category: 'Network', tags: ['vpn', 'remote', 'cisco'], views: 1247, helpful: 234, createdAt: '2025-01-15', updatedAt: '2025-05-20' },
  { id: 'kb2', title: 'How to Reset Your Password with MFA', content: 'Step-by-step password reset process...', category: 'Authentication', tags: ['password', 'mfa', 'security'], views: 3891, helpful: 567, createdAt: '2025-02-01', updatedAt: '2025-06-01' },
  { id: 'kb3', title: 'Email Client Configuration - Exchange Setup', content: 'Configure Outlook, mobile, and web clients...', category: 'Email', tags: ['outlook', 'exchange', 'email'], views: 2156, helpful: 389, createdAt: '2025-01-20', updatedAt: '2025-05-15' },
  { id: 'kb4', title: 'AWS Security Best Practices', content: 'S3 bucket policies, IAM roles, security groups...', category: 'Cloud', tags: ['aws', 'security', 's3'], views: 876, helpful: 145, createdAt: '2025-03-10', updatedAt: '2025-06-05' },
  { id: 'kb5', title: 'Printer Network Configuration Guide', content: 'Setup network printers across VLANs...', category: 'Hardware', tags: ['printer', 'network', 'hardware'], views: 654, helpful: 98, createdAt: '2025-02-15', updatedAt: '2025-04-20' },
  { id: 'kb6', title: 'Incident Response Playbook', content: 'Step-by-step incident response procedures...', category: 'Security', tags: ['incident', 'response', 'playbook'], views: 432, helpful: 87, createdAt: '2025-01-05', updatedAt: '2025-06-01' },
];

export const mockAnalytics: AnalyticsData = {
  ticketsByDay: [
    { date: 'Jun 3', open: 24, resolved: 19, critical: 3 },
    { date: 'Jun 4', open: 31, resolved: 27, critical: 5 },
    { date: 'Jun 5', open: 18, resolved: 22, critical: 2 },
    { date: 'Jun 6', open: 27, resolved: 24, critical: 4 },
    { date: 'Jun 7', open: 35, resolved: 29, critical: 6 },
    { date: 'Jun 8', open: 22, resolved: 31, critical: 3 },
    { date: 'Jun 9', open: 29, resolved: 18, critical: 7 },
  ],
  ticketsByCategory: [
    { name: 'Network', value: 28, color: '#3d6cff' },
    { name: 'Software', value: 22, color: '#7c5cfc' },
    { name: 'Hardware', value: 18, color: '#10b981' },
    { name: 'Security', value: 15, color: '#ef4444' },
    { name: 'Email', value: 11, color: '#f59e0b' },
    { name: 'Other', value: 6, color: '#6b7a99' },
  ],
  ticketsByPriority: [
    { priority: 'Critical', count: 12 },
    { priority: 'High', count: 34 },
    { priority: 'Medium', count: 67 },
    { priority: 'Low', count: 89 },
  ],
  resolutionTime: [
    { month: 'Jan', avg: 4.2 },
    { month: 'Feb', avg: 3.8 },
    { month: 'Mar', avg: 3.5 },
    { month: 'Apr', avg: 3.1 },
    { month: 'May', avg: 2.9 },
    { month: 'Jun', avg: 2.4 },
  ],
  teamPerformance: [
    { name: 'James Wilson', resolved: 247, avgTime: 1.2, satisfaction: 94 },
    { name: 'Priya Patel', resolved: 312, avgTime: 0.9, satisfaction: 97 },
    { name: 'Elena Rodriguez', resolved: 189, avgTime: 1.5, satisfaction: 91 },
  ],
  aiMetrics: [
    { metric: 'AI Accuracy', value: 94.2, change: 2.1 },
    { metric: 'Auto-Resolved', value: 31.5, change: 5.3 },
    { metric: 'Suggestion Used', value: 67.8, change: 3.2 },
    { metric: 'Avg Priority Precision', value: 96.1, change: 0.8 },
  ],
  slaCompliance: [
    { week: 'W1', compliant: 87, breached: 13 },
    { week: 'W2', compliant: 91, breached: 9 },
    { week: 'W3', compliant: 85, breached: 15 },
    { week: 'W4', compliant: 93, breached: 7 },
  ],
};

export const mockIncidents: Incident[] = [
  { id: 'INC-001', title: 'Payment Gateway Timeout - Stripe API', severity: 'P1', status: 'active', affectedSystems: ['Payment', 'Checkout', 'Orders'], startTime: '2025-06-09T08:00:00Z', description: 'Stripe API returning 503 errors. Checkout failing for 30% of transactions.', riskType: 'Payment Failure' },
  { id: 'INC-002', title: 'Database Connection Pool Exhausted', severity: 'P2', status: 'investigating', affectedSystems: ['Backend API', 'Database'], startTime: '2025-06-09T09:30:00Z', description: 'PostgreSQL connection pool at 100% utilization. Queries queuing.', riskType: 'System Outage' },
  { id: 'INC-003', title: 'Suspicious Data Exfiltration Detected', severity: 'P1', status: 'investigating', affectedSystems: ['S3', 'Data Pipeline', 'Logs'], startTime: '2025-06-09T06:00:00Z', description: 'Unusual outbound data transfer detected from prod environment. 4.2GB transfer to unknown IP.', riskType: 'Data Leak' },
];

export const statsEmployee = {
  openTickets: 3,
  resolvedTickets: 12,
  criticalTickets: 1,
  avgResponseTime: '2.4h',
};

export const statsSupport = {
  activeIncidents: 3,
  slaAlerts: 7,
  highRiskTickets: 5,
  resolvedToday: 14,
  avgResponseTime: '1.1h',
  ticketQueue: 23,
};

export const statsAdmin = {
  totalUsers: 156,
  totalTickets: 621,
  activeTickets: 89,
  aiAccuracy: 94.2,
  resolutionRate: 87.3,
  departments: 6,
};
