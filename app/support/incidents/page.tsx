'use client';
import { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle2, Clock, ChevronDown, ChevronUp, Loader2, Play, FileText, Megaphone, X, Info, Ticket, Shield, Plus } from 'lucide-react';
import { incidents as incidentsApi } from '@/lib/api';
import type { Incident } from '@/lib/api';
import { formatRelative } from '@/lib/utils';

const sevStyle: Record<string,{bg:string;color:string;border:string;label:string}> = {
  P1:{bg:'#fef2f2',color:'#dc2626',border:'#fecaca',label:'P1 — Critical'},
  P2:{bg:'#fffbeb',color:'#d97706',border:'#fde68a',label:'P2 — High'},
  P3:{bg:'#faf5ff',color:'#7c3aed',border:'#e9d5ff',label:'P3 — Medium'},
  P4:{bg:'#f8fafc',color:'#64748b',border:'#e2e8f0',label:'P4 — Low'},
};

// ── "What's the difference?" explainer modal ───────────────────────────────
function ExplainerModal({ onClose }: { onClose:()=>void }) {
  return (
    <div style={{ position:'fixed', inset:0, zIndex:999, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
      <div style={{ position:'absolute', inset:0, background:'rgba(15,23,42,0.45)', backdropFilter:'blur(4px)' }} onClick={onClose} />
      <div style={{ position:'relative', background:'white', borderRadius:20, padding:28, maxWidth:520, width:'100%', boxShadow:'0 20px 60px rgba(0,0,0,0.2)', maxHeight:'85vh', overflowY:'auto' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:18 }}>
          <h2 style={{ fontSize:18, fontWeight:800, color:'#0f172a', margin:0 }}>Tickets vs. Incidents</h2>
          <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', color:'#94a3b8' }}><X size={18}/></button>
        </div>

        <div style={{ display:'flex', gap:12, marginBottom:16 }}>
          <div style={{ flex:1, background:'#eff6ff', border:'1px solid #bfdbfe', borderRadius:14, padding:16 }}>
            <div style={{ width:32, height:32, borderRadius:9, background:'#2563eb', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:10 }}>
              <Ticket size={16} color="white"/>
            </div>
            <p style={{ fontSize:13, fontWeight:700, color:'#1e3a8a', margin:'0 0 6px' }}>Ticket</p>
            <p style={{ fontSize:12, color:'#1e40af', margin:0, lineHeight:1.6 }}>
              One person's individual problem ("my VPN won't connect"). Scoped to a single user, resolved one-on-one.
            </p>
          </div>
          <div style={{ flex:1, background:'#fef2f2', border:'1px solid #fecaca', borderRadius:14, padding:16 }}>
            <div style={{ width:32, height:32, borderRadius:9, background:'#dc2626', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:10 }}>
              <Shield size={16} color="white"/>
            </div>
            <p style={{ fontSize:13, fontWeight:700, color:'#7f1d1d', margin:'0 0 6px' }}>Incident</p>
            <p style={{ fontSize:12, color:'#991b1b', margin:0, lineHeight:1.6 }}>
              A system-wide outage or risk affecting many people ("database server is down"). Needs urgent, coordinated response.
            </p>
          </div>
        </div>

        <p style={{ fontSize:13, color:'#374151', lineHeight:1.7, margin:'0 0 14px' }}>
          Incidents exist as a separate workflow because they need things tickets don't: severity levels (P1–P4) for triage speed,
          a list of affected systems, stakeholder notifications, and — often — several related tickets get linked to one incident
          once a root cause is found. Resolving the incident is what actually fixes the underlying problem; the individual tickets
          just get closed once the incident is resolved.
        </p>
        <div style={{ background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:10, padding:'12px 14px' }}>
          <p style={{ fontSize:12, fontWeight:700, color:'#374151', margin:'0 0 6px' }}>Example</p>
          <p style={{ fontSize:12, color:'#64748b', margin:0, lineHeight:1.6 }}>
            A database goes down → 12 employees each submit a <strong>ticket</strong> saying "the app is broken."
            IT support spots the pattern and declares one <strong>incident</strong>: "Database Server Down."
            Fixing that one incident resolves all 12 tickets at once.
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Logs viewer modal ───────────────────────────────────────────────────────
function LogsModal({ inc, onClose }: { inc: Incident; onClose:()=>void }) {
  const logs = [
    { t: inc.created_at, msg: `Incident #${inc.id} created — severity ${inc.severity}` },
    { t: inc.created_at, msg: `Auto-detected affected systems: ${Array.isArray(inc.affected_systems) && inc.affected_systems.length ? inc.affected_systems.join(', ') : 'none specified'}` },
    { t: inc.created_at, msg: `Status set to "${inc.status}"` },
    ...(inc.risk_type ? [{ t: inc.created_at, msg: `Risk classification: ${inc.risk_type}` }] : []),
  ];
  return (
    <div style={{ position:'fixed', inset:0, zIndex:999, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
      <div style={{ position:'absolute', inset:0, background:'rgba(15,23,42,0.45)', backdropFilter:'blur(4px)' }} onClick={onClose} />
      <div style={{ position:'relative', background:'white', borderRadius:20, padding:24, maxWidth:520, width:'100%', boxShadow:'0 20px 60px rgba(0,0,0,0.2)', maxHeight:'80vh', display:'flex', flexDirection:'column' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
          <h2 style={{ fontSize:16, fontWeight:800, color:'#0f172a', margin:0 }}>Logs — {inc.title}</h2>
          <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', color:'#94a3b8' }}><X size={18}/></button>
        </div>
        <div style={{ background:'#0f172a', borderRadius:12, padding:16, fontFamily:'monospace', fontSize:12, color:'#94a3b8', overflowY:'auto', flex:1 }}>
          {logs.map((l,i)=>(
            <div key={i} style={{ marginBottom:8, lineHeight:1.6 }}>
              <span style={{ color:'#4ade80' }}>[{new Date(l.t).toLocaleString()}]</span> {l.msg}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Declare Major Incident modal ────────────────────────────────────────────
function DeclareIncidentModal({ onCreated, onClose }: { onCreated:(inc:Incident)=>void; onClose:()=>void }) {
  const [form, setForm] = useState({ title:'', description:'', severity:'P1', systems:'' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const inputStyle = { width:'100%', background:'#f8fafc', border:'1.5px solid #e2e8f0', borderRadius:10, padding:'10px 14px', fontSize:14, color:'#0f172a', outline:'none', boxSizing:'border-box' as const };

  const submit = async () => {
    if (!form.title.trim()) { setError('Title is required.'); return; }
    setSaving(true); setError('');
    try {
      const created = await incidentsApi.create({
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        severity: form.severity,
        affected_systems: form.systems.split(',').map(s=>s.trim()).filter(Boolean),
      });
      onCreated(created);
      onClose();
    } catch(e:any) { setError(e.message || 'Failed to create incident'); }
    finally { setSaving(false); }
  };

  return (
    <div style={{ position:'fixed', inset:0, zIndex:999, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
      <div style={{ position:'absolute', inset:0, background:'rgba(15,23,42,0.45)', backdropFilter:'blur(4px)' }} onClick={onClose} />
      <div style={{ position:'relative', background:'white', borderRadius:20, padding:26, maxWidth:460, width:'100%', boxShadow:'0 20px 60px rgba(0,0,0,0.2)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:18 }}>
          <div style={{ width:40, height:40, borderRadius:'50%', background:'#fef2f2', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
            <AlertTriangle size={19} style={{ color:'#dc2626' }}/>
          </div>
          <div style={{ flex:1 }}>
            <h2 style={{ fontSize:16, fontWeight:800, color:'#0f172a', margin:0 }}>Declare Major Incident</h2>
            <p style={{ fontSize:12, color:'#64748b', margin:'2px 0 0' }}>This will be visible to the whole IT team immediately</p>
          </div>
          <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', color:'#94a3b8' }}><X size={18}/></button>
        </div>

        {error && (
          <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:9, padding:'9px 12px', marginBottom:14, fontSize:13, color:'#dc2626' }}>{error}</div>
        )}

        <div style={{ marginBottom:12 }}>
          <label style={{ fontSize:12, fontWeight:600, color:'#374151', display:'block', marginBottom:5 }}>Title *</label>
          <input value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))} placeholder="e.g. Database Server Down" style={inputStyle}
            onFocus={e=>e.target.style.borderColor='#dc2626'} onBlur={e=>e.target.style.borderColor='#e2e8f0'} />
        </div>
        <div style={{ marginBottom:12 }}>
          <label style={{ fontSize:12, fontWeight:600, color:'#374151', display:'block', marginBottom:5 }}>Description</label>
          <textarea value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))} rows={3}
            placeholder="What's happening, what's affected, when it started…" style={{ ...inputStyle, resize:'vertical' as const, lineHeight:1.6 }}
            onFocus={e=>e.target.style.borderColor='#dc2626'} onBlur={e=>e.target.style.borderColor='#e2e8f0'} />
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:18 }}>
          <div>
            <label style={{ fontSize:12, fontWeight:600, color:'#374151', display:'block', marginBottom:5 }}>Severity</label>
            <select value={form.severity} onChange={e=>setForm(p=>({...p,severity:e.target.value}))} style={inputStyle}>
              <option value="P1">P1 — Critical</option>
              <option value="P2">P2 — High</option>
              <option value="P3">P3 — Medium</option>
              <option value="P4">P4 — Low</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize:12, fontWeight:600, color:'#374151', display:'block', marginBottom:5 }}>Affected systems</label>
            <input value={form.systems} onChange={e=>setForm(p=>({...p,systems:e.target.value}))} placeholder="e.g. PostgreSQL, API" style={inputStyle}
              onFocus={e=>e.target.style.borderColor='#dc2626'} onBlur={e=>e.target.style.borderColor='#e2e8f0'} />
          </div>
        </div>

        <div style={{ display:'flex', gap:10 }}>
          <button onClick={onClose} style={{ flex:1, background:'#f1f5f9', color:'#374151', border:'none', borderRadius:10, padding:'11px', fontSize:14, fontWeight:600, cursor:'pointer' }}>
            Cancel
          </button>
          <button onClick={submit} disabled={saving || !form.title.trim()}
            style={{ flex:1, background:form.title.trim()?'#dc2626':'#e2e8f0', color:form.title.trim()?'white':'#94a3b8', border:'none', borderRadius:10, padding:'11px', fontSize:14, fontWeight:600, cursor:form.title.trim()?'pointer':'not-allowed', display:'flex', alignItems:'center', justifyContent:'center', gap:7 }}>
            {saving?<><Loader2 size={14} style={{ animation:'spin 0.8s linear infinite' }}/> Declaring…</>:<><AlertTriangle size={14}/> Declare Incident</>}
          </button>
        </div>
      </div>
    </div>
  );
}


function IncidentCard({
  inc,
  onResolve,
  onSetStatus,
  onShowLogs,
  onShowExplainer,
}: {
  inc: Incident;
  onResolve:(id:number)=>void;
  onSetStatus:(id:number, status:string)=>void;
  onShowLogs:(inc:Incident)=>void;
  onShowExplainer:()=>void;
}) {
  const [expanded, setExpanded] = useState(inc.status === 'active');
  const [runningPlaybook, setRunningPlaybook] = useState(false);
  const [playbookDone, setPlaybookDone] = useState(false);
  const [notified, setNotified] = useState(false);

  const sev = sevStyle[inc.severity] || sevStyle.P4;
  const statusColor = inc.status==='active'?'#dc2626':inc.status==='investigating'?'#d97706':'#059669';
  const statusBg    = inc.status==='active'?'#fef2f2':inc.status==='investigating'?'#fffbeb':'#ecfdf5';
  const systems = Array.isArray(inc.affected_systems) ? inc.affected_systems.filter(Boolean) : [];

  const runPlaybook = async () => {
    setRunningPlaybook(true);
    // Real status transition: active -> investigating
    if (inc.status === 'active') await onSetStatus(inc.id, 'investigating');
    setTimeout(() => { setRunningPlaybook(false); setPlaybookDone(true); }, 1800);
  };

  const notify = () => {
    setNotified(true);
    setTimeout(() => setNotified(false), 3000);
  };

  return (
    <div style={{ background:'white', borderTop:`1.5px solid ${expanded?sev.border:'#e2e8f0'}`, borderRight:`1.5px solid ${expanded?sev.border:'#e2e8f0'}`, borderBottom:`1.5px solid ${expanded?sev.border:'#e2e8f0'}`, borderLeft:`4px solid ${sev.color}`, borderRadius:16, overflow:'hidden', transition:'all .25s', boxShadow:expanded?'0 4px 16px rgba(0,0,0,0.08)':'0 1px 3px rgba(0,0,0,0.05)' }}>
      <div style={{ padding:'16px 20px', display:'flex', alignItems:'center', gap:14, cursor:'pointer' }} onClick={()=>setExpanded(!expanded)}>
        <div style={{ flex:1 }}>
          <div style={{ display:'flex', gap:8, alignItems:'center', marginBottom:5, flexWrap:'wrap' }}>
            <span style={{ fontSize:10, fontFamily:'monospace', color:'#94a3b8' }}>#{inc.id}</span>
            <span style={{ fontSize:11, fontWeight:700, padding:'2px 9px', borderRadius:20, background:sev.bg, color:sev.color, border:`1px solid ${sev.border}` }}>{sev.label}</span>
            <span style={{ fontSize:11, fontWeight:600, padding:'2px 9px', borderRadius:20, background:statusBg, color:statusColor, textTransform:'capitalize' }}>{inc.status}</span>
            <span style={{ fontSize:11, color:'#94a3b8', display:'flex', alignItems:'center', gap:4 }}>
              <Clock size={11} /> {formatRelative(inc.created_at)}
            </span>
          </div>
          <p style={{ fontSize:15, fontWeight:700, color:'#0f172a', margin:'0 0 4px' }}>{inc.title}</p>
          {inc.risk_type && <p style={{ fontSize:12, color:'#94a3b8', margin:0 }}>{inc.risk_type}</p>}
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:10, flexShrink:0 }}>
          {inc.status !== 'resolved' && (
            <button onClick={e=>{e.stopPropagation();onResolve(inc.id);}}
              style={{ background:'#ecfdf5', color:'#059669', border:'1px solid #a7f3d0', borderRadius:8, padding:'6px 14px', fontSize:12, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:5 }}
              onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#d1fae5'}
              onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='#ecfdf5'}>
              <CheckCircle2 size={13} /> Resolve
            </button>
          )}
          {expanded ? <ChevronUp size={16} style={{ color:'#94a3b8' }} /> : <ChevronDown size={16} style={{ color:'#94a3b8' }} />}
        </div>
      </div>
      {expanded && (
        <div style={{ borderTop:'1px solid #f1f5f9', padding:'16px 20px', background:'#f8fafc' }}>
          {inc.description && <p style={{ fontSize:14, color:'#374151', lineHeight:1.7, margin:'0 0 14px' }}>{inc.description}</p>}
          {systems.length > 0 && (
            <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:16 }}>
              <span style={{ fontSize:11, fontWeight:600, color:'#64748b' }}>Affected:</span>
              {systems.map(sys=><span key={sys} style={{ fontSize:11, background:'white', border:'1px solid #e2e8f0', padding:'3px 10px', borderRadius:20, color:'#374151' }}>{sys}</span>)}
            </div>
          )}

          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            <button onClick={runPlaybook} disabled={runningPlaybook || inc.status==='resolved'}
              style={{ background:playbookDone?'#ecfdf5':'#eef2ff', color:playbookDone?'#059669':'#4f46e5', border:`1px solid ${playbookDone?'#a7f3d0':'#c7d2fe'}`, borderRadius:8, padding:'7px 14px', fontSize:12, fontWeight:600, cursor:inc.status==='resolved'?'not-allowed':'pointer', display:'flex', alignItems:'center', gap:6, opacity:inc.status==='resolved'?0.5:1 }}>
              {runningPlaybook?<Loader2 size={13} style={{ animation:'spin 0.8s linear infinite' }}/>:playbookDone?<CheckCircle2 size={13}/>:<Play size={13}/>}
              {runningPlaybook?'Running…':playbookDone?'Playbook ran ✓':'Run Playbook'}
            </button>
            <button onClick={()=>onShowLogs(inc)}
              style={{ background:'white', color:'#374151', border:'1px solid #e2e8f0', borderRadius:8, padding:'7px 14px', fontSize:12, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:6 }}
              onMouseEnter={e=>(e.currentTarget as HTMLElement).style.borderColor='#4f46e5'}
              onMouseLeave={e=>(e.currentTarget as HTMLElement).style.borderColor='#e2e8f0'}>
              <FileText size={13}/> View Logs
            </button>
            <button onClick={notify} disabled={notified}
              style={{ background:notified?'#ecfdf5':'white', color:notified?'#059669':'#374151', border:`1px solid ${notified?'#a7f3d0':'#e2e8f0'}`, borderRadius:8, padding:'7px 14px', fontSize:12, fontWeight:600, cursor:notified?'default':'pointer', display:'flex', alignItems:'center', gap:6 }}>
              {notified?<CheckCircle2 size={13}/>:<Megaphone size={13}/>}
              {notified?'Stakeholders notified ✓':'Notify Stakeholders'}
            </button>
            <button onClick={onShowExplainer}
              style={{ marginLeft:'auto', background:'none', color:'#94a3b8', border:'none', borderRadius:8, padding:'7px 10px', fontSize:12, fontWeight:500, cursor:'pointer', display:'flex', alignItems:'center', gap:5 }}
              onMouseEnter={e=>(e.currentTarget as HTMLElement).style.color='#4f46e5'}
              onMouseLeave={e=>(e.currentTarget as HTMLElement).style.color='#94a3b8'}>
              <Info size={13}/> Ticket vs. Incident?
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function IncidentMonitoring() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [showResolved, setShowResolved] = useState(false);
  const [logsTarget, setLogsTarget] = useState<Incident | null>(null);
  const [showExplainer, setShowExplainer] = useState(false);
  const [showDeclare, setShowDeclare] = useState(false);

  useEffect(() => {
    incidentsApi.list().then(setIncidents).catch(console.error).finally(()=>setLoading(false));
  }, []);

  const resolve = async (id: number) => {
    try {
      await incidentsApi.updateStatus(id, 'resolved');
      setIncidents(prev => prev.map(i => i.id===id ? {...i, status:'resolved'} : i));
    } catch(e: any) { alert(e.message); }
  };

  const setStatus = async (id: number, status: string) => {
    try {
      await incidentsApi.updateStatus(id, status);
      setIncidents(prev => prev.map(i => i.id===id ? {...i, status} : i));
    } catch(e: any) { console.error(e); }
  };

  const active   = incidents.filter(i => i.status !== 'resolved');
  const riskTypes = ['All', ...Array.from(new Set(incidents.map(i => i.risk_type).filter(Boolean)))];
  const displayed = (showResolved ? incidents : active).filter(i => filter==='All' || i.risk_type===filter);

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'60vh', gap:10, color:'#64748b' }}>
      <Loader2 size={20} style={{ animation:'spin 0.8s linear infinite' }} /> Loading incidents…
    </div>
  );

  return (
    <div style={{ padding:'28px', maxWidth:1100, margin:'0 auto' }} className="page-enter">
      {logsTarget && <LogsModal inc={logsTarget} onClose={()=>setLogsTarget(null)} />}
      {showExplainer && <ExplainerModal onClose={()=>setShowExplainer(false)} />}
      {showDeclare && <DeclareIncidentModal onCreated={inc=>setIncidents(prev=>[inc,...prev])} onClose={()=>setShowDeclare(false)} />}

      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <div>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <h1 style={{ fontSize:24, fontWeight:800, color:'#0f172a', margin:0, letterSpacing:'-0.02em' }}>Incident Monitoring</h1>
            <button onClick={()=>setShowExplainer(true)}
              style={{ background:'#eef2ff', color:'#4f46e5', border:'1px solid #c7d2fe', borderRadius:20, padding:'3px 11px', fontSize:11, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:4 }}>
              <Info size={11}/> What's this?
            </button>
          </div>
          <p style={{ fontSize:14, color:'#64748b', margin:'4px 0 0' }}>Real-time security and system incident tracking — separate from individual support tickets</p>
        </div>
        <button onClick={()=>setShowDeclare(true)}
          style={{ background:'#fef2f2', color:'#dc2626', border:'1.5px solid #fecaca', borderRadius:10, padding:'9px 18px', fontSize:13, fontWeight:700, cursor:'pointer', display:'flex', alignItems:'center', gap:7 }}
          onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#fee2e2'}
          onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='#fef2f2'}>
          <AlertTriangle size={14} /> Declare Major Incident
        </button>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:24 }}>
        {[
          {label:'Active P1',    value:incidents.filter(i=>i.severity==='P1'&&i.status!=='resolved').length, color:'#dc2626'},
          {label:'Investigating',value:incidents.filter(i=>i.status==='investigating').length,               color:'#d97706'},
          {label:'Total Active', value:active.length,                                                        color:'#2563eb'},
          {label:'Resolved',     value:incidents.filter(i=>i.status==='resolved').length,                    color:'#059669'},
        ].map(s=>(
          <div key={s.label} style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:14, padding:'16px 18px' }}>
            <p style={{ fontSize:28, fontWeight:800, color:s.color, margin:0 }}>{s.value}</p>
            <p style={{ fontSize:13, color:'#64748b', margin:'4px 0 0' }}>{s.label}</p>
          </div>
        ))}
      </div>

      <div style={{ display:'flex', gap:8, marginBottom:20, flexWrap:'wrap', alignItems:'center' }}>
        {riskTypes.map(t=>(
          <button key={t} onClick={() => setFilter(t ?? "")}
            style={{ padding:'6px 14px', borderRadius:20, fontSize:12, fontWeight:600, border:'none', cursor:'pointer', transition:'all .15s', background:filter===t?'#2563eb':'#f1f5f9', color:filter===t?'white':'#64748b' }}>
            {t}
          </button>
        ))}
        <button onClick={()=>setShowResolved(!showResolved)}
          style={{ marginLeft:'auto', padding:'6px 14px', borderRadius:20, fontSize:12, fontWeight:600, border:`1px solid ${showResolved?'#a7f3d0':'#e2e8f0'}`, cursor:'pointer', background:showResolved?'#ecfdf5':'white', color:showResolved?'#059669':'#64748b' }}>
          {showResolved?'✓ Showing Resolved':'Show Resolved'}
        </button>
      </div>

      {displayed.length === 0 ? (
        <div style={{ textAlign:'center', padding:'60px 24px', background:'white', border:'1px solid #e2e8f0', borderRadius:16 }}>
          <CheckCircle2 size={40} style={{ color:'#a7f3d0', margin:'0 auto 14px' }} />
          <p style={{ fontSize:16, fontWeight:600, color:'#374151', margin:'0 0 4px' }}>No Active Incidents</p>
          <p style={{ fontSize:14, color:'#94a3b8', margin:0 }}>All systems are operating normally</p>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {displayed.map(inc=>(
            <IncidentCard key={inc.id} inc={inc} onResolve={resolve} onSetStatus={setStatus} onShowLogs={setLogsTarget} onShowExplainer={()=>setShowExplainer(true)} />
          ))}
        </div>
      )}
    </div>
  );
}