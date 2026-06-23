'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Search, Ticket, AlertTriangle, Clock, ChevronRight, Loader2 } from 'lucide-react';
import { tickets as ticketsApi, getStoredUser } from '@/lib/api';
import type { Ticket as TicketType } from '@/lib/api';
import { formatRelative } from '@/lib/utils';

const priorityStyle: Record<string,{bg:string;color:string;border:string}> = {
  critical:{bg:'#fef2f2',color:'#dc2626',border:'#fecaca'},
  high:    {bg:'#fffbeb',color:'#d97706',border:'#fde68a'},
  medium:  {bg:'#eff6ff',color:'#2563eb',border:'#bfdbfe'},
  low:     {bg:'#ecfdf5',color:'#059669',border:'#a7f3d0'},
};
const statusStyle: Record<string,{bg:string;color:string;border:string}> = {
  open:       {bg:'#eff6ff',color:'#2563eb',border:'#bfdbfe'},
  in_progress:{bg:'#faf5ff',color:'#7c3aed',border:'#e9d5ff'},
  resolved:   {bg:'#ecfdf5',color:'#059669',border:'#a7f3d0'},
  escalated:  {bg:'#fef2f2',color:'#dc2626',border:'#fecaca'},
  closed:     {bg:'#f8fafc',color:'#64748b',border:'#e2e8f0'},
};

