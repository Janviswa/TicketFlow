'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Brain, Loader2, UserCheck, X, CheckCircle2, ChevronDown } from 'lucide-react';
import { tickets as ticketsApi, users as usersApi, ai } from '@/lib/api';
import type { Ticket, User } from '@/lib/api';
import { formatRelative } from '@/lib/utils';

const pStyle: Record<string,{bg:string;color:string;border:string}> = {
  critical:{bg:'#fef2f2',color:'#dc2626',border:'#fecaca'},
  high:    {bg:'#fffbeb',color:'#d97706',border:'#fde68a'},
  medium:  {bg:'#eff6ff',color:'#2563eb',border:'#bfdbfe'},
  low:     {bg:'#ecfdf5',color:'#059669',border:'#a7f3d0'},
};
const sStyle: Record<string,{bg:string;color:string}> = {
  open:       {bg:'#eff6ff',color:'#2563eb'},
  in_progress:{bg:'#faf5ff',color:'#7c3aed'},
  escalated:  {bg:'#fef2f2',color:'#dc2626'},
  resolved:   {bg:'#ecfdf5',color:'#059669'},
  closed:     {bg:'#f8fafc',color:'#64748b'},
};

export default function TicketQueue() {
  const [allTickets, setAllTickets] = useState<Ticket[]>([]);
  const [agents, setAgents] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [autoAssigning, setAutoAssigning] = useState(false);
  const [autoAssignResult, setAutoAssignResult] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'risk'|'priority'|'created'>('risk');
  const [agentFilter, setAgentFilter] = useState<string>('all'); // 'all' | 'unassigned' | agent id string
  const [selected, setSelected] = useState<number[]>([]);
  const [assignModal, setAssignModal] = useState<{ ticketId: number; title: string } | null>(null);
  const [assigningAgent, setAssigningAgent] = useState<number | ''>('');
  const [assigning, setAssigning] = useState(false);

  useEffect(() => {
    Promise.all([
      ticketsApi.list({ limit: 100 }),
      usersApi.list('support'),
    ]).then(([tix, agts]) => {
      setAllTickets(tix);
      setAgents(agts);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const filtered = [...allTickets]
    .filter(t => {
      const matchSearch = t.title.toLowerCase().includes(search.toLowerCase()) || String(t.id).includes(search);
      const matchAgent = agentFilter === 'all'
        ? true
        : agentFilter === 'unassigned'
          ? !t.assignee_id
          : String(t.assignee_id) === agentFilter;
      return matchSearch && matchAgent;
    })
    .sort((a, b) => {
      if (sort === 'risk') return (b.risk_score||0) - (a.risk_score||0);
      if (sort === 'priority') { const o:{[k:string]:number}={critical:0,high:1,medium:2,low:3}; return (o[a.priority]??3)-(o[b.priority]??3); }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  const toggle = (id: number) => setSelected(p => p.includes(id) ? p.filter(x=>x!==id) : [...p, id]);

  const handleAutoAssign = async () => {
    setAutoAssigning(true);
    setAutoAssignResult(null);
    try {
      const unassigned = allTickets.filter(t => !t.assignee_id && (t.status === 'open' || t.status === 'in_progress'));
      const toAssign = unassigned.slice(0, 5);
      let assigned = 0;
      for (const t of toAssign) {
        try {
          const result = await ai.assign(t.id, t.category || 'General', t.priority);
          if (result?.agent_id) {
            await ticketsApi.update(t.id, { assignee_id: result.agent_id, status: 'in_progress' });
            assigned++;
          }
        } catch { /* skip individual */ }
      }
      const fresh = await ticketsApi.list({ limit: 100 });
      setAllTickets(fresh);
      setAutoAssignResult(`✓ Auto-assigned ${assigned} of ${toAssign.length} unassigned tickets`);
      setTimeout(() => setAutoAssignResult(null), 4000);
    } catch(e) { console.error(e); }
    finally { setAutoAssigning(false); }
  };

  const handleBulkAssign = async () => {
    if (!assigningAgent || selected.length === 0) return;
    setAssigning(true);
    try {
      await Promise.all(selected.map(id => ticketsApi.update(id, { assignee_id: Number(assigningAgent), status: 'in_progress' })));
      const fresh = await ticketsApi.list({ limit: 100 });
      setAllTickets(fresh);
      setSelected([]);
      setAssigningAgent('');
    } catch(e: any) { alert(e.message); }
    finally { setAssigning(false); }
  };

  const handleSingleAssign = async () => {
    if (!assignModal || !assigningAgent) return;
    setAssigning(true);
    try {
      await ticketsApi.update(assignModal.ticketId, { assignee_id: Number(assigningAgent), status: 'in_progress' });
      const fresh = await ticketsApi.list({ limit: 100 });
      setAllTickets(fresh);
      setAssignModal(null);
      setAssigningAgent('');
    } catch(e: any) { alert(e.message); }
    finally { setAssigning(false); }
  };

  // Count per agent for filter badges
  const unassignedCount = allTickets.filter(t => !t.assignee_id).length;

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'60vh', gap:10, color:'#64748b' }}>
      <Loader2 size={20} style={{ animation:'spin 0.8s linear infinite' }} /> Loading queue…
    </div>
  );

  return (
    <div style={{ padding:'28px', maxWidth:1200, margin:'0 auto' }} className="page-enter">

      {/* Assign Modal */}
      {assignModal && (
        <div style={{ position:'fixed', inset:0, zIndex:999, display:'flex', alignItems:'center', justifyContent:'center' }}>
          <div style={{ position:'absolute', inset:0, background:'rgba(15,23,42,0.45)', backdropFilter:'blur(4px)' }} onClick={()=>{ setAssignModal(null); setAssigningAgent(''); }} />
          <div style={{ position:'relative', background:'white', borderRadius:20, padding:28, maxWidth:400, width:'90%', boxShadow:'0 20px 60px rgba(0,0,0,0.2)' }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
              <h3 style={{ fontSize:16, fontWeight:700, color:'#0f172a', margin:0 }}>Assign Ticket</h3>
              <button onClick={()=>{ setAssignModal(null); setAssigningAgent(''); }} style={{ background:'none', border:'none', cursor:'pointer', color:'#94a3b8' }}><X size={18}/></button>
            </div>
            <p style={{ fontSize:13, color:'#64748b', margin:'0 0 16px', fontWeight:500 }}>{assignModal.title}</p>
            <label style={{ fontSize:12, fontWeight:600, color:'#374151', display:'block', marginBottom:6 }}>Select Agent</label>
            <select value={assigningAgent} onChange={e=>setAssigningAgent(Number(e.target.value))}
              style={{ width:'100%', background:'#f8fafc', border:'1.5px solid #e2e8f0', borderRadius:10, padding:'10px 14px', fontSize:14, color:'#0f172a', outline:'none', marginBottom:16 }}>
              <option value="">Choose agent…</option>
              {agents.map(a => (
                <option key={a.id} value={a.id}>{a.name} ({a.department || 'IT'})</option>
              ))}
            </select>
            <div style={{ display:'flex', gap:10 }}>
              <button onClick={handleSingleAssign} disabled={!assigningAgent || assigning}
                style={{ flex:1, background:'#2563eb', color:'white', border:'none', borderRadius:10, padding:'10px', fontSize:14, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:7, opacity:!assigningAgent?0.5:1 }}>
                {assigning ? <><Loader2 size={14} style={{ animation:'spin 0.8s linear infinite' }} /> Assigning…</> : <><CheckCircle2 size={14}/> Assign</>}
              </button>
              <button onClick={()=>{ setAssignModal(null); setAssigningAgent(''); }} style={{ flex:1, background:'#f1f5f9', color:'#64748b', border:'none', borderRadius:10, padding:'10px', fontSize:14, fontWeight:600, cursor:'pointer' }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ fontSize:24, fontWeight:800, color:'#0f172a', margin:0, letterSpacing:'-0.02em' }}>Ticket Queue</h1>
          <p style={{ fontSize:14, color:'#64748b', margin:'4px 0 0' }}>{filtered.length} of {allTickets.length} tickets · sorted by {sort}</p>
        </div>
        <div style={{ display:'flex', gap:10, alignItems:'center', flexWrap:'wrap' }}>
          {autoAssignResult && (
            <span style={{ fontSize:13, color:'#059669', background:'#ecfdf5', padding:'6px 12px', borderRadius:8, fontWeight:600, border:'1px solid #a7f3d0' }}>{autoAssignResult}</span>
          )}
          {selected.length > 0 && (
            <div style={{ display:'flex', gap:8, alignItems:'center', background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:10, padding:'4px 12px 4px 8px' }}>
              <select value={assigningAgent} onChange={e=>setAssigningAgent(Number(e.target.value))}
                style={{ background:'transparent', border:'none', outline:'none', fontSize:13, color:'#374151', cursor:'pointer' }}>
                <option value="">Assign {selected.length} to…</option>
                {agents.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
              <button onClick={handleBulkAssign} disabled={!assigningAgent || assigning}
                style={{ background:'#2563eb', color:'white', border:'none', borderRadius:8, padding:'6px 14px', fontSize:12, fontWeight:600, cursor:'pointer', opacity:!assigningAgent?0.5:1 }}>
                {assigning ? 'Assigning…' : 'Assign'}
              </button>
            </div>
          )}
          <button onClick={handleAutoAssign} disabled={autoAssigning}
            style={{ background:'#2563eb', color:'white', border:'none', borderRadius:10, padding:'9px 16px', fontSize:13, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:7 }}>
            {autoAssigning ? <Loader2 size={14} style={{ animation:'spin 0.8s linear infinite' }} /> : <Brain size={14} />}
            AI Auto-Assign
          </button>
        </div>
      </div>

      {/* Filters Row */}
      <div style={{ display:'flex', gap:10, marginBottom:20, flexWrap:'wrap', alignItems:'center' }}>
        {/* Search */}
        <div style={{ flex:1, minWidth:220, display:'flex', alignItems:'center', gap:8, background:'white', border:'1.5px solid #e2e8f0', borderRadius:10, padding:'9px 14px' }}>
          <Search size={15} style={{ color:'#94a3b8', flexShrink:0 }} />
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by ID or title…"
            style={{ flex:1, background:'transparent', border:'none', outline:'none', fontSize:14, color:'#0f172a' }} />
        </div>

        {/* Agent filter */}
        <div style={{ display:'flex', gap:4, background:'#f1f5f9', borderRadius:10, padding:4, flexWrap:'wrap' }}>
          <button onClick={()=>setAgentFilter('all')}
            style={{ padding:'6px 12px', borderRadius:8, fontSize:12, fontWeight:600, border:'none', cursor:'pointer', transition:'all .15s', background:agentFilter==='all'?'white':'transparent', color:agentFilter==='all'?'#0f172a':'#64748b', boxShadow:agentFilter==='all'?'0 1px 3px rgba(0,0,0,0.1)':'none' }}>
            All ({allTickets.length})
          </button>
          <button onClick={()=>setAgentFilter('unassigned')}
            style={{ padding:'6px 12px', borderRadius:8, fontSize:12, fontWeight:600, border:'none', cursor:'pointer', transition:'all .15s', background:agentFilter==='unassigned'?'white':'transparent', color:agentFilter==='unassigned'?'#d97706':'#64748b', boxShadow:agentFilter==='unassigned'?'0 1px 3px rgba(0,0,0,0.1)':'none' }}>
            Unassigned ({unassignedCount})
          </button>
          {agents.map(a => {
            const count = allTickets.filter(t => t.assignee_id === a.id).length;
            const isActive = agentFilter === String(a.id);
            return (
              <button key={a.id} onClick={()=>setAgentFilter(String(a.id))}
                style={{ padding:'6px 12px', borderRadius:8, fontSize:12, fontWeight:600, border:'none', cursor:'pointer', transition:'all .15s', background:isActive?'white':'transparent', color:isActive?'#2563eb':'#64748b', boxShadow:isActive?'0 1px 3px rgba(0,0,0,0.1)':'none', display:'flex', alignItems:'center', gap:5 }}>
                {a.name.split(' ')[0]}
                <span style={{ fontSize:10, background:isActive?'#eff6ff':'#e2e8f0', color:isActive?'#2563eb':'#94a3b8', padding:'1px 5px', borderRadius:10, fontWeight:700 }}>{count}</span>
              </button>
            );
          })}
        </div>

        {/* Sort */}
        <div style={{ display:'flex', gap:4, background:'#f1f5f9', borderRadius:10, padding:4 }}>
          {(['risk','priority','created'] as const).map(s => (
            <button key={s} onClick={()=>setSort(s)}
              style={{ padding:'6px 12px', borderRadius:8, fontSize:12, fontWeight:600, border:'none', cursor:'pointer', textTransform:'capitalize', transition:'all .15s', background:sort===s?'white':'transparent', color:sort===s?'#0f172a':'#64748b', boxShadow:sort===s?'0 1px 3px rgba(0,0,0,0.1)':'none' }}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:16, overflow:'hidden' }}>
        <div style={{ display:'grid', gridTemplateColumns:'36px 70px 1fr 90px 100px 90px 100px 80px', gap:8, padding:'10px 16px', background:'#f8fafc', borderBottom:'1px solid #e2e8f0', alignItems:'center' }}>
          <input type="checkbox" onChange={e=>setSelected(e.target.checked?filtered.map(t=>t.id):[])} style={{ cursor:'pointer' }} />
          {['ID','Title','Priority','Status','Risk','Assigned To','Action'].map(h=>(
            <span key={h} style={{ fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.06em' }}>{h}</span>
          ))}
        </div>

        {filtered.map(ticket => {
          const p = pStyle[ticket.priority]||pStyle.medium;
          const s = sStyle[ticket.status]||sStyle.open;
          const risk = ticket.risk_score||0;
          const assignedAgent = agents.find(a => a.id === ticket.assignee_id);
          return (
            <div key={ticket.id}
              style={{ display:'grid', gridTemplateColumns:'36px 70px 1fr 90px 100px 90px 100px 80px', gap:8, padding:'12px 16px', borderBottom:'1px solid #f1f5f9', alignItems:'center', background:'white', transition:'background .1s' }}
              onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#f8fafc'}
              onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='white'}>
              <input type="checkbox" checked={selected.includes(ticket.id)} onChange={()=>toggle(ticket.id)} style={{ cursor:'pointer' }} />
              <span style={{ fontSize:11, fontFamily:'monospace', color:'#94a3b8' }}>#{ticket.id}</span>
              <div style={{ minWidth:0 }}>
                <Link href={`/tickets/${ticket.id}`} style={{ textDecoration:'none' }}>
                  <p style={{ fontSize:13, fontWeight:600, color:'#0f172a', margin:'0 0 2px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', cursor:'pointer' }}
                    onMouseEnter={e=>(e.currentTarget as HTMLElement).style.color='#2563eb'}
                    onMouseLeave={e=>(e.currentTarget as HTMLElement).style.color='#0f172a'}>
                    {ticket.title}
                  </p>
                </Link>
                <p style={{ fontSize:11, color:'#94a3b8', margin:0 }}>{ticket.department||'—'}</p>
              </div>
              <span style={{ fontSize:11, fontWeight:700, padding:'3px 8px', borderRadius:20, background:p.bg, color:p.color, border:`1px solid ${p.border}`, display:'inline-block' }}>{ticket.priority}</span>
              <span style={{ fontSize:11, fontWeight:600, padding:'3px 8px', borderRadius:20, background:s.bg, color:s.color, display:'inline-block' }}>{ticket.status.replace('_',' ')}</span>
              <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                <div style={{ flex:1, height:5, background:'#f1f5f9', borderRadius:3, overflow:'hidden' }}>
                  <div style={{ height:'100%', width:`${risk}%`, background:risk>70?'#dc2626':risk>40?'#d97706':'#059669', borderRadius:3 }} />
                </div>
                <span style={{ fontSize:11, fontWeight:700, color:risk>70?'#dc2626':risk>40?'#d97706':'#059669', minWidth:30 }}>{risk}%</span>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:5, minWidth:0 }}>
                {assignedAgent ? (
                  <>
                    <div style={{ width:20, height:20, borderRadius:'50%', background:'#2563eb', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontSize:9, fontWeight:700, flexShrink:0 }}>
                      {assignedAgent.name[0]}
                    </div>
                    <span style={{ fontSize:12, color:'#374151', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{assignedAgent.name.split(' ')[0]}</span>
                  </>
                ) : (
                  <span style={{ fontSize:11, color:'#d97706', fontWeight:600 }}>Unassigned</span>
                )}
              </div>
              <button
                onClick={()=>{ setAssignModal({ ticketId:ticket.id, title:ticket.title }); setAssigningAgent(''); }}
                style={{ background:'#f1f5f9', color:'#374151', border:'1px solid #e2e8f0', borderRadius:8, padding:'5px 10px', fontSize:11, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:4, transition:'all .15s', whiteSpace:'nowrap' }}
                onMouseEnter={e=>{ (e.currentTarget as HTMLElement).style.background='#eef2ff'; (e.currentTarget as HTMLElement).style.color='#4f46e5'; (e.currentTarget as HTMLElement).style.borderColor='#c7d2fe'; }}
                onMouseLeave={e=>{ (e.currentTarget as HTMLElement).style.background='#f1f5f9'; (e.currentTarget as HTMLElement).style.color='#374151'; (e.currentTarget as HTMLElement).style.borderColor='#e2e8f0'; }}>
                <UserCheck size={12}/> Assign
              </button>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div style={{ textAlign:'center', padding:'48px', color:'#94a3b8', fontSize:14 }}>
            No tickets found{agentFilter !== 'all' ? ' for this filter.' : '.'}
          </div>
        )}
      </div>
    </div>
  );
}
