'use client';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Brain, Send, BookOpen, Plus, CheckCircle2, AlertTriangle, RefreshCw, Sparkles, Loader2, FileText, X } from 'lucide-react';
import { ai, getStoredUser } from '@/lib/api';

interface Msg {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  sources?: string[];
  thinking?: boolean;
  showTicketPrompt?: boolean;   // "shall I create a ticket?" yes/no
  ticketPromptAnswered?: boolean;
  showCreateTicket?: boolean;   // ready to show draft
  ticketDraft?: { title: string; description: string };
  ticketCreated?: boolean;
}

const SUGGESTIONS = [
  'How do I reset my VPN connection?',
  "My Outlook isn't syncing on mobile",
  'How to request software installation?',
  'Why is my computer running slow?',
  'Set up two-factor authentication',
  'Connect to a network printer',
];

const formatMd = (text: string) =>
  text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code style="background:#f1f5f9;padding:1px 5px;border-radius:4px;font-size:12px;font-family:monospace">$1</code>')
    .replace(/\n/g, '<br/>');

const TICKET_TRIGGERS = ['create ticket','raise ticket','make ticket','open ticket','submit ticket','new ticket','create a ticket','raise a ticket','log a ticket','file a ticket','need a ticket','want to create','want to raise'];
const isTicketRequest = (msg: string) => TICKET_TRIGGERS.some(t => msg.toLowerCase().includes(t));

