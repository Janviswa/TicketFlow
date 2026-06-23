'use client';
import { useState } from 'react';
import { Shield, AlertTriangle, CheckCircle2, X, Globe, Clock, Lock } from 'lucide-react';

const EVENTS_INIT = [
  { id:'se1', type:'Brute Force',           sev:'critical', ip:'185.220.101.47', target:'david.kim@company.com', status:'active',       loc:'TOR Exit Node', time:'2025-06-09T02:47:00Z' },
  { id:'se2', type:'Data Exfiltration',     sev:'critical', ip:'192.168.100.45', target:'prod-marketing-assets', status:'investigating', loc:'Internal',      time:'2025-06-09T06:00:00Z' },
  { id:'se3', type:'Privilege Escalation',  sev:'high',     ip:'10.0.0.23',      target:'API Gateway',           status:'investigating', loc:'Internal',      time:'2025-06-09T08:30:00Z' },
  { id:'se4', type:'Failed Login (×47)',     sev:'medium',   ip:'103.21.244.0',   target:'admin@company.com',     status:'resolved',     loc:'Singapore',     time:'2025-06-09T09:15:00Z' },
  { id:'se5', type:'Anomalous Download',    sev:'medium',   ip:'172.16.0.112',   target:'Finance DB',            status:'resolved',     loc:'Office Network',time:'2025-06-09T07:45:00Z' },
];

const COMPLIANCE = [
  { name:'MFA Enforcement',   s:'pass', d:'98.7% of users have MFA enabled'              },
  { name:'Password Policy',    s:'pass', d:'Min 12 chars, rotation every 90 days'          },
  { name:'Data Encryption',    s:'pass', d:'AES-256 at rest, TLS 1.3 in transit'           },
  { name:'S3 Bucket Access',   s:'fail', d:'prod-marketing-assets is publicly accessible'  },
  { name:'API Rate Limiting',  s:'pass', d:'Rate limits active on all endpoints'           },
  { name:'Audit Logging',      s:'pass', d:'All events logged to CloudWatch'               },
  { name:'VPC Security Groups',s:'warn', d:'Port 22 open from 0.0.0.0/0 on 2 instances'   },
  { name:'SSL Certificates',   s:'pass', d:'All certs valid, renewing in 47 days'          },
];

const sevStyle: Record<string, { bg: string; color: string; border: string }> = {
  critical: { bg: '#fef2f2', color: '#dc2626', border: '#fecaca' },
  high:     { bg: '#fffbeb', color: '#d97706', border: '#fde68a' },
  medium:   { bg: '#faf5ff', color: '#7c3aed', border: '#e9d5ff' },
};
const statusColor: Record<string, string> = { active: '#dc2626', investigating: '#d97706', resolved: '#059669' };

function timeAgo(iso: string) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diff < 60) return `${diff}m ago`;
  return `${Math.floor(diff / 60)}h ago`;
}

