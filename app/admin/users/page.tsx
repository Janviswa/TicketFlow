'use client';
import { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, Loader2, Eye, EyeOff, Copy, CheckCircle2, AlertTriangle, X } from 'lucide-react';
import { users as usersApi, auth } from '@/lib/api';
import type { User } from '@/lib/api';

const roleStyle: Record<string,{bg:string;color:string;border:string}> = {
  employee:{bg:'#eff6ff',color:'#2563eb',border:'#bfdbfe'},
  support: {bg:'#ecfdf5',color:'#059669',border:'#a7f3d0'},
  admin:   {bg:'#faf5ff',color:'#7c3aed',border:'#e9d5ff'},
};
const avatarColors = ['#2563eb','#7c3aed','#059669','#d97706','#dc2626','#0891b2'];
const getAvatarColor = (name:string) => avatarColors[name.charCodeAt(0)%avatarColors.length];
const getInitials = (name:string) => name.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2);

function genPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  let out = '';
  for (let i=0;i<10;i++) out += chars[Math.floor(Math.random()*chars.length)];
  return out;
}

// ── Delete confirmation modal ──────────────────────────────────────────────
function DeleteModal({ name, onConfirm, onCancel }: { name:string; onConfirm:()=>void; onCancel:()=>void }) {
  return (
    <div style={{ position:'fixed', inset:0, zIndex:999, display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div style={{ position:'absolute', inset:0, background:'rgba(15,23,42,0.45)', backdropFilter:'blur(4px)' }} onClick={onCancel} />
      <div style={{ position:'relative', background:'white', borderRadius:20, padding:32, maxWidth:380, width:'90%', boxShadow:'0 20px 60px rgba(0,0,0,0.2)', textAlign:'center' }}>
        <div style={{ width:56, height:56, borderRadius:'50%', background:'#fef2f2', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px' }}>
          <Trash2 size={24} style={{ color:'#dc2626' }} />
        </div>
        <h2 style={{ fontSize:18, fontWeight:800, color:'#0f172a', margin:'0 0 8px' }}>Delete {name}?</h2>
        <p style={{ fontSize:14, color:'#64748b', margin:'0 0 24px', lineHeight:1.6 }}>
          This permanently removes the user from the database. This action can't be undone.
        </p>
        <div style={{ display:'flex', gap:10 }}>
          <button onClick={onCancel}
            style={{ flex:1, background:'#f1f5f9', color:'#374151', border:'none', borderRadius:10, padding:'11px', fontSize:14, fontWeight:600, cursor:'pointer' }}
            onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#e2e8f0'}
            onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='#f1f5f9'}>
            Cancel
          </button>
          <button onClick={onConfirm}
            style={{ flex:1, background:'#dc2626', color:'white', border:'none', borderRadius:10, padding:'11px', fontSize:14, fontWeight:600, cursor:'pointer' }}
            onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#b91c1c'}
            onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='#dc2626'}>
            Delete User
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Credentials confirmation modal (shown right after creating a user) ────
function CredentialsModal({ name, email, password, onClose }: { name:string; email:string; password:string; onClose:()=>void }) {
  const [copied, setCopied] = useState(false);
  const copyAll = () => {
    navigator.clipboard.writeText(`Email: ${email}\nPassword: ${password}`);
    setCopied(true);
    setTimeout(()=>setCopied(false), 2000);
  };
  return (
    <div style={{ position:'fixed', inset:0, zIndex:999, display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div style={{ position:'absolute', inset:0, background:'rgba(15,23,42,0.45)', backdropFilter:'blur(4px)' }} onClick={onClose} />
      <div style={{ position:'relative', background:'white', borderRadius:20, padding:28, maxWidth:400, width:'90%', boxShadow:'0 20px 60px rgba(0,0,0,0.2)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:18 }}>
          <div style={{ width:44, height:44, borderRadius:'50%', background:'#ecfdf5', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
            <CheckCircle2 size={22} style={{ color:'#059669' }} />
          </div>
          <div>
            <h2 style={{ fontSize:16, fontWeight:800, color:'#0f172a', margin:0 }}>User created</h2>
            <p style={{ fontSize:13, color:'#64748b', margin:'2px 0 0' }}>{name} can now sign in with these credentials</p>
          </div>
        </div>
        <div style={{ background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:12, padding:16, marginBottom:16 }}>
          <div style={{ marginBottom:12 }}>
            <p style={{ fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.06em', margin:'0 0 4px' }}>Email</p>
            <p style={{ fontSize:14, fontWeight:600, color:'#0f172a', margin:0, fontFamily:'monospace' }}>{email}</p>
          </div>
          <div>
            <p style={{ fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.06em', margin:'0 0 4px' }}>Password</p>
            <p style={{ fontSize:14, fontWeight:600, color:'#0f172a', margin:0, fontFamily:'monospace' }}>{password}</p>
          </div>
        </div>
        <p style={{ fontSize:12, color:'#d97706', background:'#fffbeb', border:'1px solid #fde68a', borderRadius:8, padding:'8px 12px', margin:'0 0 16px', display:'flex', gap:6, alignItems:'flex-start' }}>
          <AlertTriangle size={13} style={{ flexShrink:0, marginTop:1 }} /> This password won't be shown again — share it securely with the user now.
        </p>
        <div style={{ display:'flex', gap:10 }}>
          <button onClick={copyAll}
            style={{ flex:1, background:copied?'#ecfdf5':'#f1f5f9', color:copied?'#059669':'#374151', border:'none', borderRadius:10, padding:'10px', fontSize:13, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:6 }}>
            {copied?<><CheckCircle2 size={14}/> Copied!</>:<><Copy size={14}/> Copy credentials</>}
          </button>
          <button onClick={onClose}
            style={{ flex:1, background:'#2563eb', color:'white', border:'none', borderRadius:10, padding:'10px', fontSize:13, fontWeight:600, cursor:'pointer' }}
            onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#1d4ed8'}
            onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='#2563eb'}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [showAdd, setShowAdd] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newUser, setNewUser] = useState({ name:'', email:'', password:genPassword(), department:'Engineering', role:'employee' });
  const [credsModal, setCredsModal] = useState<{ name:string; email:string; password:string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    usersApi.list().then(setUsers).catch(console.error).finally(()=>setLoading(false));
  }, []);

  const filtered = users.filter(u => {
    const ms = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const mr = roleFilter==='all' || u.role===roleFilter;
    return ms && mr;
  });

  const counts = {
    all: users.length,
    employee: users.filter(u=>u.role==='employee').length,
    support: users.filter(u=>u.role==='support').length,
    admin: users.filter(u=>u.role==='admin').length,
  };

  const addUser = async () => {
    if (!newUser.name || !newUser.email || !newUser.password) return;
    if (newUser.password.length < 6) { alert('Password must be at least 6 characters.'); return; }
    setSaving(true);
    try {
      // Creates the user for real in the backend database with the chosen password
      const created = await auth.register({
        name: newUser.name,
        email: newUser.email,
        password: newUser.password,
        role: newUser.role,
        department: newUser.department,
      });
      setUsers(prev => [...prev, created]);
      setCredsModal({ name: created.name, email: created.email, password: newUser.password });
      setNewUser({ name:'', email:'', password:genPassword(), department:'Engineering', role:'employee' });
      setShowAdd(false);
      setShowPassword(false);
    } catch(e:any) { alert(e.message); }
    finally { setSaving(false); }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      // Deletes for real from the backend database
      await usersApi.delete(deleteTarget.id);
      setUsers(prev => prev.filter(u=>u.id!==deleteTarget.id));
      setDeleteTarget(null);
    } catch(e:any) { alert(e.message); }
    finally { setDeleting(false); }
  };

  const inputStyle = { width:'100%', background:'#f8fafc', border:'1.5px solid #e2e8f0', borderRadius:10, padding:'10px 14px', fontSize:14, color:'#0f172a', outline:'none', boxSizing:'border-box' as const };

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'60vh', gap:10, color:'#64748b' }}>
      <Loader2 size={20} style={{ animation:'spin 0.8s linear infinite' }} /> Loading users…
    </div>
  );

  return (
    <div style={{ padding:'28px', maxWidth:1200, margin:'0 auto' }} className="page-enter">
      {credsModal && <CredentialsModal {...credsModal} onClose={()=>setCredsModal(null)} />}
      {deleteTarget && <DeleteModal name={deleteTarget.name} onConfirm={confirmDelete} onCancel={()=>setDeleteTarget(null)} />}

      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ fontSize:24, fontWeight:800, color:'#0f172a', margin:0, letterSpacing:'-0.02em' }}>User Management</h1>
          <p style={{ fontSize:14, color:'#64748b', margin:'4px 0 0' }}>{users.length} total users</p>
        </div>
        <button onClick={()=>setShowAdd(true)} style={{ background:'#2563eb', color:'white', border:'none', borderRadius:10, padding:'9px 18px', fontSize:13, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:7 }}
          onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#1d4ed8'}
          onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='#2563eb'}>
          <Plus size={14} /> Add User
        </button>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14, marginBottom:24 }}>
        {[{l:'Employees',v:counts.employee,c:'#2563eb'},{l:'IT Support',v:counts.support,c:'#059669'},{l:'Admins',v:counts.admin,c:'#7c3aed'}].map(s=>(
          <div key={s.l} style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:14, padding:'18px 20px', textAlign:'center' }}>
            <p style={{ fontSize:30, fontWeight:800, color:s.c, margin:0 }}>{s.v}</p>
            <p style={{ fontSize:13, color:'#64748b', margin:'4px 0 0' }}>{s.l}</p>
          </div>
        ))}
      </div>

      {showAdd && (
        <div style={{ background:'white', border:'1.5px solid #c7d2fe', borderRadius:16, padding:22, marginBottom:20 }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
            <h3 style={{ fontSize:15, fontWeight:700, color:'#0f172a', margin:0 }}>Add New User</h3>
            <button onClick={()=>setShowAdd(false)} style={{ background:'none', border:'none', cursor:'pointer', color:'#94a3b8' }}><X size={16}/></button>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:12 }}>
            <div>
              <label style={{ fontSize:12, fontWeight:600, color:'#374151', display:'block', marginBottom:5 }}>Full Name</label>
              <input value={newUser.name} onChange={e=>setNewUser(p=>({...p,name:e.target.value}))} placeholder="Jane Smith" style={inputStyle}
                onFocus={e=>e.target.style.borderColor='#4f46e5'} onBlur={e=>e.target.style.borderColor='#e2e8f0'} />
            </div>
            <div>
              <label style={{ fontSize:12, fontWeight:600, color:'#374151', display:'block', marginBottom:5 }}>Email</label>
              <input type="email" value={newUser.email} onChange={e=>setNewUser(p=>({...p,email:e.target.value}))} placeholder="jane@company.com" style={inputStyle}
                onFocus={e=>e.target.style.borderColor='#4f46e5'} onBlur={e=>e.target.style.borderColor='#e2e8f0'} />
            </div>
          </div>

          {/* Password field — visible, editable, with generate + show/hide */}
          <div style={{ marginBottom:12 }}>
            <label style={{ fontSize:12, fontWeight:600, color:'#374151', display:'block', marginBottom:5 }}>Password</label>
            <div style={{ display:'flex', gap:8 }}>
              <div style={{ position:'relative', flex:1 }}>
                <input type={showPassword?'text':'password'} value={newUser.password} onChange={e=>setNewUser(p=>({...p,password:e.target.value}))}
                  placeholder="Minimum 6 characters" style={{ ...inputStyle, paddingRight:36 }}
                  onFocus={e=>e.target.style.borderColor='#4f46e5'} onBlur={e=>e.target.style.borderColor='#e2e8f0'} />
                <button type="button" onClick={()=>setShowPassword(!showPassword)}
                  style={{ position:'absolute', right:10, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'#94a3b8', padding:0 }}>
                  {showPassword?<EyeOff size={14}/>:<Eye size={14}/>}
                </button>
              </div>
              <button type="button" onClick={()=>setNewUser(p=>({...p,password:genPassword()}))}
                style={{ background:'#eef2ff', color:'#4f46e5', border:'1px solid #c7d2fe', borderRadius:10, padding:'0 14px', fontSize:12, fontWeight:600, cursor:'pointer', whiteSpace:'nowrap' }}>
                Generate
              </button>
            </div>
            <p style={{ fontSize:11, color:'#94a3b8', margin:'5px 0 0' }}>This is the password the user will sign in with — share it with them after creation.</p>
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:14 }}>
            <div>
              <label style={{ fontSize:12, fontWeight:600, color:'#374151', display:'block', marginBottom:5 }}>Role</label>
              <select value={newUser.role} onChange={e=>setNewUser(p=>({...p,role:e.target.value}))} style={inputStyle}>
                <option value="employee">Employee</option>
                <option value="support">IT Support</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize:12, fontWeight:600, color:'#374151', display:'block', marginBottom:5 }}>Department</label>
              <select value={newUser.department} onChange={e=>setNewUser(p=>({...p,department:e.target.value}))} style={inputStyle}>
                {['Engineering','Marketing','Finance','HR','IT Operations','Sales'].map(d=><option key={d}>{d}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display:'flex', gap:10 }}>
            <button onClick={addUser} disabled={!newUser.name||!newUser.email||!newUser.password||saving}
              style={{ background: newUser.name&&newUser.email&&newUser.password ? '#2563eb' : '#e2e8f0', color: newUser.name&&newUser.email&&newUser.password ? 'white' : '#94a3b8', border:'none', borderRadius:10, padding:'9px 20px', fontSize:13, fontWeight:600, cursor:newUser.name&&newUser.email&&newUser.password?'pointer':'not-allowed', display:'flex', alignItems:'center', gap:7 }}>
              {saving?<><Loader2 size={13} style={{ animation:'spin 0.8s linear infinite' }} /> Creating…</>:'Create User'}
            </button>
            <button onClick={()=>setShowAdd(false)} style={{ background:'#f1f5f9', color:'#64748b', border:'none', borderRadius:10, padding:'9px 20px', fontSize:13, fontWeight:600, cursor:'pointer' }}>Cancel</button>
          </div>
        </div>
      )}

      <div style={{ display:'flex', gap:10, marginBottom:20, flexWrap:'wrap' }}>
        <div style={{ flex:1, minWidth:240, display:'flex', alignItems:'center', gap:8, background:'white', border:'1.5px solid #e2e8f0', borderRadius:10, padding:'9px 14px' }}>
          <Search size={15} style={{ color:'#94a3b8', flexShrink:0 }} />
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search users by name or email…"
            style={{ flex:1, background:'transparent', border:'none', outline:'none', fontSize:14, color:'#0f172a' }} />
        </div>
        <div style={{ display:'flex', gap:4, background:'#f1f5f9', borderRadius:10, padding:4 }}>
          {(['all','employee','support','admin'] as const).map(r=>(
            <button key={r} onClick={()=>setRoleFilter(r)}
              style={{ padding:'6px 14px', borderRadius:8, fontSize:12, fontWeight:600, border:'none', cursor:'pointer', textTransform:'capitalize', background:roleFilter===r?'white':'transparent', color:roleFilter===r?'#0f172a':'#64748b', boxShadow:roleFilter===r?'0 1px 3px rgba(0,0,0,0.1)':'none', transition:'all .15s' }}>
              {r==='all'?`All (${counts.all})`:r}
            </button>
          ))}
        </div>
      </div>

      <div style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:16, overflow:'hidden' }}>
        <div style={{ display:'grid', gridTemplateColumns:'44px 1fr 160px 100px 80px 90px', gap:10, padding:'10px 18px', background:'#f8fafc', borderBottom:'1px solid #e2e8f0' }}>
          {['','Name / Email','Department','Role','Status','Actions'].map(h=>(
            <span key={h} style={{ fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.06em' }}>{h}</span>
          ))}
        </div>
        {filtered.map(user=>{
          const rs=roleStyle[user.role]||roleStyle.employee;
          return (
            <div key={user.id} style={{ display:'grid', gridTemplateColumns:'44px 1fr 160px 100px 80px 90px', gap:10, padding:'13px 18px', borderBottom:'1px solid #f1f5f9', alignItems:'center' }}
              onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#f8fafc'}
              onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='white'}>
              <div style={{ width:34, height:34, borderRadius:'50%', background:getAvatarColor(user.name), display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontSize:11, fontWeight:700 }}>
                {getInitials(user.name)}
              </div>
              <div style={{ minWidth:0 }}>
                <p style={{ fontSize:14, fontWeight:600, color:'#0f172a', margin:0, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user.name}</p>
                <p style={{ fontSize:12, color:'#94a3b8', margin:'1px 0 0' }}>{user.email}</p>
              </div>
              <span style={{ fontSize:13, color:'#64748b' }}>{user.department||'—'}</span>
              <span style={{ fontSize:11, fontWeight:700, padding:'3px 10px', borderRadius:20, background:rs.bg, color:rs.color, border:`1px solid ${rs.border}`, display:'inline-block', textTransform:'capitalize' }}>{user.role}</span>
              <div style={{ display:'flex', alignItems:'center', gap:5 }}>
                <span style={{ width:6, height:6, borderRadius:'50%', background:user.status==='active'?'#059669':'#dc2626', display:'block' }} />
                <span style={{ fontSize:12, color:'#64748b', textTransform:'capitalize' }}>{user.status}</span>
              </div>
              <div style={{ display:'flex', gap:6 }}>
                <button style={{ width:30, height:30, borderRadius:8, border:'1px solid #e2e8f0', background:'white', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#64748b', transition:'all .15s' }}
                  onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.borderColor='#4f46e5';(e.currentTarget as HTMLElement).style.color='#4f46e5';}}
                  onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.borderColor='#e2e8f0';(e.currentTarget as HTMLElement).style.color='#64748b';}}>
                  <Edit2 size={13} />
                </button>
                <button onClick={()=>setDeleteTarget(user)}
                  style={{ width:30, height:30, borderRadius:8, border:'1px solid #fecaca', background:'#fef2f2', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#dc2626', transition:'all .15s' }}
                  onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#fee2e2'}
                  onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='#fef2f2'}>
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}