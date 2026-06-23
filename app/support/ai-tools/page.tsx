'use client';
import { useState } from 'react';
import { Brain, Zap, Shield, Users, CheckCircle2, AlertTriangle, Loader2, BarChart3, ArrowRight } from 'lucide-react';
import { mockTickets, mockUsers } from '@/lib/data';

const TOOLS = [
  { id: 'classify', label: 'Priority Classifier', icon: <Zap size={18} />, color: '#2563eb', bg: '#eff6ff', desc: 'DistilBERT · <20ms' },
  { id: 'risk',     label: 'Risk Analyzer',       icon: <Shield size={18} />, color: '#dc2626', bg: '#fef2f2', desc: 'Multi-vector · <30ms' },
  { id: 'assign',   label: 'Smart Assignment',    icon: <Users size={18} />, color: '#059669', bg: '#ecfdf5', desc: 'Expertise + workload' },
  { id: 'summarize',label: 'Summarizer',          icon: <Brain size={18} />, color: '#7c3aed', bg: '#faf5ff', desc: 'Llama 4 Scout · <400ms' },
];

const pStyle: Record<string, { bg: string; color: string }> = {
  critical: { bg: '#fef2f2', color: '#dc2626' }, high: { bg: '#fffbeb', color: '#d97706' },
  medium:   { bg: '#eff6ff', color: '#2563eb' }, low:  { bg: '#ecfdf5', color: '#059669' },
};

const MODEL_STATUS = [
  { name: 'DistilBERT',             lat: '12ms',  ok: true },
  { name: 'Llama 4 Scout (Groq)',      lat: '230ms', ok: true },
  { name: 'sentence-transformers',  lat: '45ms',  ok: true },
  { name: 'ChromaDB',               lat: '8ms',   ok: true },
];

