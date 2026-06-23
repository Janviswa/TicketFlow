'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Users, Ticket, Brain, TrendingUp, AlertTriangle, ChevronRight, Settings, BarChart3, Database, Shield, Loader2 } from 'lucide-react';
import { analytics as analyticsApi, users as usersApi, tickets as ticketsApi, incidents as incidentsApi } from '@/lib/api';

export default function AdminDashboard() {
  const [overview, setOverview] = useState<any>(null);
  const [aiMetrics, setAiMetrics] = useState<any>(null);
  const [userCount, setUserCount] = useState(0);
  const [incidentCount, setIncidentCount] = useState(0);
  const [recentTickets, setRecentTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [ov, ai, allUsers, incidents, tickets] = await Promise.all([
          analyticsApi.overview(),
          analyticsApi.aiMetrics(),
          usersApi.list(),
          incidentsApi.list('active').catch(()=>[]),
          ticketsApi.list({ limit: 5 }),
        ]);
        setOverview(ov);
        setAiMetrics(ai);
        setUserCount(allUsers.length);
        setIncidentCount(Array.isArray(incidents) ? incidents.filter((i:any)=>i.status!=='resolved').length : 0);
        setRecentTickets(tickets);
      } catch(e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const pColor = (p:string) => ({critical:'#dc2626',high:'#d97706',medium:'#2563eb',low:'#059669'}[p]||'#64748b');

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'60vh', gap:10, color:'#64748b' }}>
      <Loader2 size={20} style={{ animation:'spin 0.8s linear infinite' }} /> Loading admin dashboard…
    </div>
  );

  return (
    <div style={{ padding:'28px', maxWidth:1200, margin:'0 auto' }} className="page-enter">
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:24, fontWeight:800, color:'#0f172a', margin:0, letterSpacing:'-0.02em' }}>Admin Dashboard</h1>
        <p style={{ fontSize:14, color:'#64748b', margin:'4px 0 0' }}>Platform-wide operational overview</p>
      </div>

      {/* KPI grid */}
      {overview && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:24 }}>
          {[
            { label:'Total Tickets',    value: overview.total_tickets,    icon:<Ticket size={18}/>,    color:'#2563eb' },
            { label:'Resolution Rate',  value:`${overview.resolution_rate}%`, icon:<TrendingUp size={18}/>, color:'#059669' },
            { label:'Active Incidents', value: incidentCount,             icon:<AlertTriangle size={18}/>, color:'#dc2626' },
            { label:'Total Users',      value: userCount,                 icon:<Users size={18}/>,     color:'#7c3aed' },
          ].map(k => (
            <div key={k.label} style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:16, padding:20 }} className="hover-lift">
              <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:12 }}>
                <div style={{ width:40, height:40, borderRadius:12, background:`${k.color}12`, display:'flex', alignItems:'center', justifyContent:'center', color:k.color }}>{k.icon}</div>
              </div>
              <p style={{ fontSize:30, fontWeight:800, color:'#0f172a', margin:0, letterSpacing:'-0.02em' }}>{k.value}</p>
              <p style={{ fontSize:13, color:'#64748b', margin:'4px 0 0' }}>{k.label}</p>
            </div>
          ))}
        </div>
      )}

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:20 }}>
        {/* AI Metrics */}
        {aiMetrics && (
          <div style={{ background:'white', border:'1.5px solid #e0e7ff', borderRadius:16, padding:22 }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:18 }}>
              <div style={{ width:36, height:36, borderRadius:11, background:'#eef2ff', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <Brain size={18} color="#4f46e5" />
              </div>
              <div>
                <p style={{ fontSize:15, fontWeight:700, margin:0, color:'#0f172a' }}>AI Engine</p>
                <p style={{ fontSize:11, color:'#64748b', margin:0 }}>Llama 4 Scout + ChromaDB + DistilBERT</p>
              </div>
              <span style={{ marginLeft:'auto', fontSize:10, background:'#ecfdf5', color:'#059669', padding:'3px 9px', borderRadius:20, fontWeight:700, border:'1px solid #a7f3d0' }}>● ONLINE</span>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:12 }}>
              {[
                { label:'Classifications', value: aiMetrics.total_classifications },
                { label:'Auto-Assigned',   value: aiMetrics.auto_assignments },
                { label:'Auto Rate',       value: `${aiMetrics.auto_assignment_rate}%` },
              ].map(m => (
                <div key={m.label} style={{ background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:12, padding:'14px 12px', textAlign:'center' }}>
                  <p style={{ fontSize:22, fontWeight:800, margin:0, letterSpacing:'-0.02em', color:'#0f172a' }}>{m.value}</p>
                  <p style={{ fontSize:11, color:'#64748b', margin:'4px 0 0' }}>{m.label}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:16, padding:22 }}>
          <h3 style={{ fontSize:15, fontWeight:700, color:'#0f172a', margin:'0 0 16px' }}>Quick Actions</h3>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
            {[
              { href:'/admin/users',     icon:<Users size={16}/>,    label:'Manage Users',    color:'#2563eb', bg:'#eff6ff' },
              { href:'/admin/analytics', icon:<BarChart3 size={16}/>, label:'Analytics',       color:'#7c3aed', bg:'#faf5ff' },
              { href:'/admin/knowledge', icon:<Database size={16}/>, label:'Knowledge Base',  color:'#059669', bg:'#ecfdf5' },
              { href:'/support/incidents',icon:<Shield size={16}/>,  label:'Incidents',       color:'#dc2626', bg:'#fef2f2' },
            ].map(a => (
              <Link key={a.href} href={a.href} style={{ textDecoration:'none' }}>
                <div style={{ display:'flex', alignItems:'center', gap:10, padding:'14px 16px', background:a.bg, borderRadius:12, transition:'all .2s' }}
                  onMouseEnter={e=>(e.currentTarget as HTMLElement).style.opacity='0.8'}
                  onMouseLeave={e=>(e.currentTarget as HTMLElement).style.opacity='1'}>
                  <div style={{ width:34, height:34, borderRadius:10, background:'white', display:'flex', alignItems:'center', justifyContent:'center', color:a.color, boxShadow:'0 1px 4px rgba(0,0,0,0.08)', flexShrink:0 }}>{a.icon}</div>
                  <span style={{ fontSize:13, fontWeight:600, color:'#0f172a' }}>{a.label}</span>
                  <ChevronRight size={13} style={{ color:'#94a3b8', marginLeft:'auto' }} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Tickets */}
      <div style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:16, padding:22 }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
          <h3 style={{ fontSize:15, fontWeight:700, color:'#0f172a', margin:0 }}>Recent Tickets</h3>
          <Link href="/support/queue" style={{ fontSize:13, color:'#2563eb', textDecoration:'none', fontWeight:500, display:'flex', alignItems:'center', gap:4 }}>
            View all <ChevronRight size={14} />
          </Link>
        </div>
        {recentTickets.length === 0 ? (
          <p style={{ textAlign:'center', color:'#94a3b8', padding:'24px 0', fontSize:14 }}>No tickets yet</p>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {recentTickets.map(t => (
              <Link key={t.id} href={`/tickets/${t.id}`} style={{ textDecoration:'none' }}>
                <div style={{ display:'flex', alignItems:'center', gap:14, padding:'12px 16px', background:'#f8fafc', borderRadius:12, transition:'all .2s' }}
                  onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#eef2ff'}
                  onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='#f8fafc'}>
                  <div style={{ width:4, height:36, borderRadius:2, background:pColor(t.priority), flexShrink:0 }} />
                  <div style={{ flex:1, minWidth:0 }}>
                    <p style={{ fontSize:13, fontWeight:600, color:'#0f172a', margin:0, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{t.title}</p>
                    <p style={{ fontSize:11, color:'#94a3b8', margin:'2px 0 0' }}>{t.department||'—'} · #{t.id}</p>
                  </div>
                  <span style={{ fontSize:11, fontWeight:700, padding:'2px 8px', borderRadius:20, background:`${pColor(t.priority)}14`, color:pColor(t.priority), flexShrink:0 }}>{t.priority}</span>
                  <ChevronRight size={14} style={{ color:'#cbd5e1', flexShrink:0 }} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}