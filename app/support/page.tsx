'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Ticket, AlertTriangle, Clock, CheckCircle2, ChevronRight, Brain, Users, Zap, Loader2 } from 'lucide-react';
import { tickets as ticketsApi, incidents as incidentsApi, analytics as analyticsApi, getStoredUser } from '@/lib/api';
import type { Ticket as TicketType, Incident } from '@/lib/api';
import { formatRelative } from '@/lib/utils';

const pColor: Record<string,string> = { critical:'#dc2626', high:'#d97706', medium:'#2563eb', low:'#059669' };
const pBg:    Record<string,string> = { critical:'#fef2f2', high:'#fffbeb', medium:'#eff6ff', low:'#ecfdf5' };

export default function SupportDashboard() {
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [overview, setOverview] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const user = getStoredUser();

  useEffect(() => {
    const load = async () => {
      try {
        const [tix, inc, ov] = await Promise.all([
          ticketsApi.list({ limit: 8 }),
          incidentsApi.list('active').catch(() => []),
          analyticsApi.overview(),
        ]);
        setTickets(tix);
        setIncidents(Array.isArray(inc) ? inc.filter((i:Incident) => i.status !== 'resolved').slice(0, 3) : []);
        setOverview(ov);
      } catch(e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const unassigned = tickets.filter(t => !t.assignee_id && t.status === 'open').length;
  const critical   = tickets.filter(t => t.priority === 'critical').length;
  const escalated  = tickets.filter(t => t.status === 'escalated').length;

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'60vh', gap:10, color:'#64748b' }}>
      <Loader2 size={20} style={{ animation:'spin 0.8s linear infinite' }} /> Loading support dashboard…
    </div>
  );

  return (
    <div style={{ padding:'28px', maxWidth:1200, margin:'0 auto' }} className="page-enter">
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:24, fontWeight:800, color:'#0f172a', margin:0, letterSpacing:'-0.02em' }}>
          Support Dashboard
        </h1>
        <p style={{ fontSize:14, color:'#64748b', margin:'4px 0 0' }}>
          Welcome, {user?.name?.split(' ')[0] || 'Agent'} · {new Date().toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric' })}
        </p>
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:24 }}>
        {[
          { label:'Open Tickets',   value: overview?.open_tickets ?? tickets.filter(t=>t.status==='open').length, icon:<Ticket size={18}/>,       color:'#2563eb' },
          { label:'Unassigned',     value: unassigned,   icon:<Users size={18}/>,        color:'#d97706' },
          { label:'Critical',       value: critical,     icon:<AlertTriangle size={18}/>, color:'#dc2626' },
          { label:'Escalated',      value: escalated,    icon:<Zap size={18}/>,           color:'#7c3aed' },
        ].map(s => (
          <div key={s.label} style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:16, padding:20 }} className="hover-lift">
            <div style={{ width:40, height:40, borderRadius:12, background:`${s.color}12`, display:'flex', alignItems:'center', justifyContent:'center', color:s.color, marginBottom:12 }}>{s.icon}</div>
            <p style={{ fontSize:30, fontWeight:800, color:'#0f172a', margin:0, letterSpacing:'-0.02em' }}>{s.value}</p>
            <p style={{ fontSize:13, color:'#64748b', margin:'4px 0 0' }}>{s.label}</p>
          </div>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:20 }}>
        {/* Queue preview */}
        <div>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
            <h2 style={{ fontSize:16, fontWeight:700, color:'#0f172a', margin:0 }}>Recent Queue</h2>
            <Link href="/support/queue" style={{ fontSize:13, color:'#2563eb', textDecoration:'none', fontWeight:500, display:'flex', alignItems:'center', gap:4 }}>
              Full queue <ChevronRight size={14} />
            </Link>
          </div>

          <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:16 }}>
            {tickets.slice(0,6).map(t => (
              <Link key={t.id} href={`/tickets/${t.id}`} style={{ textDecoration:'none' }}>
                <div style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:14, padding:'14px 18px', display:'flex', alignItems:'center', gap:14, transition:'all .2s' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor='#c7d2fe'; (e.currentTarget as HTMLElement).style.boxShadow='0 4px 12px rgba(0,0,0,0.06)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor='#e2e8f0'; (e.currentTarget as HTMLElement).style.boxShadow='none'; }}>
                  <div style={{ width:4, height:40, borderRadius:2, background:pColor[t.priority]||'#94a3b8', flexShrink:0 }} />
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:'flex', gap:7, alignItems:'center', marginBottom:4, flexWrap:'wrap' }}>
                      <span style={{ fontSize:11, fontFamily:'monospace', color:'#94a3b8' }}>#{t.id}</span>
                      <span style={{ fontSize:11, fontWeight:700, padding:'2px 7px', borderRadius:20, background:pBg[t.priority]||'#f8fafc', color:pColor[t.priority]||'#64748b' }}>{t.priority}</span>
                      {t.sla_breached && <span style={{ fontSize:11, fontWeight:700, padding:'2px 7px', borderRadius:20, background:'#fef2f2', color:'#dc2626', display:'flex', alignItems:'center', gap:3 }}><AlertTriangle size={9}/> SLA</span>}
                      {!t.assignee_id && <span style={{ fontSize:11, fontWeight:600, padding:'2px 7px', borderRadius:20, background:'#fffbeb', color:'#d97706' }}>Unassigned</span>}
                    </div>
                    <p style={{ fontSize:13, fontWeight:600, color:'#0f172a', margin:0, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{t.title}</p>
                    <p style={{ fontSize:11, color:'#94a3b8', margin:'3px 0 0', display:'flex', alignItems:'center', gap:4 }}>
                      <Clock size={10}/> {formatRelative(t.created_at)} · {t.department||'—'}
                    </p>
                  </div>
                  {t.risk_score > 0 && (
                    <div style={{ textAlign:'center', flexShrink:0 }}>
                      <p style={{ fontSize:16, fontWeight:800, margin:0, color:t.risk_score>70?'#dc2626':t.risk_score>40?'#d97706':'#059669' }}>{t.risk_score}%</p>
                      <p style={{ fontSize:10, color:'#94a3b8', margin:'1px 0 0' }}>risk</p>
                    </div>
                  )}
                  <ChevronRight size={15} style={{ color:'#cbd5e1', flexShrink:0 }} />
                </div>
              </Link>
            ))}
          </div>

          {/* Nav cards */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10 }}>
            {[
              { href:'/support/queue',     icon:<Ticket size={18}/>,     label:'Full Queue',  sub:'All open tickets',    color:'#2563eb', bg:'#eff6ff' },
              { href:'/support/incidents', icon:<AlertTriangle size={18}/>,label:'Incidents',  sub:'Active security events',color:'#dc2626', bg:'#fef2f2' },
              { href:'/support/knowledge', icon:<Brain size={18}/>,      label:'Knowledge',   sub:'RAG article search',  color:'#7c3aed', bg:'#faf5ff' },
            ].map(c => (
              <Link key={c.href} href={c.href} style={{ textDecoration:'none' }}>
                <div style={{ padding:'16px', background:c.bg, borderRadius:14, border:`1px solid ${c.color}20`, transition:'all .2s', cursor:'pointer' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.opacity='0.85'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.opacity='1'}>
                  <div style={{ width:34, height:34, borderRadius:10, background:'white', display:'flex', alignItems:'center', justifyContent:'center', color:c.color, marginBottom:10, boxShadow:'0 1px 4px rgba(0,0,0,0.08)' }}>{c.icon}</div>
                  <p style={{ fontSize:13, fontWeight:700, color:'#0f172a', margin:'0 0 2px' }}>{c.label}</p>
                  <p style={{ fontSize:11, color:'#64748b', margin:0 }}>{c.sub}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Right: Incidents + AI */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {/* Active Incidents */}
          <div style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:16, padding:18 }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
              <h3 style={{ fontSize:14, fontWeight:700, color:'#0f172a', margin:0, display:'flex', alignItems:'center', gap:7 }}>
                <AlertTriangle size={14} style={{ color:'#dc2626' }}/> Active Incidents
              </h3>
              <Link href="/support/incidents" style={{ fontSize:12, color:'#2563eb', textDecoration:'none', fontWeight:500 }}>View all →</Link>
            </div>
            {incidents.length === 0 ? (
              <div style={{ textAlign:'center', padding:'20px 0' }}>
                <CheckCircle2 size={28} style={{ color:'#a7f3d0', margin:'0 auto 8px' }} />
                <p style={{ fontSize:13, color:'#94a3b8', margin:0 }}>All clear — no active incidents</p>
              </div>
            ) : (
              incidents.map(inc => {
                const sevColor = { P1:'#dc2626', P2:'#d97706', P3:'#7c3aed', P4:'#64748b' }[inc.severity] || '#64748b';
                return (
                  <div key={inc.id} style={{ padding:'12px 14px', background:'#fef2f2', border:'1px solid #fecaca', borderRadius:12, marginBottom:10, borderLeft:`3px solid ${sevColor}` }}>
                    <div style={{ display:'flex', gap:6, marginBottom:4 }}>
                      <span style={{ fontSize:10, fontWeight:700, padding:'1px 7px', borderRadius:20, background:`${sevColor}20`, color:sevColor }}>{inc.severity}</span>
                      <span style={{ fontSize:10, fontWeight:600, color:'#dc2626', textTransform:'capitalize' }}>{inc.status}</span>
                    </div>
                    <p style={{ fontSize:13, fontWeight:600, color:'#0f172a', margin:'0 0 3px' }}>{inc.title}</p>
                    <p style={{ fontSize:11, color:'#94a3b8', margin:0 }}>{formatRelative(inc.created_at)}</p>
                  </div>
                );
              })
            )}
          </div>

          {/* AI Panel */}
          <div style={{ background:'white', border:'1.5px solid #e0e7ff', borderRadius:16, padding:18 }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:14 }}>
              <div style={{ width:34, height:34, borderRadius:10, background:'#eef2ff', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <Brain size={17} color="#4f46e5" />
              </div>
              <div>
                <p style={{ fontSize:14, fontWeight:700, margin:0, color:'#0f172a' }}>AI Auto-Assign</p>
                <p style={{ fontSize:11, color:'#64748b', margin:0 }}>Llama 4 Scout routing engine</p>
              </div>
              <span style={{ marginLeft:'auto', fontSize:10, background:'#ecfdf5', color:'#059669', padding:'2px 8px', borderRadius:20, fontWeight:700, border:'1px solid #a7f3d0' }}>● LIVE</span>
            </div>
            <p style={{ fontSize:13, color:'#64748b', margin:'0 0 14px', lineHeight:1.6 }}>
              AI analyzes ticket content to detect priority, department, and risk — then routes to the best available agent.
            </p>
            <Link href="/support/queue" style={{ textDecoration:'none' }}>
              <button style={{ width:'100%', background:'#eef2ff', color:'#4f46e5', border:'1px solid #c7d2fe', borderRadius:10, padding:'10px', fontSize:13, fontWeight:600, cursor:'pointer', transition:'all .2s' }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background='#e0e7ff'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background='#eef2ff'}>
                Open Queue → Auto-Assign
              </button>
            </Link>
          </div>

          {/* Resolution rate */}
          {overview && (
            <div style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:16, padding:18 }}>
              <h3 style={{ fontSize:14, fontWeight:700, color:'#0f172a', margin:'0 0 14px' }}>Platform Stats</h3>
              {[
                { label:'Resolution Rate', value:`${overview.resolution_rate}%`, bar:overview.resolution_rate, color:'#059669' },
                { label:'Resolved / Total', value:`${overview.resolved_tickets} / ${overview.total_tickets}`, bar:(overview.resolved_tickets/Math.max(overview.total_tickets,1))*100, color:'#2563eb' },
              ].map(s => (
                <div key={s.label} style={{ marginBottom:14 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                    <span style={{ fontSize:13, color:'#64748b' }}>{s.label}</span>
                    <span style={{ fontSize:14, fontWeight:700, color:'#0f172a' }}>{s.value}</span>
                  </div>
                  <div style={{ height:7, background:'#f1f5f9', borderRadius:4, overflow:'hidden' }}>
                    <div style={{ height:'100%', width:`${s.bar}%`, background:s.color, borderRadius:4, transition:'width 0.8s ease' }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}