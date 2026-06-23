'use client';
import { useState } from 'react';
import { Brain, Save, RefreshCw, CheckCircle2, Cpu } from 'lucide-react';

const MODELS = [
  { id: 'distilbert', name: 'DistilBERT',        purpose: 'Ticket Classification',   accuracy: 94.2, lat: '12ms',  ver: 'v2.1' },
  { id: 'llama-4-scout',   name: 'Llama 4 Scout',        purpose: 'Generation + Summarize',  accuracy: 89.7, lat: '230ms', ver: 'v1.0' },
  { id: 'minilm',     name: 'all-MiniLM-L6',      purpose: 'Embeddings + RAG Search', accuracy: 92.1, lat: '45ms',  ver: 'v2'   },
  { id: 'chroma',     name: 'ChromaDB',            purpose: 'Vector Store + RAG',      accuracy: 96.5, lat: '8ms',   ver: 'v0.4' },
];

const TOGGLES = [
  { key: 'autoAssign',  label: 'Smart Auto-Assignment',     desc: 'Route tickets based on agent expertise and workload',    color: '#059669' },
  { key: 'sentiment',   label: 'Sentiment Analysis',        desc: 'Detect user emotion to prioritize frustrated users',     color: '#2563eb' },
  { key: 'autoSummary', label: 'Auto-Summarize Tickets',    desc: 'Generate concise summaries using Llama 4 Scout',            color: '#7c3aed' },
  { key: 'rag',         label: 'RAG Knowledge Retrieval',   desc: 'Search KB and suggest contextual replies automatically', color: '#d97706' },
  { key: 'riskAlert',   label: 'Risk Auto-Escalation',      desc: 'Immediately escalate tickets above risk threshold',      color: '#dc2626' },
];

