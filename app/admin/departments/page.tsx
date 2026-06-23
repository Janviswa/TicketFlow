'use client';
import { useState } from 'react';
import { Plus, Edit2, Trash2, Users, Ticket, Clock, Building } from 'lucide-react';
import { mockDepartments } from '@/lib/data';
import type { Department } from '@/lib/types';

const DEPT_COLORS = ['#2563eb','#059669','#7c3aed','#d97706','#dc2626','#0891b2'];

export default function DepartmentManagement() {
  const [depts, setDepts] = useState<Department[]>(mockDepartments);
  const [showAdd, setShowAdd] = useState(false);
  const [newDept, setNewDept] = useState({ name: '', manager: '' });
  const [editId, setEditId] = useState<string | null>(null);

  const maxTickets = Math.max(...depts.map(d => d.ticketCount));

  const addDept = () => {
    if (!newDept.name) return;
    setDepts(prev => [...prev, {
      id: `d${Date.now()}`, name: newDept.name, manager: newDept.manager,
      memberCount: 0, ticketCount: 0, avgResolutionTime: 'N/A',
    }]);
    setNewDept({ name: '', manager: '' });
    setShowAdd(false);
  };

  const deleteDept = (id: string) => setDepts(p => p.filter(d => d.id !== id));

  const inputStyle = {
    width: '100%', background: '#f8fafc', border: '1.5px solid #e2e8f0',
    borderRadius: 10, padding: '10px 14px', fontSize: 14, color: '#0f172a', outline: 'none',
  };

  return (
    <div style={{ padding: '28px', maxWidth: 1200, margin: '0 auto' }} className="page-enter">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', margin: 0, letterSpacing: '-0.02em' }}>Department Management</h1>
          <p style={{ fontSize: 14, color: '#64748b', margin: '4px 0 0' }}>{depts.length} departments configured</p>
        </div>
        <button onClick={() => setShowAdd(true)}
          style={{ background: '#2563eb', color: 'white', border: 'none', borderRadius: 10, padding: '9px 18px', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7 }}>
          <Plus size={14} /> Add Department
        </button>
      </div>

      {/* Summary stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { label: 'Departments',   value: depts.length,                                              icon: <Building size={16} />, color: '#2563eb' },
          { label: 'Total Members', value: depts.reduce((s, d) => s + d.memberCount, 0),              icon: <Users size={16} />,    color: '#059669' },
          { label: 'Total Tickets', value: depts.reduce((s, d) => s + d.ticketCount, 0),              icon: <Ticket size={16} />,   color: '#d97706' },
          { label: 'Avg Resolution',value: '3.4h',                                                    icon: <Clock size={16} />,    color: '#7c3aed' },
        ].map(s => (
          <div key={s.label} style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 14, padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: `${s.color}12`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: s.color, flexShrink: 0 }}>{s.icon}</div>
            <div>
              <p style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', margin: 0 }}>{s.value}</p>
              <p style={{ fontSize: 12, color: '#64748b', margin: '2px 0 0' }}>{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Add form */}
      {showAdd && (
        <div style={{ background: 'white', border: '1.5px solid #c7d2fe', borderRadius: 16, padding: 22, marginBottom: 20 }} className="animate-fade-in">
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: '0 0 16px' }}>New Department</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 5 }}>Department Name *</label>
              <input value={newDept.name} onChange={e => setNewDept(p => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Product Design" style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#4f46e5'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 5 }}>Manager Name</label>
              <input value={newDept.manager} onChange={e => setNewDept(p => ({ ...p, manager: e.target.value }))}
                placeholder="Manager full name" style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#4f46e5'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={addDept} disabled={!newDept.name}
              style={{ background: '#2563eb', color: 'white', border: 'none', borderRadius: 10, padding: '9px 20px', fontSize: 13, fontWeight: 600, cursor: newDept.name ? 'pointer' : 'not-allowed', opacity: newDept.name ? 1 : 0.6 }}>
              Create Department
            </button>
            <button onClick={() => setShowAdd(false)}
              style={{ background: '#f1f5f9', color: '#64748b', border: 'none', borderRadius: 10, padding: '9px 20px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Department cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
        {depts.map((dept, i) => {
          const color = DEPT_COLORS[i % DEPT_COLORS.length];
          const loadPct = maxTickets > 0 ? Math.round((dept.ticketCount / maxTickets) * 100) : 0;
          return (
            <div key={dept.id}
              style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 16, padding: 22, transition: 'all .2s', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}
              className="hover-lift"
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = color}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = '#e2e8f0'}>
              {/* Card header */}
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: `${color}12`, display: 'flex', alignItems: 'center', justifyContent: 'center', color }}>
                    <Building size={20} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: 0 }}>{dept.name}</h3>
                    <p style={{ fontSize: 12, color: '#94a3b8', margin: '2px 0 0' }}>Manager: {dept.manager || '—'}</p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    style={{ width: 30, height: 30, borderRadius: 8, border: '1px solid #e2e8f0', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', transition: 'all .15s' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = '#4f46e5'; (e.currentTarget as HTMLElement).style.color = '#4f46e5'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = '#e2e8f0'; (e.currentTarget as HTMLElement).style.color = '#64748b'; }}>
                    <Edit2 size={13} />
                  </button>
                  <button onClick={() => deleteDept(dept.id)}
                    style={{ width: 30, height: 30, borderRadius: 8, border: '1px solid #fecaca', background: '#fef2f2', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#dc2626', transition: 'all .15s' }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#fee2e2'}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = '#fef2f2'}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              {/* Stats grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16 }}>
                {[
                  { label: 'Members',  value: dept.memberCount,      icon: <Users size={12} /> },
                  { label: 'Tickets',  value: dept.ticketCount,      icon: <Ticket size={12} /> },
                  { label: 'Avg Time', value: dept.avgResolutionTime, icon: <Clock size={12} /> },
                ].map(stat => (
                  <div key={stat.label} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: '10px 8px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', color: '#94a3b8', marginBottom: 4 }}>{stat.icon}</div>
                    <p style={{ fontSize: 16, fontWeight: 800, color: '#0f172a', margin: '0 0 2px' }}>{stat.value}</p>
                    <p style={{ fontSize: 10, color: '#94a3b8', margin: 0 }}>{stat.label}</p>
                  </div>
                ))}
              </div>

              {/* Load bar */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ fontSize: 12, color: '#64748b' }}>Ticket load</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color }}>{loadPct}%</span>
                </div>
                <div style={{ height: 6, background: '#f1f5f9', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${loadPct}%`, background: color, borderRadius: 3, transition: 'width .8s ease' }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