export default function AIAssistant() {
  const router = useRouter();
  const user   = getStoredUser();
  const [messages, setMessages] = useState<Msg[]>([{
    id: '0', role: 'assistant', timestamp: new Date(), sources: [],
    content: `Hi! I'm TicketFlow AI, your IT support assistant 🤖\n\nI can answer questions instantly from your company's knowledge base. If I can't resolve your issue, I'll offer to **create a support ticket** for you automatically.\n\nWhat's the problem?`,
  }]);
  const [input, setInput]     = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<Array<{role:string;content:string}>>([]);
  const [gatheringTicket, setGatheringTicket] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:'smooth' }); }, [messages]);

  const addMsg = (msg: Omit<Msg,'id'|'timestamp'>) =>
    setMessages(prev => [...prev, { ...msg, id: Date.now().toString(), timestamp: new Date() }]);

  const removeThinking = () =>
    setMessages(prev => prev.filter(m => m.id !== 'thinking'));

  // ── Draft ticket from conversation history ──────────────────────────
  const draftTicketFromHistory = async (): Promise<{title:string;description:string}> => {
    const conversationSummary = history.map(m => `${m.role==='user'?'User':'Assistant'}: ${m.content}`).join('\n');
    try {
      const draftRes = await ai.chat(
        `Based on this conversation, generate a support ticket. Return ONLY a JSON object with "title" (max 80 chars, clear summary) and "description" (detailed, professional). No markdown, no explanation, just JSON.\n\nConversation:\n${conversationSummary}`,
        [],
      );
      const raw = draftRes.response.replace(/```json|```/g, '').trim();
      return JSON.parse(raw);
    } catch {
      const lastUserMsg = history.filter(m => m.role==='user').pop()?.content || '';
      return { title: lastUserMsg.substring(0, 80), description: lastUserMsg };
    }
  };

  // ── "Yes, create ticket" handler ────────────────────────────────────
  const handleTicketYes = async (msgId: string) => {
    // Mark the prompt as answered
    setMessages(prev => prev.map(m => m.id===msgId ? { ...m, showTicketPrompt:false, ticketPromptAnswered:true } : m));
    setLoading(true);
    setMessages(prev => [...prev, { id:'thinking', role:'assistant', content:'', timestamp:new Date(), thinking:true }]);
    try {
      const draft = await draftTicketFromHistory();
      removeThinking();
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        timestamp: new Date(),
        content: `Got it! Here's your ticket draft — review and submit when ready:`,
        sources: [],
        showCreateTicket: true,
        ticketDraft: draft,
      }]);
    } catch {
      removeThinking();
      addMsg({ role:'assistant', content:`Sorry, I couldn't draft the ticket automatically. You can create one manually from the sidebar.`, sources:[] });
    } finally {
      setLoading(false);
    }
  };

  // ── "No" handler ────────────────────────────────────────────────────
  const handleTicketNo = (msgId: string) => {
    setMessages(prev => prev.map(m => m.id===msgId ? { ...m, showTicketPrompt:false, ticketPromptAnswered:true } : m));
    addMsg({ role:'assistant', content:`No problem! Feel free to ask anything else and I'll do my best to help.`, sources:[] });
  };

  // ── Navigate to create page with pre-filled data ────────────────────
  const handleCreateTicket = (msgId: string, draft: {title:string;description:string}) => {
    setMessages(prev => prev.map(m => m.id===msgId ? { ...m, showCreateTicket:false, ticketCreated:true } : m));
    const t = encodeURIComponent(draft.title);
    const d = encodeURIComponent(draft.description);
    setTimeout(() => router.push(`/tickets/create?from=ai&title=${t}&desc=${d}`), 700);
  };

  // ── Sidebar "Create Ticket via AI" button ───────────────────────────
  const startGather = async () => {
    // No real conversation yet — ask for details instead of auto-drafting blind
    const hasContext = history.filter(m=>m.role==='user').some(m=>m.content.trim().length>10);
    if (!hasContext) {
      setGatheringTicket(true);
      addMsg({
        role: 'assistant',
        content: `Sure! **What issue are you experiencing?** Describe it in detail — error messages, when it started, what you've tried — and I'll auto-draft the ticket for you.`,
        sources: [],
      });
      return;
    }

    setLoading(true);
    setMessages(prev => [...prev, { id:'thinking', role:'assistant', content:'', timestamp:new Date(), thinking:true }]);
    try {
      const draft = await draftTicketFromHistory();
      removeThinking();
      addMsg({
        role: 'assistant',
        content: `I've drafted a ticket from our conversation. Review it and submit when ready:`,
        sources: [],
        showCreateTicket: true,
        ticketDraft: draft,
      });
    } catch {
      removeThinking();
      addMsg({ role:'assistant', content:`Couldn't auto-draft — please describe your issue so I can create the ticket.`, sources:[] });
      setGatheringTicket(true);
    } finally {
      setLoading(false);
    }
  };

  // ── Main send ───────────────────────────────────────────────────────
  const sendMsg = async (text: string = input) => {
    if (!text.trim() || loading) return;
    setInput('');

    const userMsg: Msg = { id: Date.now().toString(), role:'user', content:text, timestamp:new Date() };
    setMessages(prev => [...prev, userMsg, { id:'thinking', role:'assistant', content:'', timestamp:new Date(), thinking:true }]);
    setLoading(true);
    const newHistory = [...history, { role:'user', content:text }];

    // ── Explicit ticket request ─────────────────────────────────────
    if (isTicketRequest(text)) {
      const hasContext = history.filter(m=>m.role==='user').some(m=>!isTicketRequest(m.content)&&m.content.trim().length>10);
      if (!hasContext) {
        removeThinking();
        setLoading(false);
        setGatheringTicket(true);
        addMsg({
          role:'assistant',
          content:`Sure! First, **what issue are you experiencing?** Describe it in detail — error messages, when it started, what you've tried — and I'll auto-draft the ticket.`,
          sources:[],
        });
        setHistory(newHistory);
        return;
      }
      removeThinking();
      setLoading(false);
      const draft = await draftTicketFromHistory().catch(()=>({ title:text.substring(0,80), description:text }));
      addMsg({ role:'assistant', content:`Here's your ticket draft — review and submit when ready:`, sources:[], showCreateTicket:true, ticketDraft:draft });
      setHistory(newHistory);
      return;
    }

    // ── Gathering mode (user describing problem after "create ticket") ─
    if (gatheringTicket) {
      try {
        const draftRes = await ai.chat(
          `A user wants to create a support ticket. Based on their problem description, generate a ticket. Return ONLY a JSON object with "title" (max 80 chars) and "description" (detailed, professional). No markdown, just JSON.\n\nProblem: ${text}`,
          [],
        );
        let draft = { title:'', description:'' };
        try { draft = JSON.parse(draftRes.response.replace(/```json|```/g,'').trim()); }
        catch { draft = { title:text.substring(0,80), description:text }; }
        removeThinking();
        setLoading(false);
        setGatheringTicket(false);
        addMsg({ role:'assistant', content:`Got it! Here's your ticket draft:`, sources:[], showCreateTicket:true, ticketDraft:draft });
        setHistory(newHistory);
      } catch {
        removeThinking();
        setLoading(false);
        addMsg({ role:'assistant', content:`Here's a ticket draft based on your message:`, sources:[], showCreateTicket:true, ticketDraft:{ title:text.substring(0,80), description:text } });
        setHistory(newHistory);
      }
      return;
    }

    // ── Normal AI chat ──────────────────────────────────────────────
    try {
      const res = await ai.chat(text, history, user?.department);
      removeThinking();
      const assistantMsg: Msg = {
        id: Date.now().toString(),
        role: 'assistant',
        content: res.response,
        timestamp: new Date(),
        sources: res.sources,
        // When AI can't resolve → show yes/no ticket prompt
        showTicketPrompt: res.suggest_ticket,
      };
      setMessages(prev => prev.filter(m=>m.id!=='thinking').concat(assistantMsg));
      setHistory([...newHistory, { role:'assistant', content:res.response }]);
    } catch(e: any) {
      removeThinking();
      addMsg({
        role: 'assistant',
        content: `Sorry, I hit an error: ${e.message}.`,
        sources: [],
        showTicketPrompt: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const resetChat = () => {
    setMessages([{
      id:'0', role:'assistant',
      content:"Hi! I'm TicketFlow AI. What IT issue can I help you with?",
      timestamp:new Date(), sources:[],
    }]);
    setHistory([]);
    setGatheringTicket(false);
  };

  return (
    <div style={{ display:'flex', height:'calc(100vh - 56px)', background:'#f8fafc' }}>
      {/* Sidebar */}
      <div style={{ width:240, display:'flex', flexDirection:'column', background:'white', borderRight:'1px solid #e2e8f0', padding:16, gap:16 }}>
        <div>
          <p style={{ fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:8 }}>Try asking</p>
          {SUGGESTIONS.map(s=>(
            <button key={s} onClick={()=>sendMsg(s)}
              style={{ width:'100%', textAlign:'left', background:'none', border:'none', padding:'7px 10px', borderRadius:8, fontSize:12, color:'#64748b', cursor:'pointer', lineHeight:1.5, transition:'all .15s' }}
              onMouseEnter={e=>{ (e.currentTarget as HTMLElement).style.background='#eef2ff'; (e.currentTarget as HTMLElement).style.color='#4f46e5'; }}
              onMouseLeave={e=>{ (e.currentTarget as HTMLElement).style.background='none'; (e.currentTarget as HTMLElement).style.color='#64748b'; }}>
              {s}
            </button>
          ))}
        </div>
        <div style={{ marginTop:'auto' }}>
          <button onClick={startGather}
            style={{ width:'100%', display:'flex', alignItems:'center', gap:8, padding:'10px 14px', background:'#eff6ff', border:'1px solid #bfdbfe', borderRadius:10, cursor:'pointer', fontSize:13, fontWeight:600, color:'#2563eb', marginBottom:10, transition:'all .15s' }}
            onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#dbeafe'}
            onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='#eff6ff'}>
            <Plus size={14}/> Create Ticket via AI
          </button>
          <div style={{ padding:'12px', background:'#eef2ff', borderRadius:10, border:'1px solid #c7d2fe' }}>
            <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:4 }}>
              <Sparkles size={12} style={{ color:'#4f46e5' }}/>
              <span style={{ fontSize:11, fontWeight:700, color:'#4f46e5' }}>Powered by</span>
            </div>
            <p style={{ fontSize:10, color:'#6366f1', margin:0 }}>Llama 4 Scout · DistilBERT · ChromaDB RAG</p>
          </div>
        </div>
      </div>

      {/* Chat */}
      <div style={{ flex:1, display:'flex', flexDirection:'column' }}>
        {/* Header */}
        <div style={{ background:'white', borderBottom:'1px solid #e2e8f0', padding:'14px 20px', display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ width:38, height:38, borderRadius:12, background:'linear-gradient(135deg,#4f46e5,#7c3aed)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
            <Brain size={18} color="white"/>
          </div>
          <div style={{ flex:1 }}>
            <p style={{ fontSize:15, fontWeight:700, color:'#0f172a', margin:0 }}>TicketFlow AI Assistant</p>
            <div style={{ display:'flex', alignItems:'center', gap:5, fontSize:11, color:'#059669' }}>
              <span style={{ width:6, height:6, background:'#059669', borderRadius:'50%' }}/>
              Online · Knowledge base connected
              {loading && <span style={{ marginLeft:6, color:'#d97706', fontWeight:600 }}>· thinking…</span>}
            </div>
          </div>
          <button onClick={resetChat}
            style={{ background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:8, padding:'7px 12px', cursor:'pointer', display:'flex', alignItems:'center', gap:6, fontSize:13, color:'#64748b', transition:'all .15s' }}
            onMouseEnter={e=>(e.currentTarget as HTMLElement).style.borderColor='#c7d2fe'}
            onMouseLeave={e=>(e.currentTarget as HTMLElement).style.borderColor='#e2e8f0'}>
            <RefreshCw size={13}/> New chat
          </button>
        </div>

        {/* Messages */}
        <div style={{ flex:1, overflowY:'auto', padding:'20px 20px 10px' }}>
          {messages.map(msg=>(
            <div key={msg.id} style={{ display:'flex', gap:10, marginBottom:18, flexDirection:msg.role==='user'?'row-reverse':'row' }}>
              {msg.role==='assistant'?(
                <div style={{ width:32, height:32, borderRadius:10, background:'linear-gradient(135deg,#4f46e5,#7c3aed)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                  <Brain size={15} color="white"/>
                </div>
              ):(
                <div style={{ width:32, height:32, borderRadius:'50%', background:'#2563eb', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontSize:12, fontWeight:700, flexShrink:0 }}>
                  {user?.name?.[0]||'Y'}
                </div>
              )}
              <div style={{ flex:1, maxWidth:'80%' }}>
                {msg.thinking?(
                  <div style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:'14px 14px 14px 4px', padding:'12px 16px', display:'inline-flex', alignItems:'center', gap:8 }}>
                    <Loader2 size={14} style={{ color:'#4f46e5', animation:'spin 0.8s linear infinite' }}/>
                    <span style={{ fontSize:12, color:'#94a3b8' }}>Thinking…</span>
                  </div>
                ):(
                  <>
                    <div style={{
                      background:msg.role==='user'?'#2563eb':'white',
                      color:msg.role==='user'?'white':'#0f172a',
                      border:msg.role==='user'?'none':'1px solid #e2e8f0',
                      borderRadius:msg.role==='user'?'14px 14px 4px 14px':'14px 14px 14px 4px',
                      padding:'12px 16px', fontSize:14, lineHeight:1.6,
                      boxShadow:'0 1px 3px rgba(0,0,0,0.06)',
                    }}>
                      {msg.role==='assistant'
                        ? <div dangerouslySetInnerHTML={{ __html:formatMd(msg.content) }}/>
                        : msg.content}
                    </div>

                    {/* Sources */}
                    {msg.sources&&msg.sources.length>0&&(
                      <div style={{ display:'flex', alignItems:'center', gap:6, marginTop:6, flexWrap:'wrap' }}>
                        <span style={{ fontSize:10, color:'#94a3b8' }}>Sources:</span>
                        {msg.sources.map(s=>(
                          <span key={s} style={{ fontSize:10, background:'#f1f5f9', color:'#64748b', padding:'2px 8px', borderRadius:20, display:'flex', alignItems:'center', gap:4 }}>
                            <BookOpen size={9}/> {s}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* ── Ticket yes/no prompt ── */}
                    {msg.showTicketPrompt&&(
                      <div style={{ marginTop:10, background:'#fffbeb', border:'1px solid #fde68a', borderRadius:12, padding:'14px 16px' }}>
                        <p style={{ fontSize:13, fontWeight:600, color:'#92400e', margin:'0 0 4px', display:'flex', alignItems:'center', gap:6 }}>
                          <AlertTriangle size={13}/> I couldn't fully resolve this from the knowledge base
                        </p>
                        <p style={{ fontSize:12, color:'#78350f', margin:'0 0 12px' }}>
                          Would you like me to create a support ticket so the IT team can help you directly?
                        </p>
                        <div style={{ display:'flex', gap:8 }}>
                          <button onClick={()=>handleTicketYes(msg.id)}
                            style={{ background:'#d97706', color:'white', border:'none', borderRadius:8, padding:'8px 20px', fontSize:13, fontWeight:600, cursor:'pointer', display:'inline-flex', alignItems:'center', gap:6, transition:'all .15s' }}
                            onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#b45309'}
                            onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='#d97706'}>
                            <CheckCircle2 size={13}/> Yes, create a ticket
                          </button>
                          <button onClick={()=>handleTicketNo(msg.id)}
                            style={{ background:'white', color:'#64748b', border:'1px solid #e2e8f0', borderRadius:8, padding:'8px 16px', fontSize:13, fontWeight:500, cursor:'pointer', display:'inline-flex', alignItems:'center', gap:6, transition:'all .15s' }}
                            onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#f8fafc'}
                            onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='white'}>
                            <X size={13}/> No, keep chatting
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Ticket prompt answered feedback */}
                    {msg.ticketPromptAnswered&&(
                      <div style={{ marginTop:6, fontSize:11, color:'#94a3b8', fontStyle:'italic' }}>Ticket offer dismissed</div>
                    )}

                    {/* Ticket draft confirm */}
                    {msg.showCreateTicket&&msg.ticketDraft&&(
                      <div style={{ marginTop:10, background:'#eef2ff', border:'1.5px solid #c7d2fe', borderRadius:14, padding:'14px 16px' }}>
                        <p style={{ fontSize:12, fontWeight:700, color:'#4f46e5', margin:'0 0 10px', display:'flex', alignItems:'center', gap:6 }}>
                          <FileText size={13}/> Ticket Draft — Ready to Submit
                        </p>
                        <div style={{ background:'white', borderRadius:10, padding:'12px', marginBottom:12, border:'1px solid #e2e8f0' }}>
                          <p style={{ fontSize:12, color:'#94a3b8', margin:'0 0 3px', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.06em' }}>Title</p>
                          <p style={{ fontSize:14, fontWeight:600, color:'#0f172a', margin:'0 0 10px' }}>{msg.ticketDraft.title}</p>
                          <p style={{ fontSize:12, color:'#94a3b8', margin:'0 0 3px', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.06em' }}>Description</p>
                          <p style={{ fontSize:13, color:'#374151', margin:0, lineHeight:1.6 }}>{msg.ticketDraft.description}</p>
                        </div>
                        <div style={{ display:'flex', gap:8 }}>
                          <button onClick={()=>handleCreateTicket(msg.id, msg.ticketDraft!)}
                            style={{ flex:1, background:'#4f46e5', color:'white', border:'none', borderRadius:9, padding:'9px', fontSize:13, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:6, transition:'all .15s' }}
                            onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#4338ca'}
                            onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='#4f46e5'}>
                            <CheckCircle2 size={14}/> Submit Ticket
                          </button>
                          <button onClick={startGather}
                            style={{ background:'white', color:'#64748b', border:'1px solid #e2e8f0', borderRadius:9, padding:'9px 14px', fontSize:13, fontWeight:500, cursor:'pointer' }}>
                            Edit
                          </button>
                        </div>
                      </div>
                    )}

                    {msg.ticketCreated&&(
                      <div style={{ marginTop:8, background:'#ecfdf5', border:'1px solid #a7f3d0', borderRadius:10, padding:'10px 14px', display:'flex', alignItems:'center', gap:8 }}>
                        <CheckCircle2 size={15} style={{ color:'#059669' }}/>
                        <p style={{ fontSize:13, color:'#065f46', margin:0, fontWeight:500 }}>Redirecting to ticket form with your details pre-filled…</p>
                      </div>
                    )}

                    <p suppressHydrationWarning style={{ fontSize:10, color:'#94a3b8', margin:'4px 0 0', textAlign:msg.role==='user'?'right':'left' }}>
                      {msg.timestamp.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}
                    </p>
                  </>
                )}
              </div>
            </div>
          ))}
          <div ref={bottomRef}/>
        </div>

        {/* Quick chips */}
        <div style={{ padding:'6px 20px', display:'flex', gap:8, overflowX:'auto' }}>
          {['Create a ticket','VPN help','Email sync','Slow computer','Password reset'].map(chip=>(
            <button key={chip} onClick={()=>sendMsg(chip)}
              style={{ flexShrink:0, fontSize:12, background:'white', border:'1px solid #e2e8f0', color:'#64748b', padding:'5px 12px', borderRadius:20, cursor:'pointer', whiteSpace:'nowrap', transition:'all .15s' }}
              onMouseEnter={e=>{ (e.currentTarget as HTMLElement).style.borderColor='#4f46e5'; (e.currentTarget as HTMLElement).style.color='#4f46e5'; }}
              onMouseLeave={e=>{ (e.currentTarget as HTMLElement).style.borderColor='#e2e8f0'; (e.currentTarget as HTMLElement).style.color='#64748b'; }}>
              {chip}
            </button>
          ))}
        </div>

        {/* Input */}
        <div style={{ padding:'12px 20px 20px' }}>
          <div style={{ display:'flex', gap:10, background:'white', border:'1.5px solid #e2e8f0', borderRadius:14, padding:'8px 8px 8px 16px', boxShadow:'0 1px 3px rgba(0,0,0,0.06)', transition:'border .2s' }}
            onFocusCapture={e=>(e.currentTarget as HTMLElement).style.borderColor='#4f46e5'}
            onBlurCapture={e=>(e.currentTarget as HTMLElement).style.borderColor='#e2e8f0'}>
            <textarea value={input} onChange={e=>setInput(e.target.value)}
              onKeyDown={e=>{ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); sendMsg(); } }}
              placeholder="Describe your IT issue… (Shift+Enter for new line)"
              style={{ flex:1, background:'transparent', border:'none', outline:'none', resize:'none', fontSize:14, color:'#0f172a', maxHeight:120, minHeight:22, lineHeight:1.5 }} rows={1}/>
            <button onClick={()=>sendMsg()} disabled={!input.trim()||loading}
              style={{ width:38, height:38, borderRadius:10, background:input.trim()&&!loading?'#2563eb':'#e2e8f0', color:input.trim()&&!loading?'white':'#94a3b8', border:'none', cursor:input.trim()&&!loading?'pointer':'not-allowed', display:'flex', alignItems:'center', justifyContent:'center', transition:'all .2s', flexShrink:0 }}>
              {loading?<Loader2 size={16} style={{ animation:'spin 0.8s linear infinite' }}/>:<Send size={16}/>}
            </button>
          </div>
          <p style={{ textAlign:'center', fontSize:11, color:'#94a3b8', marginTop:8 }}>
            Grounded in your company knowledge base · Verify critical info with IT support
          </p>
        </div>
      </div>
    </div>
  );
}