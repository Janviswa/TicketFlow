'use client';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Brain, Upload, X, CheckCircle2, Sparkles, AlertTriangle, Zap, ArrowLeft, Loader2, Building } from 'lucide-react';
import { tickets as ticketsApi, ai, getStoredUser } from '@/lib/api';

const PRIORITY_STYLE: Record<string,{bg:string;color:string;border:string;label:string}> = {
  critical:{bg:'#fef2f2',color:'#dc2626',border:'#fecaca',label:'🔴 Critical'},
  high:    {bg:'#fffbeb',color:'#d97706',border:'#fde68a',label:'🟠 High'},
  medium:  {bg:'#eff6ff',color:'#2563eb',border:'#bfdbfe',label:'🔵 Medium'},
  low:     {bg:'#ecfdf5',color:'#059669',border:'#a7f3d0',label:'🟢 Low'},
};

const DEPARTMENTS = ['General IT','Network','Security','Email & Comms','Software','Hardware','Cloud & Infra','HR Systems'];

function CreateTicketContent() {
  const router = useRouter();
  const params = useSearchParams();
  const user = getStoredUser();
  const aiTitle = params.get('title') ? decodeURIComponent(params.get('title')!) : '';
  const aiDesc  = params.get('desc')  ? decodeURIComponent(params.get('desc')!)  : '';
  const prefill = params.get('q')     ? decodeURIComponent(params.get('q')!)     : aiDesc || aiTitle;
  const fromAI  = params.get('from') === 'ai';

  const [form, setForm] = useState({
    title: aiTitle || (fromAI ? prefill.substring(0, 80) : ''),
    description: aiDesc || (fromAI ? prefill : ''),
    category: 'General IT',
    priority: 'medium',
    department: user?.department || '',
  });
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzed, setAnalyzed] = useState(false);
  const [aiResult, setAiResult] = useState<{ priority:string; category:string; risk:number; risk_level:string; sentiment:string; summary:string } | null>(null);
  const [files, setFiles] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [createdTicket, setCreatedTicket] = useState<any>(null);
  const [useAI, setUseAI] = useState(fromAI);

  useEffect(() => {
    if (fromAI && (form.title || form.description) && !analyzed) {
      setTimeout(() => runAnalysis(), 600);
    }
  }, []);

  const runAnalysis = async () => {
    if (!form.title && !form.description) return;
    setAnalyzing(true);
    try {
      const text = `${form.title} ${form.description}`;
      const [classify, risk] = await Promise.all([
        ai.classify(form.title || prefill, form.description || prefill),
        ai.risk(form.title || prefill, form.description || prefill),
      ]);
      setAiResult({
        priority: classify.priority,
        category: classify.category,
        risk: risk.score,
        risk_level: risk.level,
        sentiment: classify.sentiment,
        summary: risk.summary,
      });
      // Derive priority from risk score to keep them consistent
      const riskBasedPriority = risk.score >= 80 ? 'critical' : risk.score >= 60 ? 'high' : risk.score >= 35 ? 'medium' : 'low';
      setForm(f => ({ ...f, priority: riskBasedPriority, category: classify.category }));
      setAnalyzed(true);
    } catch(e) {
      console.error('AI analysis failed', e);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = async () => {
    if (!form.title || !form.description || !user?.id) return;
    setSubmitting(true);
    try {
      const ticket = await ticketsApi.create({
        title: form.title,
        description: form.description,
        category: form.category,
        priority: form.priority,
        department: form.department || user.department,
        submitter_id: user.id,
      });
      setCreatedTicket(ticket);
      setSubmitted(true);
    } catch(e: any) {
      alert(e.message || 'Failed to create ticket');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted && createdTicket) {
    const p = PRIORITY_STYLE[createdTicket.priority] || PRIORITY_STYLE.medium;
    return (
      <div style={{ minHeight:'80vh', display:'flex', alignItems:'center', justifyContent:'center', padding:24 }}>
        <div style={{ textAlign:'center', maxWidth:420 }}>
          <div style={{ width:72, height:72, background:'#ecfdf5', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 20px' }}>
            <CheckCircle2 size={36} style={{ color:'#059669' }} />
          </div>
          <h2 style={{ fontSize:24, fontWeight:800, color:'#0f172a', marginBottom:8 }}>Ticket Created!</h2>
          <p style={{ fontSize:15, color:'#64748b', marginBottom:4 }}>Ticket <strong style={{ color:'#0f172a' }}>#{createdTicket.id}</strong> has been submitted.</p>
          <p style={{ fontSize:14, color:'#64748b', marginBottom:20 }}>AI detected priority and routed it to <strong style={{ color:'#0f172a' }}>{createdTicket.category||'IT Support'}</strong>.</p>
          <div style={{ background:p.bg, border:`1px solid ${p.border}`, borderRadius:12, padding:'12px 20px', marginBottom:24, display:'inline-flex', alignItems:'center', gap:8 }}>
            <span style={{ fontSize:14, fontWeight:700, color:p.color }}>{p.label} Priority</span>
            {createdTicket.risk_score > 0 && <span style={{ fontSize:13, color:p.color }}>· Risk: {createdTicket.risk_score}%</span>}
          </div>
          {createdTicket.risk_score > 70 && (
            <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:12, padding:14, marginBottom:20, display:'flex', gap:10, textAlign:'left' }}>
              <AlertTriangle size={16} style={{ color:'#dc2626', flexShrink:0, marginTop:1 }} />
              <p style={{ fontSize:13, color:'#991b1b', margin:0 }}><strong>High risk detected!</strong> The IT security team has been notified automatically.</p>
            </div>
          )}
          <div style={{ display:'flex', gap:10, justifyContent:'center' }}>
            <button onClick={()=>router.push('/tickets')} style={{ background:'#2563eb', color:'white', border:'none', borderRadius:10, padding:'10px 20px', fontSize:14, fontWeight:600, cursor:'pointer' }}>View My Tickets</button>
            <button onClick={()=>{setSubmitted(false);setAnalyzed(false);setAiResult(null);setCreatedTicket(null);setForm({title:'',description:'',category:'General IT',priority:'medium',department:user?.department||''});}}
              style={{ background:'white', color:'#374151', border:'1px solid #e2e8f0', borderRadius:10, padding:'10px 20px', fontSize:14, fontWeight:500, cursor:'pointer' }}>New Ticket</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding:'28px', maxWidth:1000, margin:'0 auto' }} className="page-enter">
      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:24 }}>
        <button onClick={()=>router.back()} style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:8, padding:8, cursor:'pointer', color:'#64748b', display:'flex' }}>
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 style={{ fontSize:22, fontWeight:800, color:'#0f172a', margin:0 }}>
            {fromAI && aiTitle ? '🤖 AI Pre-filled Ticket' : fromAI ? '🤖 AI-Assisted Ticket' : 'Create Support Ticket'}
          </h1>
          <p style={{ fontSize:13, color:'#64748b', margin:'3px 0 0' }}>
            {fromAI ? 'Pre-filled from your AI chat · AI will auto-detect department & priority' : 'AI will detect department, priority, and risk level automatically.'}
          </p>
        </div>
      </div>

      <div style={{ display:'flex', gap:8, marginBottom:24 }}>
        <button onClick={()=>setUseAI(true)} style={{ padding:'8px 18px', borderRadius:10, fontSize:13, fontWeight:600, border:'none', cursor:'pointer', background:useAI?'#2563eb':'#f1f5f9', color:useAI?'white':'#64748b', display:'flex', alignItems:'center', gap:6, transition:'all .2s' }}>
          <Brain size={14} /> AI-Assisted
        </button>
        <button onClick={()=>setUseAI(false)} style={{ padding:'8px 18px', borderRadius:10, fontSize:13, fontWeight:600, border:'none', cursor:'pointer', background:!useAI?'#2563eb':'#f1f5f9', color:!useAI?'white':'#64748b', display:'flex', alignItems:'center', gap:6, transition:'all .2s' }}>
          <Zap size={14} /> Manual
        </button>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:20 }}>
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <div style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:16, padding:22 }}>
            <h2 style={{ fontSize:15, fontWeight:700, color:'#0f172a', marginBottom:18 }}>Issue Details</h2>
            <div style={{ marginBottom:16 }}>
              <label style={{ fontSize:13, fontWeight:600, color:'#374151', display:'block', marginBottom:6 }}>Title *</label>
              <input value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} placeholder="Brief summary of the issue"
                style={{ width:'100%', background:'#f8fafc', border:'1.5px solid #e2e8f0', borderRadius:10, padding:'10px 14px', fontSize:14, color:'#0f172a', outline:'none', transition:'border .2s', boxSizing:'border-box' }}
                onFocus={e=>e.target.style.borderColor='#4f46e5'} onBlur={e=>e.target.style.borderColor='#e2e8f0'} />
            </div>
            <div style={{ marginBottom:16 }}>
              <label style={{ fontSize:13, fontWeight:600, color:'#374151', display:'block', marginBottom:6 }}>Description *</label>
              <textarea value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} rows={5}
                placeholder="Describe the issue in detail. Include error messages, affected users, steps to reproduce…"
                style={{ width:'100%', background:'#f8fafc', border:'1.5px solid #e2e8f0', borderRadius:10, padding:'10px 14px', fontSize:14, color:'#0f172a', outline:'none', resize:'vertical', lineHeight:1.6, transition:'border .2s', boxSizing:'border-box' }}
                onFocus={e=>e.target.style.borderColor='#4f46e5'} onBlur={e=>e.target.style.borderColor='#e2e8f0'} />
            </div>
            {!useAI && (
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                <div>
                  <label style={{ fontSize:13, fontWeight:600, color:'#374151', display:'block', marginBottom:6 }}>Department</label>
                  <select value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))}
                    style={{ width:'100%', background:'#f8fafc', border:'1.5px solid #e2e8f0', borderRadius:10, padding:'10px 14px', fontSize:14, color:'#0f172a', outline:'none' }}>
                    {DEPARTMENTS.map(d=><option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize:13, fontWeight:600, color:'#374151', display:'block', marginBottom:6 }}>Priority</label>
                  <select value={form.priority} onChange={e=>setForm(f=>({...f,priority:e.target.value}))}
                    style={{ width:'100%', background:'#f8fafc', border:'1.5px solid #e2e8f0', borderRadius:10, padding:'10px 14px', fontSize:14, color:'#0f172a', outline:'none' }}>
                    {['critical','high','medium','low'].map(p=><option key={p} value={p}>{p.charAt(0).toUpperCase()+p.slice(1)}</option>)}
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* File upload */}
          <div style={{ background:'white', border:'1.5px dashed #cbd5e1', borderRadius:16, padding:20, textAlign:'center', cursor:'pointer', transition:'all .2s' }}
            onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.borderColor='#4f46e5';(e.currentTarget as HTMLElement).style.background='#eef2ff';}}
            onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.borderColor='#cbd5e1';(e.currentTarget as HTMLElement).style.background='white';}}
            onClick={()=>{const i=document.createElement('input');i.type='file';i.multiple=true;i.onchange=e=>{const fs=Array.from((e.target as HTMLInputElement).files||[]).map(f=>f.name);setFiles(p=>[...p,...fs]);};i.click();}}>
            <Upload size={22} style={{ color:'#94a3b8', margin:'0 auto 8px' }} />
            <p style={{ fontSize:14, fontWeight:500, color:'#374151', margin:0 }}>Drop screenshots or log files</p>
            <p style={{ fontSize:12, color:'#94a3b8', margin:'4px 0 0' }}>PNG, JPG, PDF, TXT — up to 10MB each</p>
          </div>
          {files.length > 0 && (
            <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
              {files.map((f,i)=>(
                <div key={i} style={{ display:'flex', alignItems:'center', gap:6, background:'#f1f5f9', border:'1px solid #e2e8f0', borderRadius:8, padding:'5px 10px' }}>
                  <span style={{ fontSize:12, color:'#374151' }}>{f}</span>
                  <button onClick={()=>setFiles(p=>p.filter((_,j)=>j!==i))} style={{ background:'none', border:'none', cursor:'pointer', color:'#94a3b8', padding:0, lineHeight:1 }}><X size={12} /></button>
                </div>
              ))}
            </div>
          )}

          <div style={{ display:'flex', gap:10 }}>
            {useAI && (
              <button onClick={runAnalysis} disabled={(!form.title && !form.description) || analyzing}
                style={{ flex:1, background:analyzed?'#ecfdf5':'#f5f3ff', color:analyzed?'#059669':'#7c3aed', border:`1px solid ${analyzed?'#a7f3d0':'#e9d5ff'}`, borderRadius:10, padding:'11px', fontSize:14, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8, transition:'all .2s' }}>
                {analyzing?<><Loader2 size={15} style={{ animation:'spin 0.8s linear infinite' }} /> Analyzing…</>:analyzed?<><CheckCircle2 size={15} /> Re-analyze</>:<><Brain size={15} /> Analyze with AI</>}
              </button>
            )}
            <button onClick={handleSubmit} disabled={!form.title || !form.description || submitting}
              style={{ flex:1, background:form.title&&form.description&&!submitting?'#2563eb':'#e2e8f0', color:form.title&&form.description&&!submitting?'white':'#94a3b8', border:'none', borderRadius:10, padding:'11px', fontSize:14, fontWeight:600, cursor:form.title&&form.description&&!submitting?'pointer':'not-allowed', display:'flex', alignItems:'center', justifyContent:'center', gap:8, transition:'all .2s' }}>
              {submitting?<><Loader2 size={15} style={{ animation:'spin 0.8s linear infinite' }} /> Submitting…</>:<><Zap size={15} /> Submit Ticket</>}
            </button>
          </div>
        </div>

        {/* AI panel */}
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div style={{ background:'white', border:`1.5px solid ${analyzed?'#c7d2fe':'#e2e8f0'}`, borderRadius:16, padding:18, transition:'all .3s' }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:14 }}>
              <div style={{ width:32, height:32, borderRadius:10, background:'#eef2ff', display:'flex', alignItems:'center', justifyContent:'center' }}><Brain size={16} style={{ color:'#4f46e5' }} /></div>
              <h3 style={{ fontSize:14, fontWeight:700, color:'#0f172a', margin:0 }}>AI Auto-Detection</h3>
              {analyzed && <span style={{ marginLeft:'auto', fontSize:10, background:'#ecfdf5', color:'#059669', padding:'2px 8px', borderRadius:20, fontWeight:700 }}>LIVE</span>}
            </div>

            {!analyzed && !analyzing && (
              <div style={{ textAlign:'center', padding:'24px 0' }}>
                <Sparkles size={28} style={{ color:'#c7d2fe', margin:'0 auto 10px' }} />
                <p style={{ fontSize:13, color:'#94a3b8', margin:0 }}>Fill in issue details and click "Analyze with AI" to auto-detect department, priority, and risk.</p>
              </div>
            )}
            {analyzing && (
              <div style={{ textAlign:'center', padding:'20px 0' }}>
                <Loader2 size={28} style={{ color:'#4f46e5', margin:'0 auto 12px', animation:'spin 0.8s linear infinite' }} />
                <p style={{ fontSize:13, color:'#64748b', margin:'0 0 12px' }}>Running AI analysis…</p>
                {['Tokenizing input','Detecting department','Calculating risk','Predicting priority'].map((s,i)=>(
                  <div key={i} style={{ display:'flex', alignItems:'center', gap:8, fontSize:12, color:'#94a3b8', marginBottom:6, justifyContent:'center' }}>
                    <div style={{ width:6, height:6, borderRadius:'50%', background:'#4f46e5' }} />{s}
                  </div>
                ))}
              </div>
            )}
            {aiResult && !analyzing && (
              <div>
                <div style={{ background:'#f8fafc', borderRadius:10, padding:'10px 12px', marginBottom:10, display:'flex', alignItems:'center', gap:10 }}>
                  <Building size={15} style={{ color:'#2563eb', flexShrink:0 }} />
                  <div>
                    <p style={{ fontSize:10, color:'#94a3b8', margin:0, textTransform:'uppercase', fontWeight:700 }}>Auto-routed to</p>
                    <p style={{ fontSize:14, fontWeight:700, color:'#0f172a', margin:0 }}>{aiResult.category}</p>
                  </div>
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginBottom:10 }}>
                  {(()=>{const derivedPriority = aiResult.risk>=80?'critical':aiResult.risk>=60?'high':aiResult.risk>=35?'medium':'low'; const ps=PRIORITY_STYLE[derivedPriority]||PRIORITY_STYLE.medium;return(
                    <div style={{ background:ps.bg, border:`1px solid ${ps.border}`, borderRadius:10, padding:'10px 12px' }}>
                      <p style={{ fontSize:10, color:ps.color, margin:0, fontWeight:700, textTransform:'uppercase' }}>Priority</p>
                      <p style={{ fontSize:16, fontWeight:800, color:ps.color, margin:'2px 0 0', textTransform:'capitalize' }}>{derivedPriority}</p>
                    </div>
                  );})()}
                  <div style={{ background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:10, padding:'10px 12px' }}>
                    <p style={{ fontSize:10, color:'#94a3b8', margin:0, fontWeight:700, textTransform:'uppercase' }}>Risk Score</p>
                    <p style={{ fontSize:16, fontWeight:800, color:aiResult.risk>=80?'#dc2626':aiResult.risk>=35?'#d97706':'#059669', margin:'2px 0 0' }}>{aiResult.risk}%</p>
                  </div>
                </div>
                <div style={{ background:'#eef2ff', border:'1px solid #c7d2fe', borderRadius:10, padding:'10px 12px' }}>
                  <p style={{ fontSize:10, fontWeight:700, color:'#4f46e5', margin:'0 0 5px', textTransform:'uppercase' }}>AI Summary</p>
                  <p style={{ fontSize:12, color:'#1e1b4b', margin:0, lineHeight:1.6 }}>{aiResult.summary}</p>
                </div>
                {aiResult.risk > 70 && (
                  <div style={{ marginTop:10, background:'#fef2f2', border:'1px solid #fecaca', borderRadius:10, padding:'10px 12px', display:'flex', gap:8 }}>
                    <AlertTriangle size={14} style={{ color:'#dc2626', flexShrink:0, marginTop:1 }} />
                    <p style={{ fontSize:12, color:'#991b1b', margin:0 }}>High risk! This ticket will be immediately escalated to the security team.</p>
                  </div>
                )}
              </div>
            )}
          </div>

          <div style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:14, padding:16 }}>
            <h4 style={{ fontSize:13, fontWeight:700, color:'#0f172a', margin:'0 0 12px' }}>Tips for faster resolution</h4>
            {['Include error messages or codes','Mention affected users/systems','Describe steps to reproduce','Attach screenshots if possible','Note when the issue started'].map(tip=>(
              <div key={tip} style={{ display:'flex', gap:8, marginBottom:7, alignItems:'center' }}>
                <CheckCircle2 size={12} style={{ color:'#2563eb', flexShrink:0 }} />
                <p style={{ fontSize:12, color:'#64748b', margin:0 }}>{tip}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CreateTicket() {
  return (
    <Suspense fallback={<div style={{ padding:40, textAlign:'center', color:'#64748b' }}>Loading…</div>}>
      <CreateTicketContent />
    </Suspense>
  );
}