export default function AITools() {
  const [activeTool, setActiveTool] = useState('classify');
  const [input, setInput] = useState('');
  const [selectedTicket, setSelectedTicket] = useState(mockTickets[0].id);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Record<string, any> | null>(null);

  const agents = mockUsers.filter(u => u.role === 'support');

  const run = () => {
    if (!input && activeTool !== 'assign') return;
    setLoading(true); setResult(null);
    setTimeout(() => {
      const text = input.toLowerCase();
      const isHigh = text.includes('breach') || text.includes('security') || text.includes('hack') || text.includes('down');
      if (activeTool === 'classify') {
        setResult({ priority: isHigh ? 'critical' : 'medium', confidence: isHigh ? 0.961 : 0.847, category: text.includes('network') || text.includes('vpn') ? 'Network' : text.includes('email') ? 'Email' : 'Software', sentiment: isHigh ? 'angry' : 'neutral' });
      } else if (activeTool === 'risk') {
        const score = isHigh ? 91 : 38;
        setResult({ score, level: score > 80 ? 'critical' : score > 50 ? 'high' : 'medium', recommendation: score > 80 ? 'Immediate escalation to security team required.' : 'Assign to available agent. Standard SLA applies.', factors: isHigh ? ['Authentication bypass risk', 'Sensitive data exposure', 'External IP origin'] : ['Low business impact'] });
      } else if (activeTool === 'assign') {
        setResult({ recommended: 'Priya Patel', agentId: 'u4', confidence: 0.92, reason: 'Best expertise match. Currently at 40% workload. 97% satisfaction.', alternatives: agents.slice(0, 2).map(a => ({ name: a.name, score: +(0.6 + Math.random() * 0.25).toFixed(2), workload: a.workload })) });
      } else {
        setResult({ summary: `This ticket reports ${input.substring(0, 80)}. Analysis: standard IT issue. Recommended approach: check recent system changes and run standard diagnostics. Estimated resolution: 2-4 hours.`, keyPoints: ['Impact: moderate', 'Root cause: likely config change', 'SLA: within threshold'], est: '2-4 hours' });
      }
      setLoading(false);
    }, 1600);
  };

  const active = TOOLS.find(t => t.id === activeTool)!;

  return (
    <div style={{ padding: '28px', maxWidth: 1100, margin: '0 auto' }} className="page-enter">
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', margin: 0, letterSpacing: '-0.02em' }}>AI Tools</h1>
        <p style={{ fontSize: 14, color: '#64748b', margin: '4px 0 0' }}>DistilBERT · Llama 4 Scout · sentence-transformers · ChromaDB</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 20 }}>
        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {TOOLS.map(tool => (
              <button key={tool.id} onClick={() => { setActiveTool(tool.id); setResult(null); setInput(''); }}
                style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 12, border: `1.5px solid ${activeTool === tool.id ? tool.color : '#e2e8f0'}`, background: activeTool === tool.id ? tool.bg : 'white', cursor: 'pointer', transition: 'all .2s', textAlign: 'left' }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: activeTool === tool.id ? 'white' : tool.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: tool.color, flexShrink: 0, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>{tool.icon}</div>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', margin: 0 }}>{tool.label}</p>
                  <p style={{ fontSize: 11, color: '#94a3b8', margin: '1px 0 0' }}>{tool.desc}</p>
                </div>
              </button>
            ))}
          </div>

          {/* Model status */}
          <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 14, padding: 16 }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 10px' }}>Model Status</p>
            {MODEL_STATUS.map(m => (
              <div key={m.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid #f1f5f9' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#059669', display: 'block' }} />
                  <span style={{ fontSize: 12, color: '#374151' }}>{m.name}</span>
                </div>
                <span style={{ fontSize: 11, color: '#94a3b8' }}>{m.lat}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Workspace */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 16, padding: 22 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
              <div style={{ width: 36, height: 36, borderRadius: 11, background: active.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: active.color }}>{active.icon}</div>
              <div>
                <p style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: 0 }}>{active.label}</p>
                <p style={{ fontSize: 12, color: '#94a3b8', margin: 0 }}>{active.desc}</p>
              </div>
              <span style={{ marginLeft: 'auto', fontSize: 10, background: '#ecfdf5', color: '#059669', padding: '3px 9px', borderRadius: 20, fontWeight: 700 }}>LIVE</span>
            </div>

            {activeTool === 'assign' ? (
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Select Ticket to Assign</label>
                <select value={selectedTicket} onChange={e => setSelectedTicket(e.target.value)}
                  style={{ width: '100%', background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: 10, padding: '10px 14px', fontSize: 14, color: '#0f172a', outline: 'none' }}>
                  {mockTickets.map(t => <option key={t.id} value={t.id}>{t.id} — {t.title.substring(0, 50)}…</option>)}
                </select>
              </div>
            ) : (
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>
                  {activeTool === 'classify' ? 'Ticket Title + Description' : activeTool === 'risk' ? 'Ticket Content' : 'Full Ticket Thread'}
                </label>
                <textarea value={input} onChange={e => setInput(e.target.value)} rows={5}
                  placeholder={activeTool === 'classify' ? 'Paste ticket title and description to classify…' : activeTool === 'risk' ? 'Paste ticket content to analyze for risks…' : 'Paste full ticket content for summarization…'}
                  style={{ width: '100%', background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: 10, padding: '10px 14px', fontSize: 14, color: '#0f172a', outline: 'none', resize: 'vertical', lineHeight: 1.6 }}
                  onFocus={e => e.target.style.borderColor = '#4f46e5'}
                  onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
              </div>
            )}

            <button onClick={run} disabled={(!input && activeTool !== 'assign') || loading}
              style={{ marginTop: 14, width: '100%', background: (input || activeTool === 'assign') && !loading ? active.color : '#e2e8f0', color: (input || activeTool === 'assign') && !loading ? 'white' : '#94a3b8', border: 'none', borderRadius: 10, padding: '12px', fontSize: 14, fontWeight: 600, cursor: (input || activeTool === 'assign') && !loading ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'all .2s' }}>
              {loading ? <><Loader2 size={15} style={{ animation: 'spin 0.8s linear infinite' }} /> Running analysis…</> : <><Brain size={15} /> Run {active.label}</>}
            </button>
          </div>

          {/* Results */}
          {loading && (
            <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 16, padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <Loader2 size={18} style={{ color: '#4f46e5', animation: 'spin 0.8s linear infinite' }} />
                <span style={{ fontSize: 14, color: '#64748b' }}>Processing with AI models…</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {['Tokenizing input', 'Running inference', 'Post-processing', 'Formatting results'].map((s, i) => (
                  <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#94a3b8' }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#4f46e5', animation: `bounce-dot 1.4s ease-in-out ${i * 0.15}s infinite` }} />
                    {s}
                  </div>
                ))}
              </div>
            </div>
          )}

          {result && !loading && (
            <div style={{ background: 'white', border: `1.5px solid ${active.color}30`, borderRadius: 16, padding: 22 }} className="animate-fade-in">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
                <CheckCircle2 size={18} style={{ color: '#059669' }} />
                <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: 0 }}>Analysis Results</h3>
                <span style={{ marginLeft: 'auto', fontSize: 10, background: '#ecfdf5', color: '#059669', padding: '3px 9px', borderRadius: 20, fontWeight: 700 }}>COMPLETE</span>
              </div>

              {activeTool === 'classify' && result && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div style={{ background: (pStyle[result.priority as string] || pStyle.medium).bg, borderRadius: 12, padding: '14px 16px' }}>
                    <p style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', margin: '0 0 5px' }}>Priority</p>
                    <p style={{ fontSize: 22, fontWeight: 800, color: (pStyle[result.priority as string] || pStyle.medium).color, margin: '0 0 4px', textTransform: 'capitalize' }}>{result.priority as string}</p>
                    <p style={{ fontSize: 12, color: '#64748b', margin: 0 }}>Confidence: <strong style={{ color: '#059669' }}>{result.confidence as number}</strong></p>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: '14px 16px' }}>
                    <p style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', margin: '0 0 5px' }}>Sentiment</p>
                    <p style={{ fontSize: 18, fontWeight: 700, color: '#374151', margin: '0 0 4px' }}>{result.sentiment === 'angry' ? '😠' : '😐'} {result.sentiment as string}</p>
                    <p style={{ fontSize: 12, color: '#64748b', margin: 0 }}>Category: <strong>{result.category as string}</strong></p>
                  </div>
                </div>
              )}

              {activeTool === 'risk' && result && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
                    <p style={{ fontSize: 48, fontWeight: 900, margin: 0, color: (result.score as number) > 70 ? '#dc2626' : '#d97706' }}>{result.score as number}%</p>
                    <div>
                      <span style={{ fontSize: 12, fontWeight: 700, padding: '4px 12px', borderRadius: 20, background: (result.score as number) > 70 ? '#fef2f2' : '#fffbeb', color: (result.score as number) > 70 ? '#dc2626' : '#d97706' }}>
                        {(result.level as string).toUpperCase()} RISK
                      </span>
                      <p style={{ fontSize: 13, color: '#64748b', margin: '8px 0 0' }}>{result.recommendation as string}</p>
                    </div>
                  </div>
                  <div>
                    {(result.factors as string[]).map(f => (
                      <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}>
                        <AlertTriangle size={13} style={{ color: '#dc2626', flexShrink: 0 }} /> {f}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTool === 'assign' && result && (
                <div>
                  <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: 12, padding: 16, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700 }}>PP</div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: '0 0 3px' }}>{result.recommended as string}</p>
                      <p style={{ fontSize: 12, color: '#64748b', margin: 0 }}>Confidence: <strong style={{ color: '#059669' }}>{result.confidence as number}</strong> · {result.reason as string}</p>
                    </div>
                    <button style={{ background: '#059669', color: 'white', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Assign →</button>
                  </div>
                  <p style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', margin: '0 0 8px' }}>Alternatives</p>
                  {(result.alternatives as { name: string; score: number; workload: number }[]).map(a => (
                    <div key={a.name} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}>
                      <span style={{ color: '#374151' }}>{a.name}</span>
                      <span style={{ color: '#94a3b8' }}>Workload: {a.workload}% · Score: <strong style={{ color: '#2563eb' }}>{a.score}</strong></span>
                    </div>
                  ))}
                </div>
              )}

              {activeTool === 'summarize' && result && (
                <div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 14, marginBottom: 12 }}>
                    <p style={{ fontSize: 14, color: '#374151', margin: 0, lineHeight: 1.7 }}>{result.summary as string}</p>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                    {(result.keyPoints as string[]).map(kp => (
                      <span key={kp} style={{ fontSize: 12, background: '#eef2ff', color: '#4f46e5', padding: '4px 10px', borderRadius: 20, border: '1px solid #c7d2fe' }}>{kp}</span>
                    ))}
                  </div>
                  <p style={{ fontSize: 13, color: '#64748b', margin: 0 }}>Estimated resolution: <strong style={{ color: '#0f172a' }}>{result.est as string}</strong></p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}