'use client';
import { use, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Send, Brain, CheckCircle2, AlertTriangle, Tag, Loader2, Paperclip } from 'lucide-react';
import { tickets as ticketsApi, getStoredUser } from '@/lib/api';
import type { Ticket, Message } from '@/lib/api';
import { formatRelative } from '@/lib/utils';

const priorityStyle: Record<string,{bg:string;color:string;border:string}> = {
  critical:{bg:'#fef2f2',color:'#dc2626',border:'#fecaca'},
  high:    {bg:'#fffbeb',color:'#d97706',border:'#fde68a'},
  medium:  {bg:'#eff6ff',color:'#2563eb',border:'#bfdbfe'},
  low:     {bg:'#ecfdf5',color:'#059669',border:'#a7f3d0'},
};
const statusStyle: Record<string,{bg:string;color:string;border:string;label:string}> = {
  open:       {bg:'#eff6ff',color:'#2563eb',border:'#bfdbfe',label:'Open'},
  in_progress:{bg:'#faf5ff',color:'#7c3aed',border:'#e9d5ff',label:'In Progress'},
  resolved:   {bg:'#ecfdf5',color:'#059669',border:'#a7f3d0',label:'Resolved'},
  escalated:  {bg:'#fef2f2',color:'#dc2626',border:'#fecaca',label:'Escalated'},
  closed:     {bg:'#f8fafc',color:'#64748b',border:'#e2e8f0',label:'Closed'},
};