export default function MyTickets() {
  const [allTickets, setAllTickets] = useState<TicketType[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const user = getStoredUser();

  useEffect(() => {
    const load = async () => {
      try {
        const params: any = { limit: 50 };
        if (user?.role === 'employee') params.submitter_id = user.id;
        const data = await ticketsApi.list(params);
        setAllTickets(data);
      } catch(e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const filtered = allTickets.filter(t => {
    const ms = t.title.toLowerCase().includes(search.toLowerCase()) || String(t.id).includes(search);
    const ms2 = statusFilter === 'all' || t.status === statusFilter;
    const mp = priorityFilter === 'all' || t.priority === priorityFilter;
    return ms && ms2 && mp;
  });

  const counts = {
    all: allTickets.length,
    open: allTickets.filter(t=>t.status==='open').length,
    in_progress: allTickets.filter(t=>t.status==='in_progress').length,
    resolved: allTickets.filter(t=>t.status==='resolved').length,
    escalated: allTickets.filter(t=>t.status==='escalated').length,
  };

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'60vh', gap:10, color:'#64748b' }}>
      <Loader2 size={20} style={{ animation:'spin 0.8s linear infinite' }} /> Loading tickets…
    </div>
  );

  return (
    <div style={{ padding:'28px', maxWidth:1100, margin:'0 auto' }} className="page-enter">
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ fontSize:24, fontWeight:800, color:'#0f172a', margin:0, letterSpacing:'-0.02em' }}>My Tickets</h1>
          <p style={{ fontSize:14, color:'#64748b', margin:'4px 0 0' }}>{filtered.length} ticket{filtered.length!==1?'s':''}</p>
        </div>
        <Link href="/tickets/create"
          style={{ display:'inline-flex', alignItems:'center', gap:8, background:'#2563eb', color:'white', fontWeight:600, fontSize:14, padding:'10px 18px', borderRadius:10, textDecoration:'none', boxShadow:'0 2px 8px rgba(37,99,235,0.3)' }}
          onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#1d4ed8'}
          onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='#2563eb'}>
          <Plus size={16} /> New Ticket
        </Link>
      </div>

      {/* Status tabs */}
      <div style={{ display:'flex', gap:6, marginBottom:16, overflowX:'auto', paddingBottom:2 }}>
        {[{key:'all',label:'All'},{key:'open',label:'Open'},{key:'in_progress',label:'In Progress'},{key:'escalated',label:'Escalated'},{key:'resolved',label:'Resolved'}].map(tab => (
          <button key={tab.key} onClick={()=>setStatusFilter(tab.key)}
            style={{ padding:'7px 14px', borderRadius:10, fontSize:13, fontWeight:600, border:'none', cursor:'pointer', whiteSpace:'nowrap', transition:'all .15s', background:statusFilter===tab.key?'#2563eb':'#f1f5f9', color:statusFilter===tab.key?'white':'#64748b', display:'flex', alignItems:'center', gap:6 }}>
            {tab.label}
            <span style={{ fontSize:11, padding:'0 6px', borderRadius:20, background:statusFilter===tab.key?'rgba(255,255,255,0.25)':'#e2e8f0', color:statusFilter===tab.key?'white':'#94a3b8' }}>
              {counts[tab.key as keyof typeof counts]??0}
            </span>
          </button>
        ))}
      </div>

      <div style={{ display:'flex', gap:10, marginBottom:20 }}>
        <div style={{ flex:1, display:'flex', alignItems:'center', gap:8, background:'white', border:'1.5px solid #e2e8f0', borderRadius:10, padding:'9px 14px' }}>
          <Search size={15} style={{ color:'#94a3b8', flexShrink:0 }} />
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search tickets by title or ID…"
            style={{ flex:1, background:'transparent', border:'none', outline:'none', fontSize:14, color:'#0f172a' }} />
        </div>
        <select value={priorityFilter} onChange={e=>setPriorityFilter(e.target.value)}
          style={{ background:'white', border:'1.5px solid #e2e8f0', borderRadius:10, padding:'9px 14px', fontSize:14, color:'#374151', outline:'none', cursor:'pointer', fontWeight:500 }}>
          <option value="all">All Priorities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign:'center', padding:'60px 24px', background:'white', border:'1px solid #e2e8f0', borderRadius:16 }}>
          <Ticket size={40} style={{ color:'#cbd5e1', margin:'0 auto 14px' }} />
          <p style={{ fontSize:16, fontWeight:600, color:'#374151', margin:'0 0 6px' }}>No tickets found</p>
          <p style={{ fontSize:14, color:'#94a3b8', margin:'0 0 20px' }}>Try adjusting your search or filters</p>
          <Link href="/tickets/create" style={{ display:'inline-flex', alignItems:'center', gap:8, background:'#2563eb', color:'white', fontWeight:600, fontSize:14, padding:'10px 20px', borderRadius:10, textDecoration:'none' }}>
            <Plus size={15} /> Create First Ticket
          </Link>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {filtered.map(ticket => {
            const p = priorityStyle[ticket.priority]||priorityStyle.medium;
            const s = statusStyle[ticket.status]||statusStyle.open;
            return (
              <Link key={ticket.id} href={`/tickets/${ticket.id}`} style={{ textDecoration:'none' }}>
                <div style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:14, padding:'16px 20px', display:'flex', alignItems:'center', gap:16, transition:'all .2s', cursor:'pointer' }}
                  onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.borderColor='#c7d2fe';(e.currentTarget as HTMLElement).style.boxShadow='0 4px 12px rgba(0,0,0,0.07)';}}
                  onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.borderColor='#e2e8f0';(e.currentTarget as HTMLElement).style.boxShadow='none';}}>
                  <div style={{ width:4, height:44, borderRadius:2, background:p.color, flexShrink:0 }} />
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:5, flexWrap:'wrap' }}>
                      <span style={{ fontSize:11, fontFamily:'monospace', color:'#94a3b8', fontWeight:600 }}>#{ticket.id}</span>
                      <span style={{ fontSize:11, fontWeight:700, padding:'2px 8px', borderRadius:20, background:p.bg, color:p.color, border:`1px solid ${p.border}` }}>{ticket.priority}</span>
                      <span style={{ fontSize:11, fontWeight:600, padding:'2px 8px', borderRadius:20, background:s.bg, color:s.color, border:`1px solid ${s.border}` }}>{ticket.status.replace('_',' ')}</span>
                      {ticket.sla_breached && (
                        <span style={{ fontSize:11, fontWeight:700, padding:'2px 8px', borderRadius:20, background:'#fef2f2', color:'#dc2626', border:'1px solid #fecaca', display:'flex', alignItems:'center', gap:3 }}>
                          <AlertTriangle size={10} /> SLA
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize:14, fontWeight:600, color:'#0f172a', margin:'0 0 4px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{ticket.title}</p>
                    <div style={{ display:'flex', gap:12, fontSize:12, color:'#94a3b8', flexWrap:'wrap' }}>
                      <span>{ticket.category||'—'}</span><span>·</span>
                      <span>{ticket.department||'—'}</span><span>·</span>
                      <span style={{ display:'flex', alignItems:'center', gap:4 }}><Clock size={11} /> {formatRelative(ticket.created_at)}</span>
                    </div>
                  </div>
                  {ticket.risk_score > 0 && (
                    <div style={{ textAlign:'center', flexShrink:0 }}>
                      <p style={{ fontSize:18, fontWeight:800, margin:0, color:ticket.risk_score>70?'#dc2626':ticket.risk_score>40?'#d97706':'#059669' }}>{ticket.risk_score}%</p>
                      <p style={{ fontSize:10, color:'#94a3b8', margin:'1px 0 0' }}>risk</p>
                    </div>
                  )}
                  <ChevronRight size={16} style={{ color:'#cbd5e1', flexShrink:0 }} />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}