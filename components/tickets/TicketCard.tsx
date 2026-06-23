'use client';
import { Ticket } from '@/lib/types';
import { Badge, Card, Avatar, ProgressBar } from '@/components/ui';
import { getStatusColor, getPriorityColor, getSentimentEmoji, formatRelative, getRiskColor } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { Clock, AlertTriangle, Brain, ChevronRight } from 'lucide-react';
import Link from 'next/link';

export function TicketCard({ ticket, showAssignee = false }: { ticket: Ticket; showAssignee?: boolean }) {
  const statusCls = getStatusColor(ticket.status);
  const priorityCls = getPriorityColor(ticket.priority);

  return (
    <Link href={`/tickets/${ticket.id}`}>
      <Card className="card-hover group cursor-pointer">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="text-xs font-mono text-[var(--muted)]">{ticket.id}</span>
              <Badge className={statusCls}>{ticket.status.replace('_', ' ')}</Badge>
              <Badge className={priorityCls}>{ticket.priority}</Badge>
              {ticket.slaBreached && (
                <Badge className="badge-critical flex items-center gap-1">
                  <AlertTriangle size={10} />SLA Breached
                </Badge>
              )}
            </div>
            <h3 className="text-sm font-semibold text-[var(--foreground)] truncate group-hover:text-[var(--accent)] transition-colors">
              {ticket.title}
            </h3>
          </div>
          <ChevronRight size={16} className="text-[var(--muted)] flex-shrink-0 group-hover:text-[var(--accent)] transition-colors" />
        </div>
        
        <p className="text-xs text-[var(--muted)] line-clamp-2 mb-3">{ticket.description}</p>
        
        {/* AI Insights Row */}
        {(ticket.sentiment || ticket.riskScore !== undefined) && (
          <div className="flex items-center gap-3 mb-3 p-2 bg-[var(--surface)] rounded-lg">
            <Brain size={13} className="text-[var(--accent)] flex-shrink-0" />
            <div className="flex items-center gap-4 flex-1 flex-wrap">
              {ticket.sentiment && (
                <span className="text-xs text-[var(--muted)]">
                  {getSentimentEmoji(ticket.sentiment || '')} {ticket.sentiment}
                </span>
              )}
              {ticket.riskScore !== undefined && (
                <div className="flex items-center gap-2 flex-1">
                  <span className="text-xs text-[var(--muted)]">Risk</span>
                  <ProgressBar value={ticket.riskScore} color={getRiskColor(ticket.riskLevel || 'none')} className="flex-1 max-w-20" />
                  <span className="text-xs font-medium" style={{ color: getRiskColor(ticket.riskLevel || 'none') }}>
                    {ticket.riskScore}%
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-[var(--muted)]">
          <div className="flex items-center gap-3">
            {ticket.assignedUser && showAssignee && (
              <div className="flex items-center gap-1.5">
                <Avatar name={ticket.assignedUser.name} size="sm" className="w-5 h-5 text-[10px]" />
                <span>{ticket.assignedUser.name}</span>
              </div>
            )}
            <span className="flex items-center gap-1">
              <Clock size={11} />
              {formatRelative(ticket.createdAt)}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <span className="bg-[var(--surface)] px-2 py-0.5 rounded-full">{ticket.category}</span>
          </div>
        </div>
      </Card>
    </Link>
  );
}

export function TicketRow({ ticket }: { ticket: Ticket }) {
  const statusCls = getStatusColor(ticket.status);
  const priorityCls = getPriorityColor(ticket.priority);

  return (
    <Link href={`/tickets/${ticket.id}`}>
      <div className="flex items-center gap-4 px-4 py-3 hover:bg-[var(--surface-2)] transition-all cursor-pointer border-b border-[var(--border)] last:border-0 group">
        <div className="flex-shrink-0 w-24">
          <span className="text-xs font-mono text-[var(--muted)]">{ticket.id}</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-[var(--foreground)] truncate group-hover:text-[var(--accent)] transition-colors">{ticket.title}</p>
          <p className="text-xs text-[var(--muted)]">{ticket.department} · {ticket.category}</p>
        </div>
        <Badge className={priorityCls}>{ticket.priority}</Badge>
        <Badge className={statusCls}>{ticket.status.replace('_', ' ')}</Badge>
        {ticket.riskScore !== undefined && (
          <div className="flex items-center gap-2 w-24 hidden md:flex">
            <ProgressBar value={ticket.riskScore} color={getRiskColor(ticket.riskLevel || 'none')} />
            <span className="text-xs w-8 text-right" style={{ color: getRiskColor(ticket.riskLevel || 'none') }}>
              {ticket.riskScore}%
            </span>
          </div>
        )}
        <span className="text-xs text-[var(--muted)] w-20 text-right hidden lg:block">{formatRelative(ticket.createdAt)}</span>
      </div>
    </Link>
  );
}

export function AIInsightPanel({ ticket }: { ticket: Ticket }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-7 h-7 rounded-lg bg-[var(--accent)]/20 flex items-center justify-center">
          <Brain size={14} className="text-[var(--accent)]" />
        </div>
        <h3 className="text-sm font-semibold text-[var(--foreground)]">AI Analysis</h3>
        <Badge className="badge-open text-[10px] px-1.5 py-0.5 ml-auto">Live</Badge>
      </div>

      {ticket.aiSummary && (
        <div className="bg-[var(--surface)] rounded-xl p-3 border border-[var(--border)]">
          <p className="text-xs font-semibold text-[var(--accent)] mb-2 uppercase tracking-wide">Summary</p>
          <p className="text-sm text-[var(--foreground)] leading-relaxed">{ticket.aiSummary}</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <div className="bg-[var(--surface)] rounded-xl p-3 border border-[var(--border)]">
          <p className="text-xs text-[var(--muted)] mb-1">Sentiment</p>
          <p className="text-sm font-medium text-[var(--foreground)] capitalize">
            {getSentimentEmoji(ticket.sentiment)} {ticket.sentiment}
          </p>
        </div>
        <div className="bg-[var(--surface)] rounded-xl p-3 border border-[var(--border)]">
          <p className="text-xs text-[var(--muted)] mb-1">Risk Score</p>
          <div className="flex items-center gap-2">
            <p className="text-sm font-bold" style={{ color: getRiskColor(ticket.riskLevel || 'none') }}>
              {ticket.riskScore}%
            </p>
            <Badge className={cn('text-[10px]', ticket.riskLevel === 'critical' ? 'badge-critical' : ticket.riskLevel === 'high' ? 'badge-high' : 'badge-low')}>
              {ticket.riskLevel}
            </Badge>
          </div>
        </div>
      </div>

      {ticket.aiSuggestedReply && (
        <div className="bg-[var(--accent)]/5 border border-[var(--accent)]/20 rounded-xl p-3">
          <p className="text-xs font-semibold text-[var(--accent)] mb-2 uppercase tracking-wide">Suggested Reply</p>
          <p className="text-xs text-[var(--muted)] leading-relaxed italic">"{ticket.aiSuggestedReply}"</p>
        </div>
      )}
    </div>
  );
}