export default function TicketDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const user = getStoredUser();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [t, msgs] = await Promise.all([
          ticketsApi.get(Number(id)),
          ticketsApi.messages(Number(id)),
        ]);
        setTicket(t);
        setMessages(msgs);
      } catch(e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, [id]);

  const sendReply = async () => {
    if (!reply.trim() || !ticket) return;
    setSending(true);
    try {
      const msg = await ticketsApi.addMessage(ticket.id, {
        content: reply,
        sender_id: user?.id,
        is_ai: false,
      });
      setMessages(prev => [...prev, msg]);
      setReply('');
    } catch(e: any) { alert(e.message); }
    finally { setSending(false); }
  };

  const updateStatus = async (newStatus: string) => {
    if (!ticket) return;
    setUpdatingStatus(true);
    try {
      const updated = await ticketsApi.update(ticket.id, { status: newStatus });
      setTicket(updated);
    } catch(e: any) { alert(e.message); }
    finally { setUpdatingStatus(false); }
  };

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'60vh', gap:10, color:'#64748b' }}>
      <Loader2 size={20} style={{ animation:'spin 0.8s linear infinite' }} /> Loading ticket…
    </div>
  );

  if (!ticket) return (
    <div style={{ textAlign:'center', padding:'80px 24px', color:'#64748b' }}>
      <p>Ticket not found.</p>
      <button onClick={()=>router.back()} style={{ marginTop:12, background:'#2563eb', color:'white', border:'none', borderRadius:8, padding:'8px 16px', cursor:'pointer' }}>Go Back</button>
    </div>
  );

  const p = priorityStyle[ticket.priority] || priorityStyle.medium;
  const s = statusStyle[ticket.status] || statusStyle.open;
  const tags = ticket.tags ? ticket.tags.split(',').filter(Boolean) : [];

  return (
    <div style={{ padding:'28px', maxWidth:1100, margin:'0 auto' }} className="page-enter">
      <div style={{ display:'flex', alignItems:'flex-start', gap:14, marginBottom:24 }}>
        <button onClick={()=>router.back()}
          style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:10, padding:'8px 10px', cursor:'pointer', color:'#64748b', display:'flex', flexShrink:0, transition:'all .15s' }}
          onMouseEnter={e=>(e.currentTarget as HTMLElement).style.borderColor='#c7d2fe'}
          onMouseLeave={e=>(e.currentTarget as HTMLElement).style.borderColor='#e2e8f0'}>
          <ArrowLeft size={17} />
        </button>
        <div style={{ flex:1 }}>
          <div style={{ display:'flex', gap:8, marginBottom:6, flexWrap:'wrap', alignItems:'center' }}>
            <span style={{ fontSize:12, fontFamily:'monospace', color:'#94a3b8', fontWeight:600 }}>#{ticket.id}</span>
            <span style={{ fontSize:12, fontWeight:700, padding:'3px 10px', borderRadius:20, background:p.bg, color:p.color, border:`1px solid ${p.border}` }}>{ticket.priority}</span>
            <span style={{ fontSize:12, fontWeight:700, padding:'3px 10px', borderRadius:20, background:s.bg, color:s.color, border:`1px solid ${s.border}` }}>{s.label}</span>
            {ticket.sla_breached && (
              <span style={{ fontSize:12, fontWeight:700, padding:'3px 10px', borderRadius:20, background:'#fef2f2', color:'#dc2626', border:'1px solid #fecaca', display:'flex', alignItems:'center', gap:4 }}>
                <AlertTriangle size={11} /> SLA Breached
              </span>
            )}
          </div>
          <h1 style={{ fontSize:20, fontWeight:800, color:'#0f172a', margin:0, letterSpacing:'-0.01em' }}>{ticket.title}</h1>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 300px', gap:20 }}>
        {/* Main */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <div style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:16, padding:20 }}>
            <h2 style={{ fontSize:14, fontWeight:700, color:'#0f172a', margin:'0 0 12px' }}>Description</h2>
            <p style={{ fontSize:14, color:'#374151', lineHeight:1.7, margin:0 }}>{ticket.description}</p>
            {tags.length > 0 && (
              <div style={{ display:'flex', alignItems:'center', gap:6, marginTop:14, flexWrap:'wrap' }}>
                <Tag size={12} style={{ color:'#94a3b8' }} />
                {tags.map(tag=><span key={tag} style={{ fontSize:11, background:'#f1f5f9', color:'#64748b', padding:'2px 8px', borderRadius:20 }}>#{tag}</span>)}
              </div>
            )}
          </div>

          {/* Conversation */}
          <div style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:16, padding:20 }}>
            <h2 style={{ fontSize:14, fontWeight:700, color:'#0f172a', margin:'0 0 16px' }}>
              Conversation <span style={{ fontSize:12, color:'#94a3b8', fontWeight:400 }}>({messages.length})</span>
            </h2>
            <div style={{ display:'flex', flexDirection:'column', gap:14, marginBottom:16 }}>
              {messages.length === 0 && (
                <p style={{ fontSize:14, color:'#94a3b8', textAlign:'center', padding:'24px 0' }}>No messages yet. Start the conversation.</p>
              )}
              {messages.map(msg => {
                const isMe = msg.sender_id === user?.id;
                const isAI = msg.is_ai;
                return (
                  <div key={msg.id} style={{ display:'flex', gap:10, flexDirection:isMe?'row-reverse':'row' }}>
                    {isAI ? (
                      <div style={{ width:30, height:30, borderRadius:9, background:'linear-gradient(135deg,#4f46e5,#7c3aed)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                        <Brain size={14} color="white" />
                      </div>
                    ) : (
                      <div style={{ width:30, height:30, borderRadius:'50%', background:isMe?'#2563eb':'#64748b', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontSize:11, fontWeight:700, flexShrink:0 }}>
                        {isMe ? (user?.name?.[0]||'Y') : '?'}
                      </div>
                    )}
                    <div style={{ maxWidth:'80%' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:4 }}>
                        <span style={{ fontSize:12, fontWeight:600, color:'#374151' }}>{isMe?'You':isAI?'AI':`User #${msg.sender_id}`}</span>
                        {isAI && <span style={{ fontSize:10, background:'#eef2ff', color:'#4f46e5', padding:'1px 6px', borderRadius:20, fontWeight:700 }}>AI</span>}
                        <span style={{ fontSize:11, color:'#94a3b8' }}>{formatRelative(msg.created_at)}</span>
                      </div>
                      <div style={{ padding:'10px 14px', borderRadius:isMe?'14px 14px 4px 14px':'14px 14px 14px 4px', fontSize:14, lineHeight:1.6,
                        background:isMe?'#2563eb':isAI?'#eef2ff':'white',
                        color:isMe?'white':'#374151',
                        border:isMe?'none':`1px solid ${isAI?'#c7d2fe':'#e2e8f0'}`,
                        boxShadow:'0 1px 3px rgba(0,0,0,0.05)' }}>
                        {msg.content}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {ticket.ai_suggested_reply && ticket.status !== 'resolved' && (
              <div style={{ background:'#eef2ff', border:'1px solid #c7d2fe', borderRadius:12, padding:'12px 14px', marginBottom:14 }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
                  <span style={{ fontSize:11, fontWeight:700, color:'#4f46e5', textTransform:'uppercase', letterSpacing:'0.06em', display:'flex', alignItems:'center', gap:5 }}>
                    <Brain size={12} /> AI Suggested Reply
                  </span>
                  <button onClick={()=>setReply(ticket.ai_suggested_reply||'')}
                    style={{ fontSize:12, color:'#4f46e5', background:'none', border:'none', cursor:'pointer', fontWeight:600 }}>Use this →</button>
                </div>
                <p style={{ fontSize:13, color:'#1e1b4b', margin:0, lineHeight:1.6, fontStyle:'italic' }}>"{ticket.ai_suggested_reply}"</p>
              </div>
            )}

            {/* Reply box */}
            <div style={{ border:'1.5px solid #e2e8f0', borderRadius:12, overflow:'hidden', transition:'border .2s' }}
              onFocusCapture={e=>(e.currentTarget as HTMLElement).style.borderColor='#4f46e5'}
              onBlurCapture={e=>(e.currentTarget as HTMLElement).style.borderColor='#e2e8f0'}>
              <textarea value={reply} onChange={e=>setReply(e.target.value)} rows={3}
                placeholder="Write a reply… (⌘+Enter to send)"
                onKeyDown={e=>{if(e.key==='Enter'&&e.metaKey)sendReply();}}
                style={{ width:'100%', border:'none', outline:'none', padding:'12px 14px', fontSize:14, color:'#0f172a', resize:'none', lineHeight:1.6, background:'white', boxSizing:'border-box' }} />
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'8px 14px', background:'#f8fafc', borderTop:'1px solid #e2e8f0' }}>
                <button style={{ background:'none', border:'none', cursor:'pointer', color:'#94a3b8', padding:4 }}><Paperclip size={15} /></button>
                <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                  <span style={{ fontSize:11, color:'#94a3b8' }}>⌘+Enter</span>
                  <button onClick={sendReply} disabled={!reply.trim()||sending}
                    style={{ background:reply.trim()&&!sending?'#2563eb':'#e2e8f0', color:reply.trim()&&!sending?'white':'#94a3b8', border:'none', borderRadius:8, padding:'7px 16px', fontSize:13, fontWeight:600, cursor:reply.trim()&&!sending?'pointer':'not-allowed', display:'flex', alignItems:'center', gap:6, transition:'all .15s' }}>
                    {sending?<><Loader2 size={13} style={{ animation:'spin 0.8s linear infinite' }} /> Sending…</>:<><Send size={13} /> Send</>}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:16, padding:18 }}>
            <h3 style={{ fontSize:14, fontWeight:700, color:'#0f172a', margin:'0 0 14px' }}>Ticket Info</h3>
            {[
              {label:'Status',    value:<span style={{ fontSize:12, fontWeight:700, padding:'2px 10px', borderRadius:20, background:s.bg, color:s.color, border:`1px solid ${s.border}` }}>{s.label}</span>},
              {label:'Priority',  value:<span style={{ fontSize:12, fontWeight:700, padding:'2px 10px', borderRadius:20, background:p.bg, color:p.color, border:`1px solid ${p.border}` }}>{ticket.priority}</span>},
              {label:'Category',  value:<span style={{ fontSize:13, color:'#374151' }}>{ticket.category||'—'}</span>},
              {label:'Department',value:<span style={{ fontSize:13, color:'#374151' }}>{ticket.department||'—'}</span>},
              {label:'Assignee',  value:<span style={{ fontSize:13, color:ticket.assignee_name?'#374151':'#d97706', fontWeight:ticket.assignee_name?400:600 }}>{ticket.assignee_name||'Unassigned'}</span>},
              {label:'Risk',      value:<span style={{ fontSize:12, fontWeight:700, color:ticket.risk_score>70?'#dc2626':ticket.risk_score>40?'#d97706':'#059669' }}>{ticket.risk_score||0}%</span>},
              {label:'Created',   value:<span style={{ fontSize:13, color:'#64748b' }}>{formatRelative(ticket.created_at)}</span>},
            ].map(row=>(
              <div key={row.label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'7px 0', borderBottom:'1px solid #f1f5f9' }}>
                <span style={{ fontSize:12, color:'#94a3b8', fontWeight:500 }}>{row.label}</span>
                {row.value}
              </div>
            ))}
          </div>

          {/* AI Panel */}
          {(ticket.ai_summary || ticket.risk_score > 0) && (
            <div style={{ background:'white', border:'1.5px solid #c7d2fe', borderRadius:16, padding:18 }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:14 }}>
                <div style={{ width:30, height:30, borderRadius:9, background:'#eef2ff', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <Brain size={15} style={{ color:'#4f46e5' }} />
                </div>
                <h3 style={{ fontSize:14, fontWeight:700, color:'#0f172a', margin:0 }}>AI Analysis</h3>
              </div>
              {ticket.ai_summary && (
                <div style={{ background:'#f8fafc', borderRadius:10, padding:'10px 12px', marginBottom:10 }}>
                  <p style={{ fontSize:10, fontWeight:700, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.06em', margin:'0 0 5px' }}>Summary</p>
                  <p style={{ fontSize:13, color:'#374151', margin:0, lineHeight:1.6 }}>{ticket.ai_summary}</p>
                </div>
              )}
              {ticket.risk_score > 0 && (
                <div>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
                    <span style={{ fontSize:12, color:'#94a3b8' }}>Risk Score</span>
                    <span style={{ fontSize:16, fontWeight:800, color:ticket.risk_score>70?'#dc2626':ticket.risk_score>40?'#d97706':'#059669' }}>{ticket.risk_score}%</span>
                  </div>
                  <div style={{ height:6, background:'#f1f5f9', borderRadius:3, overflow:'hidden' }}>
                    <div style={{ height:'100%', width:`${ticket.risk_score}%`, background:ticket.risk_score>70?'#dc2626':ticket.risk_score>40?'#d97706':'#059669', borderRadius:3 }} />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Actions — support & admin only */}
          {(user?.role === 'admin' || user?.role === 'support') && (
            <div style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:16, padding:18 }}>
              <h3 style={{ fontSize:14, fontWeight:700, color:'#0f172a', margin:'0 0 12px' }}>Actions</h3>
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                <button onClick={()=>updateStatus('resolved')} disabled={ticket.status==='resolved'||updatingStatus}
                  style={{ background:ticket.status==='resolved'?'#ecfdf5':'#059669', color:ticket.status==='resolved'?'#059669':'white', border:ticket.status==='resolved'?'1px solid #a7f3d0':'none', borderRadius:10, padding:'10px', fontSize:13, fontWeight:600, cursor:ticket.status==='resolved'?'default':'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:6, transition:'all .2s' }}>
                  {updatingStatus?<Loader2 size={14} style={{ animation:'spin 0.8s linear infinite' }} />:<CheckCircle2 size={14} />}
                  {ticket.status==='resolved'?'Resolved ✓':'Mark Resolved'}
                </button>
                {ticket.status !== 'escalated' && ticket.status !== 'resolved' && (
                  <button onClick={()=>updateStatus('escalated')} disabled={updatingStatus}
                    style={{ background:'#fffbeb', color:'#d97706', border:'1px solid #fde68a', borderRadius:10, padding:'10px', fontSize:13, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:6 }}>
                    <AlertTriangle size={14} /> Escalate
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}