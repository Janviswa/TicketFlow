'use client';
import { useState } from 'react';
import { Download, CheckCircle2, Clock, Target, Brain, TrendingUp, BarChart3 } from 'lucide-react';
import { TicketTrendChart, CategoryPieChart, ResolutionTimeChart, TeamBarChart, SLAChart } from '@/components/charts';
import { mockAnalytics } from '@/lib/data';

const ranges = ['7 Days','30 Days','90 Days','1 Year'];

function KpiCard({ label, value, change, color }: { label: string; value: string; change: string; color: string }) {
  const up = change.startsWith('↑') || change.startsWith('+');
  return (
    <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 16, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }} className="hover-lift">
      <p style={{ fontSize: 28, fontWeight: 800, color, margin: 0 }}>{value}</p>
      <p style={{ fontSize: 13, color: '#64748b', margin: '5px 0 8px' }}>{label}</p>
      <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 20, background: up ? '#ecfdf5' : '#fef2f2', color: up ? '#059669' : '#dc2626' }}>{change}</span>
    </div>
  );
}

export default function SupportAnalytics() {
  const [range, setRange] = useState('30 Days');
  return (
    <div style={{ padding: '28px', maxWidth: 1200, margin: '0 auto' }} className="page-enter">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', margin: 0, letterSpacing: '-0.02em' }}>Analytics</h1>
          <p style={{ fontSize: 14, color: '#64748b', margin: '4px 0 0' }}>Operations performance overview</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <div style={{ display: 'flex', gap: 3, background: '#f1f5f9', borderRadius: 10, padding: 3 }}>
            {ranges.map(r => (
              <button key={r} onClick={() => setRange(r)} style={{ padding: '6px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600, border: 'none', cursor: 'pointer', background: range === r ? 'white' : 'transparent', color: range === r ? '#0f172a' : '#64748b', boxShadow: range === r ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', transition: 'all .15s' }}>
                {r}
              </button>
            ))}
          </div>
          <button style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 10, padding: '8px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, color: '#374151' }}>
            <Download size={14} /> Export
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 24 }} className="stagger">
        <KpiCard label="Resolution Rate" value="87.3%" change="↑ 4.2%" color="#059669" />
        <KpiCard label="Avg Response"    value="1.1h"   change="↓ 18%"  color="#2563eb" />
        <KpiCard label="SLA Compliance"  value="91%"    change="↑ 2.1%" color="#7c3aed" />
        <KpiCard label="AI Accuracy"     value="94.2%"  change="↑ 1.8%" color="#d97706" />
      </div>

      {/* Row 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 18, marginBottom: 18 }}>
        <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 16, padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 7 }}>
            <TrendingUp size={15} style={{ color: '#2563eb' }} /> Ticket Volume ({range})
          </h3>
          <TicketTrendChart data={mockAnalytics.ticketsByDay} />
        </div>
        <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 16, padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: '0 0 16px' }}>Category Breakdown</h3>
          <CategoryPieChart data={mockAnalytics.ticketsByCategory} />
        </div>
      </div>

      {/* Row 2 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 18 }}>
        <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 16, padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 7 }}>
            <Clock size={15} style={{ color: '#64748b' }} /> Avg Resolution Time
          </h3>
          <ResolutionTimeChart data={mockAnalytics.resolutionTime} />
        </div>
        <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 16, padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 7 }}>
            <Target size={15} style={{ color: '#64748b' }} /> SLA Compliance
          </h3>
          <SLAChart data={mockAnalytics.slaCompliance} />
        </div>
      </div>

      {/* Team + AI */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 18 }}>
        <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 16, padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 7 }}>
            <BarChart3 size={15} style={{ color: '#2563eb' }} /> Team Performance
          </h3>
          <TeamBarChart data={mockAnalytics.teamPerformance} />
        </div>
        <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 16, padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 7 }}>
            <Brain size={15} style={{ color: '#4f46e5' }} /> AI Module Performance
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {mockAnalytics.aiMetrics.map(m => (
              <div key={m.metric}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                  <span style={{ fontSize: 13, color: '#374151' }}>{m.metric}</span>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: m.change >= 0 ? '#059669' : '#dc2626' }}>{m.change >= 0 ? '+' : ''}{m.change}%</span>
                    <span style={{ fontSize: 14, fontWeight: 800, color: '#0f172a' }}>{m.value}%</span>
                  </div>
                </div>
                <div style={{ height: 6, background: '#f1f5f9', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${m.value}%`, background: 'linear-gradient(90deg,#4f46e5,#7c3aed)', borderRadius: 3 }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