export default function AdminSecurity() {
  const [events, setEvents] = useState(EVENTS_INIT);
  const resolve = (id: string) => setEvents(p => p.map(e => e.id === id ? { ...e, status: 'resolved' } : e));

  const active   = events.filter(e => e.status !== 'resolved').length;
  const critical = events.filter(e => e.sev === 'critical' && e.status !== 'resolved').length;
  const passCount = COMPLIANCE.filter(c => c.s === 'pass').length;
  const compliance = Math.round((passCount / COMPLIANCE.length) * 100);

  return (
    <div style={{ padding: '28px', maxWidth: 1200, margin: '0 auto' }} className="page-enter">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', margin: 0, letterSpacing: '-0.02em' }}>Security Center</h1>
          <p style={{ fontSize: 14, color: '#64748b', margin: '4px 0 0' }}>Threat monitoring & compliance dashboard</p>
        </div>
        <button style={{ background: '#fef2f2', color: '#dc2626', border: '1.5px solid #fecaca', borderRadius: 10, padding: '9px 18px', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7 }}>
          <AlertTriangle size={14} /> Incident Response
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { l: 'Security Score', v: '78/100', c: '#d97706' },
          { l: 'Active Threats',  v: active,    c: '#dc2626' },
          { l: 'Critical Events', v: critical,  c: '#dc2626' },
          { l: 'Compliance',     v: `${compliance}%`, c: '#059669' },
        ].map(s => (
          <div key={s.l} style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 14, padding: '18px 20px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <p style={{ fontSize: 28, fontWeight: 800, color: s.c, margin: 0 }}>{s.v}</p>
            <p style={{ fontSize: 13, color: '#64748b', margin: '4px 0 0' }}>{s.l}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20 }}>
        {/* Events */}
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Shield size={15} style={{ color: '#dc2626' }} /> Security Events
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {events.map(ev => {
              const ss = sevStyle[ev.sev] || sevStyle.medium;
              const sc = statusColor[ev.status] || '#94a3b8';
              return (
                <div key={ev.id} style={{ background: 'white', border: `1px solid ${ev.status !== 'resolved' ? ss.border : '#e2e8f0'}`, borderRadius: 14, padding: '14px 18px', borderLeft: `4px solid ${ev.status !== 'resolved' ? ss.color : '#e2e8f0'}` }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', gap: 8, marginBottom: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                        <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 9px', borderRadius: 20, background: ss.bg, color: ss.color, border: `1px solid ${ss.border}` }}>{ev.sev}</span>
                        <span style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>{ev.type}</span>
                        <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 9px', borderRadius: 20, background: `${sc}15`, color: sc, textTransform: 'capitalize' }}>{ev.status}</span>
                      </div>
                      <p style={{ fontSize: 14, color: '#374151', margin: '0 0 5px' }}>Target: <strong>{ev.target}</strong></p>
                      <div style={{ display: 'flex', gap: 14, fontSize: 12, color: '#94a3b8', flexWrap: 'wrap' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Globe size={11} /> {ev.ip} · {ev.loc}</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={11} /> {timeAgo(ev.time)}</span>
                      </div>
                    </div>
                    {ev.status !== 'resolved' && (
                      <button onClick={() => resolve(ev.id)}
                        style={{ background: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0', borderRadius: 8, padding: '7px 14px', fontSize: 12, fontWeight: 600, cursor: 'pointer', flexShrink: 0, transition: 'all .15s', display: 'flex', alignItems: 'center', gap: 5 }}
                        onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#d1fae5'}
                        onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = '#ecfdf5'}>
                        <CheckCircle2 size={13} /> Resolve
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Compliance + actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 16, padding: 20 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: 7 }}>
              <Lock size={14} style={{ color: '#64748b' }} /> Compliance Checks
            </h3>
            {COMPLIANCE.map(c => (
              <div key={c.name} style={{ display: 'flex', gap: 10, padding: '9px 0', borderBottom: '1px solid #f1f5f9', alignItems: 'flex-start' }}>
                <div style={{ marginTop: 1, flexShrink: 0 }}>
                  {c.s === 'pass' ? <CheckCircle2 size={15} style={{ color: '#059669' }} />
                   : c.s === 'fail' ? <X size={15} style={{ color: '#dc2626' }} />
                   : <AlertTriangle size={15} style={{ color: '#d97706' }} />}
                </div>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 600, color: '#0f172a', margin: '0 0 2px' }}>{c.name}</p>
                  <p style={{ fontSize: 11, color: c.s === 'fail' ? '#dc2626' : c.s === 'warn' ? '#d97706' : '#64748b', margin: 0, lineHeight: 1.5 }}>{c.d}</p>
                </div>
              </div>
            ))}
          </div>

          <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 16, padding: 20 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', margin: '0 0 12px' }}>Quick Actions</h3>
            {[
              { label: 'Force MFA Reset All',   bg: '#fef2f2', color: '#dc2626', border: '#fecaca' },
              { label: 'Revoke All Sessions',    bg: '#fef2f2', color: '#dc2626', border: '#fecaca' },
              { label: 'Download Audit Log',     bg: '#f8fafc', color: '#374151', border: '#e2e8f0' },
              { label: 'Run Security Scan',      bg: '#eef2ff', color: '#4f46e5', border: '#c7d2fe' },
            ].map(a => (
              <button key={a.label} style={{ width: '100%', background: a.bg, color: a.color, border: `1px solid ${a.border}`, borderRadius: 10, padding: '10px', fontSize: 13, fontWeight: 600, cursor: 'pointer', marginBottom: 8, transition: 'all .15s' }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.boxShadow = 'none'}>
                {a.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
