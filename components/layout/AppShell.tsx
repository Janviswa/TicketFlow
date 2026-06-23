'use client';
import { useState, useEffect, useRef, createContext, useContext } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, Ticket, Plus, Brain, Users,
  BarChart3, BookOpen, AlertTriangle, Shield, Bell, Search,
  LogOut, ChevronDown, Activity, Database,
  Settings, CheckCircle2, X, Zap
} from 'lucide-react';
import { TicketFlowWordmark } from './Logo';
import { tickets as ticketsApi, auth, getStoredUser, clearSession } from '@/lib/api';
import type { User } from '@/lib/api';

type UserRole = 'employee' | 'support' | 'admin';
interface AppCtx { role: UserRole; user: User | null }
const AppContext = createContext<AppCtx>({ role: 'employee', user: null });
export const useApp = () => useContext(AppContext);

const NAV: Record<UserRole, { href: string; label: string; icon: React.ReactNode; badgeKey?: string }[]> = {
  employee: [
    { href: '/dashboard',      label: 'Dashboard',    icon: <LayoutDashboard size={17} /> },
    { href: '/tickets/create', label: 'New Ticket',   icon: <Plus size={17} /> },
    { href: '/tickets',        label: 'My Tickets',   icon: <Ticket size={17} />, badgeKey: 'myTickets' },
    { href: '/assistant',      label: 'AI Assistant', icon: <Brain size={17} /> },
  ],
  support: [
    { href: '/support',           label: 'Dashboard',    icon: <LayoutDashboard size={17} /> },
    { href: '/support/queue',     label: 'Ticket Queue', icon: <Ticket size={17} />, badgeKey: 'openTickets' },
    { href: '/support/incidents', label: 'Incidents',    icon: <AlertTriangle size={17} /> },
    { href: '/support/knowledge', label: 'Knowledge',    icon: <BookOpen size={17} /> },
    { href: '/admin/analytics',   label: 'Analytics',    icon: <BarChart3 size={17} /> },
  ],
  admin: [
    { href: '/admin',             label: 'Overview',     icon: <Activity size={17} /> },
    { href: '/admin/users',       label: 'Users',        icon: <Users size={17} /> },
    { href: '/admin/analytics',   label: 'Analytics',    icon: <BarChart3 size={17} /> },
    { href: '/admin/knowledge',   label: 'Knowledge',    icon: <Database size={17} /> },
    { href: '/support/incidents', label: 'Incidents',    icon: <Shield size={17} /> },
    { href: '/support/queue',     label: 'Ticket Queue', icon: <Ticket size={17} />, badgeKey: 'openTickets' },
  ],
};

const ROLE_THEME: Record<UserRole, { bg: string; color: string; label: string; activeBg: string; accent: string }> = {
  employee: { bg: '#eff6ff', color: '#2563eb', label: 'Employee',       activeBg: '#eef2ff', accent: '#4f46e5' },
  support:  { bg: '#ecfdf5', color: '#059669', label: 'IT Support',     activeBg: '#ecfdf5', accent: '#059669' },
  admin:    { bg: '#faf5ff', color: '#7c3aed', label: 'Administrator',  activeBg: '#faf5ff', accent: '#7c3aed' },
};

function getInitials(name: string) { return name.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2); }
function getAvatarColor(name: string) {
  return ['#4f46e5','#7c3aed','#059669','#d97706','#dc2626','#0891b2'][name.charCodeAt(0)%6];
}

