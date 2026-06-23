'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, X, CheckCircle2 } from 'lucide-react';
import { auth, saveSession } from '@/lib/api';
import { TicketFlowLoginWordmark } from '@/components/layout/Logo';

const FEATURES = [
  { icon: '🤖', title: 'AI-Powered Triage',  desc: 'Smart routing instantly'        },
  { icon: '⚡', title: 'Risk Detection',      desc: 'Critical issues auto-flagged'   },
  { icon: '💬', title: 'RAG Chat Assistant',  desc: 'Answers before tickets'         },
  { icon: '📊', title: 'Live Analytics',      desc: 'SLA & resolution times'         },
];

const DEMO_ACCOUNTS = [
  { role: 'Admin',    email: 'janani@test.com',     password: 'Password123!' },
  { role: 'Support',  email: 'james@support.com',    password: 'james123'    },
  { role: 'Employee', email: 'ashley@employee.com',  password: 'ashley123'   },
];

function ForgotModal({ onClose }: { onClose: () => void }) {
  const [email, setEmail] = useState('');
  const [sent, setSent]   = useState(false);
  const [busy, setBusy]   = useState(false);
  const [err, setErr]     = useState('');
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) { setErr('Please enter your email.'); return; }
    setErr(''); setBusy(true);
    await new Promise(r => setTimeout(r, 1200));
    setBusy(false); setSent(true);
  };
  return (
    <div style={{ position:'fixed', inset:0, zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', background:'rgba(15,23,42,0.5)', backdropFilter:'blur(4px)' }} onClick={onClose}>
      <div style={{ background:'white', borderRadius:20, padding:'32px', width:'100%', maxWidth:380, boxShadow:'0 20px 60px rgba(0,0,0,0.2)', position:'relative' }} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} style={{ position:'absolute', top:16, right:16, background:'#f1f5f9', border:'none', borderRadius:8, width:28, height:28, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}><X size={14}/></button>
        {sent ? (
          <div style={{ textAlign:'center' }}>
            <div style={{ width:52, height:52, borderRadius:'50%', background:'#ecfdf5', border:'2px solid #a7f3d0', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px' }}><CheckCircle2 size={26} color="#059669"/></div>
            <h2 style={{ fontSize:20, fontWeight:800, color:'#0f172a', margin:'0 0 8px' }}>Check your email</h2>
            <p style={{ fontSize:13, color:'#64748b', margin:'0 0 20px' }}>Reset link sent to <strong>{email}</strong></p>
            <button onClick={onClose} style={{ background:'#4f46e5', color:'white', border:'none', borderRadius:10, padding:'11px', fontSize:14, fontWeight:600, cursor:'pointer', width:'100%' }}>Back to Sign In</button>
          </div>
        ) : (
          <>
            <h2 style={{ fontSize:20, fontWeight:800, color:'#0f172a', margin:'0 0 4px' }}>Reset password</h2>
            <p style={{ fontSize:13, color:'#64748b', margin:'0 0 20px' }}>Enter your email and we'll send a reset link.</p>
            {err && <p style={{ fontSize:12, color:'#dc2626', margin:'0 0 10px' }}>{err}</p>}
            <form onSubmit={submit}>
              <div style={{ position:'relative', marginBottom:14 }}>
                <Mail size={13} style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'#94a3b8' }}/>
                <input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@company.com" autoFocus
                  style={{ width:'100%', border:'1.5px solid #e2e8f0', borderRadius:10, padding:'11px 12px 11px 32px', fontSize:14, outline:'none', boxSizing:'border-box' }}
                  onFocus={e=>e.target.style.borderColor='#4f46e5'} onBlur={e=>e.target.style.borderColor='#e2e8f0'}/>
              </div>
              <button type="submit" disabled={busy} style={{ width:'100%', display:'flex', alignItems:'center', justifyContent:'center', gap:8, padding:'12px', fontSize:14, fontWeight:600, color:'white', background:'linear-gradient(135deg,#4f46e5,#7c3aed)', border:'none', borderRadius:10, cursor:'pointer' }}>
                {busy ? <><Loader2 size={14} style={{ animation:'spin .8s linear infinite' }}/> Sending…</> : 'Send Reset Link'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm]             = useState({ email:'', password:'' });
  const [showPass, setShowPass]     = useState(false);
  const [loading, setLoading]       = useState(false);
  const [routing, setRouting]       = useState(false);
  const [error, setError]           = useState('');
  const [showForgot, setShowForgot] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password) { setError('Please enter your email and password.'); return; }
    setError(''); setLoading(true);
    try {
      const data = await auth.login(form.email.trim(), form.password);
      saveSession(data.access_token, data.user);
      setRouting(true);
      const dest = data.user.role === 'admin' ? '/admin' : data.user.role === 'support' ? '/support' : '/dashboard';
      setTimeout(() => router.push(dest), 600);
    } catch (err: any) {
      setLoading(false);
      setError(err.message || 'Invalid email or password.');
    }
  };

  return (
    <>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes spin        { to { transform: rotate(360deg); } }
        @keyframes statusPulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.4;transform:scale(1.8)} }
        @keyframes fadeUp      { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes floatBoard  { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
      `}</style>

      {showForgot && <ForgotModal onClose={() => setShowForgot(false)}/>}

      {/* ── PAGE WRAPPER ── */}
      <div style={{ height:'100vh', display:'flex', overflow:'hidden' }}>

        {/* ════════════════════════════════════════
            LEFT PANEL — all content contained within
        ════════════════════════════════════════ */}
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          padding: '28px 32px 20px',
          position: 'relative',
          overflow: 'hidden',
          background: 'linear-gradient(145deg,#1e1b4b 0%,#312e81 28%,#4f46e5 62%,#7c3aed 100%)',
          minWidth: 0,
        }}>

          {/* dot grid overlay */}
          <div style={{ position:'absolute', inset:0, backgroundImage:'radial-gradient(rgba(255,255,255,0.055) 1px,transparent 1px)', backgroundSize:'26px 26px', pointerEvents:'none' }}/>

          {/* ── 1. LOGO ── */}
          <div style={{ position:'relative', zIndex:1, marginBottom:20, flexShrink:0 }}>
            <TicketFlowLoginWordmark />
          </div>

          {/* ── 2. HEADLINE + SUBTITLE — single line, no cutoff ── */}
          <div style={{ position:'relative', zIndex:1, marginBottom:18, flexShrink:0 }}>
            <h2 style={{ fontSize:'clamp(18px,2vw,26px)', fontWeight:900, color:'white', lineHeight:1.25, marginBottom:8, whiteSpace:'normal' }}>
              Smarter IT support, <span style={{ color:'#a5b4fc' }}>automated end-to-end.</span>
            </h2>
            <p style={{ fontSize:13, color:'rgba(255,255,255,0.65)', lineHeight:1.6, maxWidth:'100%' }}>
              AI-powered ticket routing, real-time risk detection, and a smart assistant that resolves issues before they escalate.
            </p>
          </div>

          {/* ── 3. KANBAN IMAGE — flex grows to fill remaining space ── */}
          <div style={{
            position: 'relative',
            zIndex: 1,
            borderRadius: 14,
            overflow: 'hidden',
            boxShadow: '0 16px 48px rgba(0,0,0,0.45)',
            border: '1px solid rgba(255,255,255,0.12)',
            animation: 'floatBoard 4s ease-in-out infinite',
            background: 'rgba(255,255,255,0.05)',
            flex: 1,
            minHeight: 0,
          }}>
            <img
              src="/images/login-kanban.png"
              alt="Ticket management system"
              style={{ width:'100%', height:'100%', objectFit:'contain', objectPosition:'center', display:'block' }}
            />
          </div>

          {/* ── 4. FEATURE BUBBLES — contained row ── */}
          <div style={{
            position: 'relative',
            zIndex: 1,
            display: 'grid',
            gridTemplateColumns: 'repeat(4,1fr)',
            gap: 8,
            marginTop: 14,
            flexShrink: 0,
          }}>
            {FEATURES.map((f, i) => (
              <div key={f.title} style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                background: 'rgba(255,255,255,0.09)',
                border: '1px solid rgba(255,255,255,0.14)',
                borderRadius: 12,
                padding: '8px 10px',
                animation: `fadeUp .5s ease ${.3+i*.07}s both`,
                minWidth: 0,
                overflow: 'hidden',
              }}>
                <div style={{ width:26, height:26, borderRadius:7, background:'rgba(255,255,255,0.13)', border:'1px solid rgba(255,255,255,0.15)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, flexShrink:0 }}>
                  {f.icon}
                </div>
                <div style={{ minWidth:0, overflow:'hidden' }}>
                  <p style={{ fontSize:10, fontWeight:700, color:'white', margin:0, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{f.title}</p>
                  <p style={{ fontSize:9, color:'rgba(255,255,255,0.45)', margin:0, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* ── 5. STATUS BAR ── */}
          <div style={{
            position: 'relative',
            zIndex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 7,
            marginTop: 12,
            flexShrink: 0,
          }}>
            <span style={{ width:6, height:6, background:'#4ade80', borderRadius:'50%', display:'inline-block', animation:'statusPulse 2s infinite' }}/>
            <p style={{ fontSize:10, color:'rgba(255,255,255,0.35)' }}>All systems operational · © 2026 TicketFlow</p>
          </div>

        </div>
        {/* END LEFT PANEL */}

        {/* ════════════════════════════════════════
            RIGHT PANEL
        ════════════════════════════════════════ */}
        <div style={{ width:'460px', flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', padding:'40px 36px', background:'linear-gradient(180deg,#f8fafc 0%,#eef2ff 100%)' }}>
          <div style={{
            width: '100%',
            maxWidth: '400px',
            background: 'white',
            borderRadius: 26,
            boxShadow: '0 24px 60px rgba(79,70,229,0.14), 0 6px 16px rgba(15,23,42,0.06)',
            border: '1px solid #eef0f6',
            padding: '28px 34px',
          }}>

            <div>
              <div style={{ marginBottom:20, textAlign: 'center' }}>
                <h1 style={{ fontSize:22, fontWeight:800, color:'#0f172a', marginBottom:4}}>Welcome back</h1>
                <p style={{ fontSize:13, color:'#64748b' }}>Sign in to access your workspace</p>
              </div>

              {error && (
                <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:10, padding:'10px 13px', marginBottom:14, display:'flex', gap:8, alignItems:'center' }}>
                  <span style={{ fontSize:14 }}>⚠️</span>
                  <p style={{ fontSize:13, color:'#dc2626' }}>{error}</p>
                </div>
              )}
              {routing && (
                <div style={{ background:'#eef2ff', border:'1px solid #c7d2fe', borderRadius:10, padding:'10px 13px', marginBottom:14, display:'flex', gap:8, alignItems:'center' }}>
                  <Loader2 size={14} style={{ color:'#4f46e5', animation:'spin .8s linear infinite', flexShrink:0 }}/>
                  <p style={{ fontSize:13, color:'#4f46e5', fontWeight:500 }}>Loading your workspace…</p>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom:12 }}>
                  <label style={{ fontSize:13, fontWeight:600, color:'#374151', display:'block', marginBottom:5 }}>Email address</label>
                  <div style={{ position:'relative' }}>
                    <Mail size={13} style={{ position:'absolute', left:11, top:'50%', transform:'translateY(-50%)', color:'#94a3b8' }}/>
                    <input type="email" value={form.email} onChange={e=>setForm(p=>({...p,email:e.target.value}))}
                      placeholder="you@company.com" autoComplete="email"
                      style={{ width:'100%', background:'#f8fafc', border:'1.5px solid #e2e8f0', borderRadius:10, padding:'11px 12px 11px 32px', fontSize:13, color:'#0f172a', outline:'none' }}
                      onFocus={e=>e.target.style.borderColor='#4f46e5'} onBlur={e=>e.target.style.borderColor='#e2e8f0'}/>
                  </div>
                </div>

                <div style={{ marginBottom:16 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
                    <label style={{ fontSize:13, fontWeight:600, color:'#374151' }}>Password</label>
                    <button type="button" onClick={()=>setShowForgot(true)}
                      style={{ fontSize:12, color:'#4f46e5', background:'none', border:'none', cursor:'pointer', padding:0, fontWeight:500 }}>
                      Forgot password?
                    </button>
                  </div>
                  <div style={{ position:'relative' }}>
                    <Lock size={13} style={{ position:'absolute', left:11, top:'50%', transform:'translateY(-50%)', color:'#94a3b8' }}/>
                    <input type={showPass?'text':'password'} value={form.password} onChange={e=>setForm(p=>({...p,password:e.target.value}))}
                      placeholder="Enter your password" autoComplete="current-password"
                      style={{ width:'100%', background:'#f8fafc', border:'1.5px solid #e2e8f0', borderRadius:10, padding:'11px 36px 11px 32px', fontSize:13, color:'#0f172a', outline:'none' }}
                      onFocus={e=>e.target.style.borderColor='#4f46e5'} onBlur={e=>e.target.style.borderColor='#e2e8f0'}/>
                    <button type="button" onClick={()=>setShowPass(!showPass)}
                      style={{ position:'absolute', right:11, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'#94a3b8', padding:0 }}>
                      {showPass ? <EyeOff size={13}/> : <Eye size={13}/>}
                    </button>
                  </div>
                </div>

                <button type="submit" disabled={loading}
                  style={{ width:'100%', display:'flex', alignItems:'center', justifyContent:'center', gap:8, padding:'12px', fontSize:14, fontWeight:600, color:'white', background:'linear-gradient(135deg,#4f46e5,#7c3aed)', border:'none', borderRadius:10, cursor:loading?'not-allowed':'pointer', opacity:loading?0.75:1, boxShadow:'0 4px 14px rgba(79,70,229,0.3)' }}>
                  {loading
                    ? <><Loader2 size={14} style={{ animation:'spin .8s linear infinite' }}/> Signing in…</>
                    : <>Sign In <ArrowRight size={14}/></>}
                </button>
              </form>
            </div>

            <div>
              <div style={{ marginTop:14, background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:12, padding:'10px 12px' }}>
                <p style={{ fontSize:9, fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:6 }}>
                  Demo accounts
                </p>
                <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
                  {DEMO_ACCOUNTS.map(acc => (
                    <button
                      key={acc.role}
                      type="button"
                      title={`Sign in as ${acc.role}`}
                      onClick={() => setForm({ email: acc.email, password: acc.password })}
                      style={{
                        display:'flex', alignItems:'center', justifyContent:'space-between', gap:8,
                        background:'white', border:'1px solid #e2e8f0', borderRadius:8,
                        padding:'5px 10px', cursor:'pointer', textAlign:'left', width:'100%',
                        transition:'border-color .15s, background .15s',
                      }}
                      onMouseEnter={e=>{ (e.currentTarget as HTMLElement).style.borderColor='#c7d2fe'; (e.currentTarget as HTMLElement).style.background='#eef2ff'; }}
                      onMouseLeave={e=>{ (e.currentTarget as HTMLElement).style.borderColor='#e2e8f0'; (e.currentTarget as HTMLElement).style.background='white'; }}>
                      <span style={{ fontSize:11, fontWeight:700, color:'#4f46e5', flexShrink:0 }}>{acc.role}</span>
                      <span style={{ fontSize:11, color:'#64748b', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                        {acc.email}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <p style={{ textAlign:'center', fontSize:13, color:'#64748b', marginTop:16 }}>
                New to TicketFlow?{' '}
                <a href="/auth/register" style={{ color:'#4f46e5', fontWeight:600, textDecoration:'none' }}>Create account</a>
              </p>
            </div>
          </div>
        </div>

      </div>
    </>
  );
}