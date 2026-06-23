'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Ticket, CheckCircle2, AlertTriangle, Clock, Plus, Brain, ChevronRight, TrendingUp, Activity, MessageSquare, Loader2 } from 'lucide-react';
import { TicketTrendChart } from '@/components/charts';
import { tickets as ticketsApi, analytics as analyticsApi, getStoredUser } from '@/lib/api';
import type { Ticket as TicketType } from '@/lib/api';
import { formatRelative } from '@/lib/utils';

const priorityBadge: Record<string,{bg:string;color:string;border:string}> = {
  critical:{bg:'#fef2f2',color:'#dc2626',border:'#fecaca'},
  high:    {bg:'#fffbeb',color:'#d97706',border:'#fde68a'},
  medium:  {bg:'#eff6ff',color:'#2563eb',border:'#bfdbfe'},
  low:     {bg:'#ecfdf5',color:'#059669',border:'#a7f3d0'},
};
const statusBadge: Record<string,{bg:string;color:string;border:string}> = {
  open:       {bg:'#eff6ff',color:'#2563eb',border:'#bfdbfe'},
  in_progress:{bg:'#faf5ff',color:'#7c3aed',border:'#e9d5ff'},
  resolved:   {bg:'#ecfdf5',color:'#059669',border:'#a7f3d0'},
  escalated:  {bg:'#fef2f2',color:'#dc2626',border:'#fecaca'},
  closed:     {bg:'#f8fafc',color:'#64748b',border:'#e2e8f0'},
};

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function EmployeeDashboard() {
  const [myTickets, setMyTickets]   = useState<TicketType[]>([]);
  const [overview, setOverview]     = useState<any>(null);
  const [trendData, setTrendData]   = useState<any[]>([]);
  const [loading, setLoading]       = useState(true);
  const user = getStoredUser();
  const firstName = user?.name?.split(' ')[0] || 'there';

  useEffect(() => {
    if (!user?.id) return;
    const load = async () => {
      try {
        // Fetch ONLY this employee's tickets
        const [myTix, ov] = await Promise.all([
          ticketsApi.list({ submitter_id: user.id, limit: 50 }),
          analyticsApi.overview(),
        ]);
        setMyTickets(myTix);
        setOverview(ov);

        // Build per-employee trend from their own tickets
        const last7: Record<string,{date:string;open:number;resolved:number}> = {};
        for (let i=6; i>=0; i--) {
          const d = new Date(); d.setDate(d.getDate()-i);
          const key = d.toISOString().slice(0,10);
          last7[key] = { date:key, open:0, resolved:0 };
        }
        myTix.forEach(t => {
          const day = t.created_at.slice(0,10);
          if (last7[day]) {
            if (t.status==='resolved'||t.status==='closed') last7[day].resolved++;
            else last7[day].open++;
          }
        });
        setTrendData(Object.values(last7));
      } catch(e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, [user?.id]);

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'60vh', gap:10, color:'#64748b' }}>
      <Loader2 size={20} style={{ animation:'spin 0.8s linear infinite' }} /> Loading…
    </div>
  );

  const openTickets     = myTickets.filter(t=>t.status==='open'||t.status==='in_progress'||t.status==='escalated');
  const resolvedTickets = myTickets.filter(t=>t.status==='resolved'||t.status==='closed');
  const criticalTickets = myTickets.filter(t=>t.priority==='critical'&&t.status!=='resolved'&&t.status!=='closed');
  const myResolutionRate = myTickets.length>0 ? Math.round((resolvedTickets.length/myTickets.length)*100) : 0;

  return (
    <div style={{ padding:'28px', maxWidth:1200, margin:'0 auto' }} className="page-enter">
      {/* Header */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ fontSize:24, fontWeight:800, color:'#0f172a', margin:0, letterSpacing:'-0.02em' }}>
            {greeting()}, {firstName} 👋
          </h1>
          <p style={{ fontSize:14, color:'#64748b', margin:'4px 0 0' }}>Here's what's happening with your tickets today.</p>
        </div>
        <Link href="/tickets/create"
          style={{ display:'inline-flex', alignItems:'center', gap:8, background:'#2563eb', color:'white', fontWeight:600, fontSize:14, padding:'10px 18px', borderRadius:10, textDecoration:'none', boxShadow:'0 2px 8px rgba(37,99,235,0.3)' }}
          onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#1d4ed8'}
          onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='#2563eb'}>
          <Plus size={16}/> New Ticket
        </Link>
      </div>

      {/* AI Banner */}
      <div style={{ background:'linear-gradient(135deg,#eef2ff,#f5f3ff)', border:'1.5px solid #c7d2fe', borderRadius:14, padding:'16px 20px', display:'flex', alignItems:'center', gap:14, marginBottom:24 }}>
        <div style={{ width:40, height:40, borderRadius:12, background:'#4f46e5', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
          <Brain size={20} color="white"/>
        </div>
        <div style={{ flex:1 }}>
          <p style={{ fontSize:11, fontWeight:700, color:'#4f46e5', margin:0, textTransform:'uppercase', letterSpacing:'0.06em' }}>TicketFlow AI</p>
          <p style={{ fontSize:14, color:'#1e1b4b', margin:'2px 0 0', fontWeight:500 }}>
            You have <strong>{openTickets.length}</strong> open ticket{openTickets.length!==1?'s':''}.
            Your resolution rate: <strong>{myResolutionRate}%</strong>.
            {criticalTickets.length>0 && <span style={{ color:'#dc2626' }}> ⚠️ {criticalTickets.length} critical!</span>}
          </p>
        </div>
        <Link href="/assistant"
          style={{ display:'inline-flex', alignItems:'center', gap:6, background:'#4f46e5', color:'white', fontSize:13, fontWeight:600, padding:'8px 16px', borderRadius:8, textDecoration:'none', flexShrink:0 }}
          onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#4338ca'}
          onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='#4f46e5'}>
          <MessageSquare size={14}/> Ask AI
        </Link>
      </div>

      {/* Stats — based on MY tickets only */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:28 }}>
        {[
          { label:'My Open Tickets',  value:openTickets.length,     icon:<Ticket size={18}/>,       color:'#2563eb', sub:'Active' },
          { label:'Resolved',         value:resolvedTickets.length,  icon:<CheckCircle2 size={18}/>, color:'#059669', sub:'All time' },
          { label:'Critical',         value:criticalTickets.length,  icon:<AlertTriangle size={18}/>,color:'#dc2626', sub:'Needs attention' },
          { label:'My Resolution',    value:`${myResolutionRate}%`,  icon:<Clock size={18}/>,        color:'#7c3aed', sub:'Your rate' },
        ].map(s=>(
          <div key={s.label} className="hover-lift" style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:16, padding:20, boxShadow:'0 1px 3px rgba(0,0,0,0.06)' }}>
            <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:12 }}>
              <div style={{ width:40, height:40, borderRadius:12, background:`${s.color}12`, display:'flex', alignItems:'center', justifyContent:'center', color:s.color }}>{s.icon}</div>
            </div>
            <p style={{ fontSize:28, fontWeight:800, color:'#0f172a', margin:0, letterSpacing:'-0.02em' }}>{s.value}</p>
            <p style={{ fontSize:13, color:'#64748b', margin:'4px 0 0' }}>{s.label}</p>
            <p style={{ fontSize:11, color:'#94a3b8', margin:'2px 0 0' }}>{s.sub}</p>
          </div>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:20 }}>
        {/* Tickets */}
        <div>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
            <h2 style={{ fontSize:16, fontWeight:700, color:'#0f172a', margin:0 }}>My Tickets</h2>
            <Link href="/tickets" style={{ fontSize:13, color:'#2563eb', textDecoration:'none', fontWeight:500, display:'flex', alignItems:'center', gap:4 }}>
              View all <ChevronRight size={14}/>
            </Link>
          </div>

          {myTickets.length===0?(
            <div style={{ textAlign:'center', padding:'48px 24px', background:'white', border:'1px solid #e2e8f0', borderRadius:16 }}>
              <Ticket size={36} style={{ color:'#cbd5e1', margin:'0 auto 12px' }} />
              <p style={{ fontSize:15, fontWeight:600, color:'#374151', margin:'0 0 4px' }}>No tickets yet</p>
              <p style={{ fontSize:14, color:'#64748b', margin:'0 0 18px' }}>Submit a ticket when you need IT help.</p>
              <Link href="/tickets/create" style={{ display:'inline-flex', alignItems:'center', gap:6, background:'#2563eb', color:'white', fontWeight:600, fontSize:14, padding:'9px 18px', borderRadius:10, textDecoration:'none' }}>
                <Plus size={14}/> Create Ticket
              </Link>
            </div>
          ):(
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {myTickets.slice(0,5).map(ticket => {
                const p = priorityBadge[ticket.priority]||priorityBadge.medium;
                const s = statusBadge[ticket.status]||statusBadge.open;
                return (
                  <Link key={ticket.id} href={`/tickets/${ticket.id}`} style={{ textDecoration:'none' }}>
                    <div className="hover-lift" style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:14, padding:'16px 18px', transition:'all .2s' }}
                      onMouseEnter={e=>(e.currentTarget as HTMLElement).style.borderColor='#c7d2fe'}
                      onMouseLeave={e=>(e.currentTarget as HTMLElement).style.borderColor='#e2e8f0'}>
                      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:12 }}>
                        <div style={{ flex:1, minWidth:0 }}>
                          <div style={{ display:'flex', alignItems:'center', gap:7, marginBottom:6, flexWrap:'wrap' }}>
                            <span style={{ fontSize:11, fontFamily:'monospace', color:'#94a3b8', fontWeight:600 }}>#{ticket.id}</span>
                            <span style={{ fontSize:11, fontWeight:600, padding:'2px 8px', borderRadius:20, background:p.bg, color:p.color, border:`1px solid ${p.border}` }}>{ticket.priority}</span>
                            <span style={{ fontSize:11, fontWeight:600, padding:'2px 8px', borderRadius:20, background:s.bg, color:s.color, border:`1px solid ${s.border}` }}>{ticket.status.replace('_',' ')}</span>
                            {ticket.sla_breached&&<span style={{ fontSize:11, fontWeight:700, padding:'2px 8px', borderRadius:20, background:'#fef2f2', color:'#dc2626', border:'1px solid #fecaca', display:'flex', alignItems:'center', gap:3 }}><AlertTriangle size={10}/> SLA</span>}
                          </div>
                          <p style={{ fontSize:14, fontWeight:600, color:'#0f172a', margin:'0 0 4px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{ticket.title}</p>
                          <p style={{ fontSize:12, color:'#94a3b8', margin:0 }}>{ticket.category||'—'} · {ticket.department||'—'} · {formatRelative(ticket.created_at)}</p>
                        </div>
                        {ticket.risk_score>0&&(
                          <div style={{ textAlign:'center', flexShrink:0 }}>
                            <p style={{ fontSize:16, fontWeight:800, margin:0, color:ticket.risk_score>70?'#dc2626':ticket.risk_score>40?'#d97706':'#059669' }}>{ticket.risk_score}%</p>
                            <p style={{ fontSize:10, color:'#94a3b8', margin:'1px 0 0' }}>risk</p>
                          </div>
                        )}
                      </div>
                      {ticket.ai_summary&&(
                        <div style={{ marginTop:10, padding:'8px 12px', background:'#f8fafc', borderRadius:8, border:'1px solid #e2e8f0' }}>
                          <p style={{ fontSize:12, color:'#64748b', margin:0, lineHeight:1.5 }}>
                            <span style={{ color:'#4f46e5', fontWeight:600 }}>AI: </span>{ticket.ai_summary.substring(0,120)}…
                          </p>
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginTop:16 }}>
            <Link href="/tickets/create" style={{ display:'flex', alignItems:'center', gap:10, background:'#2563eb', color:'white', borderRadius:12, padding:'14px 18px', textDecoration:'none' }}
              onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#1d4ed8'}
              onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='#2563eb'}>
              <Plus size={18}/>
              <div><p style={{ fontSize:13, fontWeight:700, margin:0 }}>Create Ticket</p><p style={{ fontSize:11, margin:0, opacity:0.8 }}>AI-assisted routing</p></div>
            </Link>
            <Link href="/assistant" style={{ display:'flex', alignItems:'center', gap:10, background:'#f5f3ff', color:'#4f46e5', border:'1.5px solid #c4b5fd', borderRadius:12, padding:'14px 18px', textDecoration:'none' }}
              onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#ede9fe'}
              onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='#f5f3ff'}>
              <Brain size={18}/>
              <div><p style={{ fontSize:13, fontWeight:700, margin:0 }}>AI Assistant</p><p style={{ fontSize:11, margin:0, opacity:0.8 }}>Get instant answers</p></div>
            </Link>
          </div>
        </div>

        {/* Right sidebar */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {/* My ticket trend */}
          <div style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:16, padding:18 }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
              <h3 style={{ fontSize:14, fontWeight:700, color:'#0f172a', margin:0 }}>My Ticket Trends (7d)</h3>
              <TrendingUp size={15} style={{ color:'#94a3b8' }}/>
            </div>
            {trendData.some(d=>d.open>0||d.resolved>0)
              ? <TicketTrendChart data={trendData}/>
              : <p style={{ fontSize:13, color:'#94a3b8', textAlign:'center', padding:'20px 0', margin:0 }}>No ticket activity yet</p>}
          </div>

          {/* My overview */}
          <div style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:16, padding:18 }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
              <h3 style={{ fontSize:14, fontWeight:700, color:'#0f172a', margin:0 }}>My Overview</h3>
              <Activity size={15} style={{ color:'#94a3b8' }}/>
            </div>
            {[
              { label:'Total Submitted', value:myTickets.length,       dot:'#2563eb' },
              { label:'Open / In Progress', value:openTickets.length,  dot:'#d97706' },
              { label:'Resolved',        value:resolvedTickets.length, dot:'#059669' },
              { label:'Critical',        value:criticalTickets.length, dot:'#dc2626' },
            ].map((row,i)=>(
              <div key={row.label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'7px 0', borderBottom:i<3?'1px solid #f1f5f9':'none' }}>
                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <span style={{ width:7, height:7, borderRadius:'50%', background:row.dot, display:'inline-block' }}/>
                  <span style={{ fontSize:13, color:'#64748b' }}>{row.label}</span>
                </div>
                <span style={{ fontSize:14, fontWeight:700, color:'#0f172a' }}>{row.value}</span>
              </div>
            ))}
          </div>

          {/* Platform stats (read-only context) */}
          {overview&&(
            <div style={{ background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:14, padding:14 }}>
              <p style={{ fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.06em', margin:'0 0 10px' }}>Platform-wide</p>
              {[
                { label:'Total Tickets', value:overview.total_tickets },
                { label:'Platform Resolution', value:`${overview.resolution_rate}%` },
              ].map(r=>(
                <div key={r.label} style={{ display:'flex', justifyContent:'space-between', padding:'6px 0', borderBottom:'1px solid #e2e8f0' }}>
                  <span style={{ fontSize:12, color:'#64748b' }}>{r.label}</span>
                  <span style={{ fontSize:13, fontWeight:700, color:'#0f172a' }}>{r.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}