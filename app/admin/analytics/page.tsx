'use client';
import { useState, useEffect } from 'react';
import { Download, Clock, Target, Brain, TrendingUp, BarChart3, Loader2 } from 'lucide-react';
import { TicketTrendChart, CategoryPieChart, ResolutionTimeChart, TeamBarChart, SLAChart } from '@/components/charts';
import { analytics as analyticsApi } from '@/lib/api';

const RANGES = ['7 Days','30 Days','90 Days','1 Year'];
const RANGE_DAYS: Record<string,number> = { '7 Days':7, '30 Days':30, '90 Days':90, '1 Year':365 };

function KpiCard({ label, value, change, color }: { label:string; value:string; change:string; color:string }) {
  const up = change.startsWith('↑') || change.startsWith('+');
  return (
    <div style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:16, padding:20 }} className="hover-lift">
      <p style={{ fontSize:28, fontWeight:800, color, margin:0, letterSpacing:'-0.02em' }}>{value}</p>
      <p style={{ fontSize:13, color:'#64748b', margin:'5px 0 10px' }}>{label}</p>
      <span style={{ fontSize:11, fontWeight:700, padding:'3px 9px', borderRadius:20, background:up?'#ecfdf5':'#fef2f2', color:up?'#059669':'#dc2626' }}>{change}</span>
    </div>
  );
}