// ── Logout confirmation modal ──────────────────────────────────────────────
function LogoutModal({ onConfirm, onCancel }: { onConfirm: ()=>void; onCancel: ()=>void }) {
  return (
    <div style={{ position:'fixed', inset:0, zIndex:999, display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div style={{ position:'absolute', inset:0, background:'rgba(15,23,42,0.45)', backdropFilter:'blur(4px)' }} onClick={onCancel} />
      <div style={{ position:'relative', background:'white', borderRadius:20, padding:32, maxWidth:380, width:'90%', boxShadow:'0 20px 60px rgba(0,0,0,0.2)', textAlign:'center' }}>
        <div style={{ width:56, height:56, borderRadius:'50%', background:'#fef2f2', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px' }}>
          <LogOut size={24} style={{ color:'#dc2626' }} />
        </div>
        <h2 style={{ fontSize:18, fontWeight:800, color:'#0f172a', margin:'0 0 8px' }}>Sign out?</h2>
        <p style={{ fontSize:14, color:'#64748b', margin:'0 0 24px', lineHeight:1.6 }}>
          You'll need to sign in again to access your workspace.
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
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router   = useRouter();
  const [user, setUser]             = useState<User | null>(null);
  const [role, setRole]             = useState<UserRole>('employee');
  const [badges, setBadges]         = useState<Record<string,number>>({});
  const [showNotifs, setShowNotifs] = useState(false);
  const [showAccount, setShowAccount] = useState(false);
  const [showLogout, setShowLogout]   = useState(false);
  const [notifs, setNotifs]         = useState<{ id:number; text:string; time:string; read:boolean }[]>([]);
  const notifRef   = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  // Load user from localStorage on every navigation
  useEffect(() => {
    const stored = getStoredUser();
    if (stored) { setUser(stored); setRole(stored.role as UserRole); }
  }, [pathname]);

  // Fetch fresh user profile to get accurate tickets_resolved & avg_response_time_hrs
  useEffect(() => {
    if (!user?.id) return;
    (async () => {
      try {
        const fresh = await auth.me();
        // Also compute resolved count from employee's own tickets for accuracy
        if (fresh.role === 'employee') {
          const tix = await ticketsApi.list({ submitter_id: fresh.id, limit: 200 });
          const resolved = tix.filter(t => t.status === 'resolved' || t.status === 'closed').length;
          fresh.tickets_resolved = resolved;
        }
        setUser(fresh);
      } catch { /* silent — keep stored user */ }
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // Live badge counts
  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        if (user.role === 'employee') {
          const tix = await ticketsApi.list({ submitter_id: user.id, limit:100 });
          setBadges({ myTickets: tix.filter(t=>t.status!=='resolved'&&t.status!=='closed').length });
        } else {
          const tix = await ticketsApi.list({ status:'open', limit:100 });
          setBadges({ openTickets: tix.length });
        }
      } catch { /* silent */ }
    })();
  }, [user?.id, pathname]);

  // Notifications from real tickets
  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const params = user.role==='employee' ? { submitter_id:user.id, limit:10 } : { limit:10 };
        const tix = await ticketsApi.list(params);
        setNotifs(tix.slice(0,5).map(t => ({
          id: t.id,
          text: t.status==='resolved'
            ? `✅ Ticket #${t.id} was resolved`
            : t.sla_breached
            ? `⚠️ SLA breached on ticket #${t.id}`
            : `🎫 Ticket #${t.id}: ${t.title.substring(0,40)}${t.title.length>40?'…':''}`,
          time: new Date(t.updated_at||t.created_at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}),
          read: t.status==='resolved',
        })));
      } catch { /* silent */ }
    })();
  }, [user?.id]);

  // Close dropdowns on outside click
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotifs(false);
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) setShowAccount(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const handleLogout = () => { clearSession(); router.push('/auth/login'); };

  const nav   = NAV[role];
  const theme = ROLE_THEME[role];
  const displayName = user?.name || '—';
  const unread = notifs.filter(n=>!n.read).length;

  const SidebarContent = () => (
    <div style={{ display:'flex', flexDirection:'column', height:'100%' }}>
      {/* Logo */}
      <div style={{ padding:'18px 16px', borderBottom:'1px solid #c4b5fd' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:36, height:36, borderRadius:10, background:'#ede9fe', border:'1.5px solid #c4b5fd', display:'flex', alignItems:'center', justifyContent:'center', padding:4, flexShrink:0 }}>
            <img src="/images/logo.png" alt="TicketFlow" style={{ width:'100%', height:'100%', objectFit:'contain' }} />
          </div>
          <span style={{ fontWeight:800, fontSize:18, color:'#1e1b4b', letterSpacing:'-0.025em', lineHeight:1, whiteSpace:'nowrap' }}>
            Ticket<span style={{ color:'#4f46e5' }}>Flow</span>
          </span>
        </div>
      </div>
      {/* Role badge */}
      <div style={{ padding:'10px 16px', borderBottom:'1px solid #c4b5fd' }}>
        <span style={{ fontSize:11, fontWeight:700, padding:'3px 10px', borderRadius:20, background:theme.bg, color:theme.color, border:`1px solid ${theme.color}30` }}>
          {theme.label}
        </span>
      </div>
      {/* Nav links */}
      <nav style={{ flex:1, padding:'10px', overflowY:'auto' }}>
        <p style={{ fontSize:10, fontWeight:700, color:'#6d28d9', textTransform:'uppercase', letterSpacing:'0.08em', padding:'6px 8px 8px', margin:0 }}>Menu</p>
        {nav.map(item => {
          const active = pathname===item.href || (item.href!=='/'&&item.href.length>1&&pathname.startsWith(item.href)&&!NAV[role].some(other=>other.href!==item.href&&pathname.startsWith(other.href)&&other.href.startsWith(item.href)));
          const count  = item.badgeKey ? badges[item.badgeKey] : undefined;
          return (
            <Link key={item.href} href={item.href}
              style={{ display:'flex', alignItems:'center', gap:10, padding:'9px 10px', borderRadius:10, marginBottom:2, textDecoration:'none', transition:'all .15s',
                fontWeight:active?600:500, fontSize:14,
                background:active?'#ede9fe':'transparent',
                color:active?'#4f46e5':'#64748b' }}
              onMouseEnter={e=>{ if(!active)(e.currentTarget as HTMLElement).style.background='#ede9fe'; }}
              onMouseLeave={e=>{ if(!active)(e.currentTarget as HTMLElement).style.background='transparent'; }}>
              <span style={{ flexShrink:0, opacity:1 }}>{item.icon}</span>
              <span style={{ flex:1 }}>{item.label}</span>
              {count!==undefined&&count>0&&(
                <span style={{ background:theme.accent, color:'white', fontSize:10, padding:'1px 7px', borderRadius:20, fontWeight:700 }}>{count}</span>
              )}
            </Link>
          );
        })}
      </nav>
      {/* User footer */}
      <div style={{ borderTop:'1px solid #c4b5fd', padding:'12px 10px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 10px', borderRadius:10 }}>
          <div style={{ width:32, height:32, borderRadius:'50%', background:getAvatarColor(displayName), display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontSize:11, fontWeight:700, flexShrink:0 }}>
            {getInitials(displayName)}
          </div>
          <div style={{ flex:1, minWidth:0 }}>
            <p style={{ fontSize:13, fontWeight:600, color:'#1e1b4b', margin:0, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{displayName}</p>
            <p style={{ fontSize:11, color:'#6b5b8f', margin:0 }}>{user?.department||'—'}</p>
          </div>
          <button onClick={()=>setShowLogout(true)} title="Sign out"
            style={{ background:'none', border:'none', cursor:'pointer', color:'#94a3b8', padding:4, borderRadius:6, transition:'all .15s' }}
            onMouseEnter={e=>{ (e.currentTarget as HTMLElement).style.color='#dc2626'; (e.currentTarget as HTMLElement).style.background='#fef2f2'; }}
            onMouseLeave={e=>{ (e.currentTarget as HTMLElement).style.color='#94a3b8'; (e.currentTarget as HTMLElement).style.background='transparent'; }}>
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <AppContext.Provider value={{ role, user }}>
      {showLogout && <LogoutModal onConfirm={handleLogout} onCancel={()=>setShowLogout(false)} />}
      <div style={{ display:'flex', height:'100vh', background:'#f8fafc', overflow:'hidden' }}>
        {/* Sidebar */}
        <aside
  style={{
    width: 220,
    display: 'flex',
    flexDirection: 'column',
    background: '#D3E2FF',
    borderRight: '1px solid #B6CAFF',
    flexShrink: 0
  }}
>
  <SidebarContent />
</aside>

        <div style={{ flex:1, display:'flex', flexDirection:'column', minWidth:0, overflow:'hidden' }}>
          {/* Topbar */}
          <header style={{ height:56, background:'white', borderBottom:'1px solid #e2e8f0', display:'flex', alignItems:'center', padding:'0 20px', gap:12, flexShrink:0, position:'relative', zIndex:40 }}>

            {/* Search — wider */}
            <div style={{ flex:1, display:'flex', alignItems:'center', gap:8, background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:10, padding:'7px 14px', maxWidth:800, transition:'all .2s' }}
              onFocusCapture={e=>(e.currentTarget as HTMLElement).style.borderColor='#4f46e5'}
              onBlurCapture={e=>(e.currentTarget as HTMLElement).style.borderColor='#e2e8f0'}>
              <Search size={14} style={{ color:'#94a3b8', flexShrink:0 }} />
              <input placeholder="Search tickets, docs, users…" style={{ flex:1, background:'transparent', border:'none', outline:'none', fontSize:13, color:'#0f172a' }} />
              <kbd style={{ fontSize:10, color:'#94a3b8', background:'#e2e8f0', padding:'2px 6px', borderRadius:4, flexShrink:0 }}>⌘K</kbd>
            </div>

            <div style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:8 }}>
              {/* Status */}
              <div style={{ display:'flex', alignItems:'center', gap:5, fontSize:12, color:'#059669', background:'#ecfdf5', padding:'5px 10px', borderRadius:20, border:'1px solid #a7f3d0', whiteSpace:'nowrap' }}>
                <span style={{ width:6, height:6, background:'#059669', borderRadius:'50%' }} />
                Services Online
              </div>

              {/* Notifications */}
              <div ref={notifRef} style={{ position:'relative' }}>
                <button onClick={()=>{ setShowNotifs(!showNotifs); setShowAccount(false); }}
                  style={{ position:'relative', background:showNotifs?'#f1f5f9':'none', border:'none', cursor:'pointer', padding:'7px 8px', borderRadius:8, color:'#64748b', transition:'all .15s' }}
                  onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#f1f5f9'}
                  onMouseLeave={e=>{ if(!showNotifs)(e.currentTarget as HTMLElement).style.background='transparent'; }}>
                  <Bell size={18} />
                  {unread>0&&<span style={{ position:'absolute', top:4, right:4, width:8, height:8, background:'#dc2626', borderRadius:'50%', border:'2px solid white' }} />}
                </button>
                {showNotifs&&(
                  <div style={{ position:'absolute', top:'calc(100% + 8px)', right:0, width:340, background:'white', border:'1px solid #e2e8f0', borderRadius:16, boxShadow:'0 8px 30px rgba(0,0,0,0.12)', overflow:'hidden', zIndex:100 }}>
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 16px', borderBottom:'1px solid #f1f5f9' }}>
                      <span style={{ fontSize:14, fontWeight:700, color:'#0f172a' }}>Notifications {unread>0&&<span style={{ fontSize:11, background:'#dc2626', color:'white', padding:'1px 7px', borderRadius:20, marginLeft:6 }}>{unread}</span>}</span>
                      {unread>0&&<button onClick={()=>setNotifs(p=>p.map(n=>({...n,read:true})))} style={{ fontSize:12, color:'#4f46e5', background:'none', border:'none', cursor:'pointer', fontWeight:600 }}>Mark all read</button>}
                    </div>
                    <div style={{ maxHeight:320, overflowY:'auto' }}>
                      {notifs.length===0?(
                        <div style={{ textAlign:'center', padding:'32px 16px', color:'#94a3b8' }}>
                          <Bell size={24} style={{ margin:'0 auto 8px', opacity:0.3 }} />
                          <p style={{ fontSize:13, margin:0 }}>No notifications yet</p>
                        </div>
                      ):notifs.map(n=>(
                        <div key={n.id} onClick={()=>{ router.push(`/tickets/${n.id}`); setShowNotifs(false); }}
                          style={{ display:'flex', gap:10, padding:'12px 16px', borderBottom:'1px solid #f8fafc', background:n.read?'white':'#fafbff', cursor:'pointer', transition:'background .15s' }}
                          onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#f8fafc'}
                          onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background=n.read?'white':'#fafbff'}>
                          <div style={{ flex:1, minWidth:0 }}>
                            <p style={{ fontSize:13, color:'#0f172a', margin:0, lineHeight:1.4 }}>{n.text}</p>
                            <p style={{ fontSize:11, color:'#94a3b8', margin:'3px 0 0' }}>{n.time}</p>
                          </div>
                          {!n.read&&<span style={{ width:7, height:7, background:'#4f46e5', borderRadius:'50%', flexShrink:0, marginTop:4 }} />}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Account chip */}
              <div ref={accountRef} style={{ position:'relative' }}>
                <div onClick={()=>{ setShowAccount(!showAccount); setShowNotifs(false); }}
                  style={{ display:'flex', alignItems:'center', gap:8, padding:'5px 10px', borderRadius:10, cursor:'pointer', border:`1px solid ${showAccount?'#c7d2fe':'#e2e8f0'}`, background:showAccount?'#f8fafc':'white', transition:'all .15s' }}
                  onMouseEnter={e=>(e.currentTarget as HTMLElement).style.borderColor='#c7d2fe'}
                  onMouseLeave={e=>{ if(!showAccount)(e.currentTarget as HTMLElement).style.borderColor='#e2e8f0'; }}>
                  <div style={{ width:26, height:26, borderRadius:'50%', background:getAvatarColor(displayName), display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontSize:10, fontWeight:700 }}>
                    {getInitials(displayName)}
                  </div>
                  <span style={{ fontSize:13, fontWeight:600, color:'#0f172a' }}>{displayName.split(' ')[0]}</span>
                  <ChevronDown size={13} style={{ color:'#94a3b8', transform:showAccount?'rotate(180deg)':'none', transition:'transform .2s' }} />
                </div>
                {showAccount&&(
                  <div style={{ position:'absolute', top:'calc(100% + 8px)', right:0, width:264, background:'white', border:'1px solid #e2e8f0', borderRadius:16, boxShadow:'0 8px 30px rgba(0,0,0,0.12)', overflow:'hidden', zIndex:100 }}>
                    {/* Profile header */}
                    <div style={{ padding:'16px', background:`linear-gradient(135deg,${theme.bg},white)`, borderBottom:'1px solid #f1f5f9' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:10 }}>
                        <div style={{ width:44, height:44, borderRadius:'50%', background:getAvatarColor(displayName), display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontSize:16, fontWeight:700 }}>
                          {getInitials(displayName)}
                        </div>
                        <div style={{ flex:1, minWidth:0 }}>
                          <p style={{ fontSize:14, fontWeight:700, color:'#0f172a', margin:0, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{displayName}</p>
                          <p style={{ fontSize:12, color:'#64748b', margin:'2px 0 0', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user?.email}</p>
                        </div>
                      </div>
                      <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                        <span style={{ fontSize:11, fontWeight:700, padding:'3px 10px', borderRadius:20, background:theme.bg, color:theme.color, border:`1px solid ${theme.color}30` }}>{theme.label}</span>
                        {user?.department&&<span style={{ fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:20, background:'#f1f5f9', color:'#64748b' }}>{user.department}</span>}
                      </div>
                    </div>
                    {/* Stats */}
                    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', borderBottom:'1px solid #f1f5f9' }}>
                      {[
                        { label:'Open Tickets', value: role==='employee' ? (badges['myTickets']??0) : (badges['openTickets']??0) },
                        { label:'Resolved', value:user?.tickets_resolved??0 }
                      ].map(s=>(
                        <div key={s.label} style={{ padding:'12px', textAlign:'center', borderRight:'1px solid #f1f5f9' }}>
                          <p style={{ fontSize:18, fontWeight:800, color:'#0f172a', margin:0 }}>{s.value}</p>
                          <p style={{ fontSize:11, color:'#94a3b8', margin:'2px 0 0' }}>{s.label}</p>
                        </div>
                      ))}
                    </div>
                    {/* Menu — role-based */}
                    <div style={{ padding:'8px' }}>
                      {(role === 'employee'
                        ? [{ label:'My Tickets', href:'/tickets', icon:<Ticket size={14}/> },{ label:'AI Assistant', href:'/assistant', icon:<Brain size={14}/> },{ label:'Settings', href:'#', icon:<Settings size={14}/> }]
                        : [{ label:'Settings', href:'#', icon:<Settings size={14}/> }]
                      ).map(item=>(
                        <Link key={item.label} href={item.href} onClick={()=>setShowAccount(false)}
                          style={{ display:'flex', alignItems:'center', gap:10, padding:'9px 10px', borderRadius:8, fontSize:13, color:'#374151', textDecoration:'none', transition:'all .15s', fontWeight:500 }}
                          onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#f8fafc'}
                          onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='transparent'}>
                          <span style={{ color:'#94a3b8' }}>{item.icon}</span>{item.label}
                        </Link>
                      ))}
                      <div style={{ height:1, background:'#f1f5f9', margin:'6px 0' }} />
                      <button onClick={()=>{ setShowAccount(false); setShowLogout(true); }}
                        style={{ width:'100%', display:'flex', alignItems:'center', gap:10, padding:'9px 10px', borderRadius:8, fontSize:13, color:'#dc2626', background:'none', border:'none', cursor:'pointer', fontWeight:600, transition:'all .15s' }}
                        onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#fef2f2'}
                        onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='transparent'}>
                        <LogOut size={14}/> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>

          <main style={{ flex:1, overflowY:'auto' }} className="page-enter">
            {children}
          </main>
        </div>
      </div>
    </AppContext.Provider>
  );
}