export default function AISettings() {
  const [cfg, setCfg] = useState({ priorityThreshold: 0.85, riskAlert: 70, temperature: 0.7, maxDocs: 5 });
  const [toggles, setToggles] = useState({ autoAssign: true, sentiment: true, autoSummary: true, rag: true, riskAlert: false });
  const [saved, setSaved] = useState(false);
  const [retraining, setRetraining] = useState(false);

  const save = () => { setSaved(true); setTimeout(() => setSaved(false), 2500); };
  const retrain = () => { setRetraining(true); setTimeout(() => setRetraining(false), 3000); };

  const sliderStyle = { width: '100%', accentColor: '#4f46e5', cursor: 'pointer' };
  const labelStyle = { fontSize: 12, fontWeight: 600, color: '#374151', display: 'block' as const, marginBottom: 6 };

  return (
    <div style={{ padding: '28px', maxWidth: 1100, margin: '0 auto' }} className="page-enter">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', margin: 0, letterSpacing: '-0.02em' }}>AI Settings</h1>
          <p style={{ fontSize: 14, color: '#64748b', margin: '4px 0 0' }}>Configure AI models, thresholds, and automation</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={retrain} disabled={retraining}
            style={{ background: 'white', color: '#374151', border: '1px solid #e2e8f0', borderRadius: 10, padding: '9px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7 }}>
            <RefreshCw size={14} style={{ animation: retraining ? 'spin 0.8s linear infinite' : 'none' }} />
            {retraining ? 'Retraining…' : 'Retrain Models'}
          </button>
          <button onClick={save}
            style={{ background: saved ? '#059669' : '#2563eb', color: 'white', border: 'none', borderRadius: 10, padding: '9px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7, transition: 'all .2s' }}>
            {saved ? <><CheckCircle2 size={14} /> Saved!</> : <><Save size={14} /> Save Changes</>}
          </button>
        </div>
      </div>

      {/* Model cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 24 }}>
        {MODELS.map(m => (
          <div key={m.id} style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 14, padding: 18, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }} className="hover-lift">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: '#eef2ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Brain size={16} style={{ color: '#4f46e5' }} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, color: '#059669', background: '#ecfdf5', padding: '2px 7px', borderRadius: 20, fontWeight: 700 }}>
                <span style={{ width: 5, height: 5, background: '#059669', borderRadius: '50%' }} /> online
              </div>
            </div>
            <p style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', margin: '0 0 3px' }}>{m.name}</p>
            <p style={{ fontSize: 11, color: '#94a3b8', margin: '0 0 12px' }}>{m.purpose}</p>
            <p style={{ fontSize: 22, fontWeight: 800, color: '#059669', margin: '0 0 6px' }}>{m.accuracy}%</p>
            <div style={{ height: 5, background: '#f1f5f9', borderRadius: 3, overflow: 'hidden', marginBottom: 6 }}>
              <div style={{ height: '100%', width: `${m.accuracy}%`, background: '#059669', borderRadius: 3 }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#94a3b8' }}>
              <span>{m.lat}</span><span>v{m.ver}</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Thresholds */}
        <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 16, padding: 22 }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: '0 0 20px', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Cpu size={15} style={{ color: '#4f46e5' }} /> Classification Thresholds
          </h2>
          {[
            { label: 'Priority Confidence Threshold', key: 'priorityThreshold' as const, min: 0.5, max: 1, step: 0.01, suffix: '', desc: 'Min confidence for auto-priority assignment' },
            { label: 'Risk Score Alert Threshold', key: 'riskAlert' as const, min: 20, max: 100, step: 5, suffix: '%', desc: 'Tickets above this score get immediate alerts' },
            { label: 'LLM Temperature', key: 'temperature' as const, min: 0.1, max: 1.5, step: 0.1, suffix: '', desc: 'Controls creativity vs. precision of AI responses' },
            { label: 'Max RAG Context Documents', key: 'maxDocs' as const, min: 1, max: 15, step: 1, suffix: ' docs', desc: 'Documents retrieved per RAG query' },
          ].map(slider => (
            <div key={slider.key} style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <label style={labelStyle}>{slider.label}</label>
                <span style={{ fontSize: 14, fontWeight: 800, color: '#4f46e5' }}>{cfg[slider.key]}{slider.suffix}</span>
              </div>
              <input type="range" min={slider.min} max={slider.max} step={slider.step} value={cfg[slider.key]}
                onChange={e => setCfg(p => ({ ...p, [slider.key]: parseFloat(e.target.value) }))}
                style={sliderStyle} />
              <p style={{ fontSize: 11, color: '#94a3b8', margin: '4px 0 0' }}>{slider.desc}</p>
            </div>
          ))}
        </div>

        {/* Toggles */}
        <div>
          <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 16, padding: 22, marginBottom: 16 }}>
            <h2 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: '0 0 16px' }}>Feature Toggles</h2>
            {TOGGLES.map(t => (
              <div key={t.key} style={{ display: 'flex', alignItems: 'flex-start', gap: 14, padding: '12px 14px', background: '#f8fafc', borderRadius: 12, marginBottom: 8 }}>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', margin: '0 0 3px' }}>{t.label}</p>
                  <p style={{ fontSize: 12, color: '#64748b', margin: 0 }}>{t.desc}</p>
                </div>
                <button onClick={() => setToggles(p => ({ ...p, [t.key]: !p[t.key as keyof typeof p] }))}
                  style={{ width: 44, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer', transition: 'all .2s', flexShrink: 0, position: 'relative', background: toggles[t.key as keyof typeof toggles] ? t.color : '#e2e8f0' }}>
                  <div style={{ position: 'absolute', top: 3, width: 18, height: 18, borderRadius: '50%', background: 'white', transition: 'all .2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)', left: toggles[t.key as keyof typeof toggles] ? 23 : 3 }} />
                </button>
              </div>
            ))}
          </div>

          {/* RAG stats */}
          <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 16, padding: 20 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', margin: '0 0 14px' }}>Vector DB Stats</h3>
            {[['Total vectors','52,847'],['Embedding model','all-MiniLM-L6-v2'],['Index size','2.3 GB'],['Last indexed','2h ago'],['Indexed sources','6 articles, 3 PDFs']].map(([k,v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}>
                <span style={{ color: '#64748b' }}>{k}</span>
                <span style={{ color: '#0f172a', fontWeight: 600 }}>{v}</span>
              </div>
            ))}
            <button style={{ width: '100%', marginTop: 14, background: '#eef2ff', color: '#4f46e5', border: '1px solid #c7d2fe', borderRadius: 10, padding: '9px', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
              <RefreshCw size={13} /> Re-index Vectors
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}