export default function AdminAnalytics() {
  const [range, setRange] = useState('30 Days');
  const [overview, setOverview] = useState<any>(null);
  const [trendData, setTrendData] = useState<any[]>([]);
  const [teamData, setTeamData] = useState<any[]>([]);
  const [aiMetrics, setAiMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [ov, trend, team, ai] = await Promise.all([
          analyticsApi.overview(),
          analyticsApi.tickets(RANGE_DAYS[range]),
          analyticsApi.team(),
          analyticsApi.aiMetrics(),
        ]);
        setOverview(ov);
        const byDate: Record<string,any> = {};
        trend.data.forEach((d:any) => {
          if (!byDate[d.date]) byDate[d.date] = { date:d.date, open:0, resolved:0, critical:0 };
          if (d.status==='open') byDate[d.date].open += d.count;
          if (d.status==='resolved') byDate[d.date].resolved += d.count;
        });
        setTrendData(Object.values(byDate));
        setTeamData(team.agents.map((a:any) => ({ name:a.name, resolved:a.resolved, avgTime:1.2, satisfaction:90 })));
        setAiMetrics(ai);
      } catch(e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, [range]);

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'60vh', gap:10, color:'#64748b' }}>
      <Loader2 size={20} style={{ animation:'spin 0.8s linear infinite' }} /> Loading analytics…
    </div>
  );

  return (
    <div style={{ padding:'28px', maxWidth:1200, margin:'0 auto' }} className="page-enter">
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ fontSize:24, fontWeight:800, color:'#0f172a', margin:0, letterSpacing:'-0.02em' }}>Platform Analytics</h1>
          <p style={{ fontSize:14, color:'#64748b', margin:'4px 0 0' }}>Live operations intelligence</p>
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <div style={{ display:'flex', gap:3, background:'#f1f5f9', borderRadius:10, padding:3 }}>
            {RANGES.map(r=>(
              <button key={r} onClick={()=>setRange(r)}
                style={{ padding:'6px 12px', borderRadius:8, fontSize:12, fontWeight:600, border:'none', cursor:'pointer', background:range===r?'white':'transparent', color:range===r?'#0f172a':'#64748b', boxShadow:range===r?'0 1px 3px rgba(0,0,0,0.1)':'none', transition:'all .15s' }}>
                {r}
              </button>
            ))}
          </div>
          <button style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:10, padding:'8px 16px', fontSize:13, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:6, color:'#374151' }}>
            <Download size={14} /> Export
          </button>
        </div>
      </div>

      {overview && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:24 }} className="stagger">
          <KpiCard label="Total Tickets"   value={String(overview.total_tickets)}   change={`↑ live`}  color="#2563eb" />
          <KpiCard label="Resolution Rate" value={`${overview.resolution_rate}%`}   change={`↑ live`}  color="#059669" />
          <KpiCard label="Open Tickets"    value={String(overview.open_tickets)}    change={`live`}     color="#d97706" />
          <KpiCard label="Critical"        value={String(overview.critical_tickets)} change={`live`}    color="#7c3aed" />
        </div>
      )}

      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:18, marginBottom:18 }}>
        <div style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:16, padding:22 }}>
          <h3 style={{ fontSize:15, fontWeight:700, color:'#0f172a', margin:'0 0 16px', display:'flex', alignItems:'center', gap:7 }}>
            <TrendingUp size={15} style={{ color:'#2563eb' }} /> Ticket Volume ({range})
          </h3>
          {trendData.length > 0 ? <TicketTrendChart data={trendData} /> : <p style={{ textAlign:'center', color:'#94a3b8', padding:'40px 0' }}>No data for this period</p>}
        </div>
        <div style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:16, padding:22 }}>
          <h3 style={{ fontSize:15, fontWeight:700, color:'#0f172a', margin:'0 0 16px' }}>Overview</h3>
          {overview && (
            <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
              {[
                {label:'Total Tickets',value:overview.total_tickets,color:'#2563eb'},
                {label:'Open',value:overview.open_tickets,color:'#d97706'},
                {label:'Resolved',value:overview.resolved_tickets,color:'#059669'},
                {label:'Critical',value:overview.critical_tickets,color:'#dc2626'},
              ].map(r=>(
                <div key={r.label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 0', borderBottom:'1px solid #f1f5f9' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <span style={{ width:8, height:8, borderRadius:'50%', background:r.color, display:'inline-block' }} />
                    <span style={{ fontSize:13, color:'#64748b' }}>{r.label}</span>
                  </div>
                  <span style={{ fontSize:16, fontWeight:800, color:'#0f172a' }}>{r.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {teamData.length > 0 && (
        <div style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:16, padding:22, marginBottom:18 }}>
          <h3 style={{ fontSize:15, fontWeight:700, color:'#0f172a', margin:'0 0 16px', display:'flex', alignItems:'center', gap:7 }}>
            <BarChart3 size={15} style={{ color:'#2563eb' }} /> Team Performance
          </h3>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:24 }}>
            <TeamBarChart data={teamData} />
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {teamData.map(agent=>(
                <div key={agent.name} style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 16px', background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:12 }}>
                  <div style={{ width:36, height:36, borderRadius:'50%', background:'#2563eb', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontSize:12, fontWeight:700, flexShrink:0 }}>
                    {agent.name.split(' ').map((n:string)=>n[0]).join('')}
                  </div>
                  <div style={{ flex:1 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
                      <span style={{ fontSize:13, fontWeight:600, color:'#0f172a' }}>{agent.name}</span>
                      <span style={{ fontSize:12, color:'#059669', fontWeight:700 }}>{agent.resolved} resolved</span>
                    </div>
                    <div style={{ height:5, background:'#e2e8f0', borderRadius:3, overflow:'hidden' }}>
                      <div style={{ height:'100%', width:`${Math.min((agent.resolved/50)*100,100)}%`, background:'#059669', borderRadius:3 }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {aiMetrics && (
        <div style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:16, padding:22 }}>
          <h3 style={{ fontSize:15, fontWeight:700, color:'#0f172a', margin:'0 0 16px', display:'flex', alignItems:'center', gap:7 }}>
            <Brain size={15} style={{ color:'#4f46e5' }} /> AI Module Performance
          </h3>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14 }}>
            {[
              {label:'Total Classifications', value:aiMetrics.total_classifications, pct:null, color:'#4f46e5'},
              {label:'Auto Assignments',      value:aiMetrics.auto_assignments,      pct:null, color:'#2563eb'},
              {label:'Auto Assignment Rate',  value:`${aiMetrics.auto_assignment_rate}%`, pct:aiMetrics.auto_assignment_rate, color:'#059669'},
            ].map(m=>(
              <div key={m.label} style={{ background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:12, padding:16 }}>
                <p style={{ fontSize:12, color:'#64748b', margin:'0 0 8px' }}>{m.label}</p>
                <p style={{ fontSize:24, fontWeight:800, color:m.color, margin:'0 0 8px', letterSpacing:'-0.02em' }}>{m.value}</p>
                {m.pct !== null && (
                  <div style={{ height:5, background:'#e2e8f0', borderRadius:3, overflow:'hidden' }}>
                    <div style={{ height:'100%', width:`${m.pct}%`, background:`linear-gradient(90deg,${m.color},#7c3aed)`, borderRadius:3 }} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}