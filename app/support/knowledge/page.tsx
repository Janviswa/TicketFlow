'use client';
import { useState, useEffect } from 'react';
import { Search, BookOpen, ThumbsUp, Eye, Plus, Brain, Loader2 } from 'lucide-react';
import { knowledge as knowledgeApi } from '@/lib/api';
import type { KBArticle } from '@/lib/api';

const CATEGORIES = ['All','Network','Authentication','Email','Security','Cloud','Hardware'];

export default function KnowledgeBase() {
  const [articles, setArticles] = useState<KBArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [aiQuery, setAiQuery] = useState('');
  const [aiResult, setAiResult] = useState('');
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    knowledgeApi.list().then(setArticles).catch(console.error).finally(()=>setLoading(false));
  }, []);

  const filtered = articles.filter(a => {
    const tags = a.tags || [];
    const ms = a.title.toLowerCase().includes(search.toLowerCase()) || tags.some(t=>t.includes(search.toLowerCase()));
    const mc = category === 'All' || a.category === category;
    return ms && mc;
  });

  const handleSearch = async () => {
    if (!aiQuery.trim()) return;
    setSearching(true); setAiResult('');
    try {
      const res = await knowledgeApi.search(aiQuery, 5);
      if (res.results.length > 0) {
        const top = res.results[0];
        setAiResult(`Found ${res.total} relevant article${res.total!==1?'s':''} for **"${aiQuery}"**. Most relevant: **${top.title}** (${Math.round(top.relevance*100)}% match) — ${top.excerpt}`);
      } else {
        setAiResult(`No articles found for **"${aiQuery}"**. Consider creating a new knowledge base article on this topic.`);
      }
    } catch(e: any) {
      setAiResult(`Search error: ${e.message}`);
    } finally {
      setSearching(false);
    }
  };

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'60vh', gap:10, color:'#64748b' }}>
      <Loader2 size={20} style={{ animation:'spin 0.8s linear infinite' }} /> Loading knowledge base…
    </div>
  );

  return (
    <div style={{ padding:'28px', maxWidth:1200, margin:'0 auto' }} className="page-enter">
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ fontSize:24, fontWeight:800, color:'#0f172a', margin:0, letterSpacing:'-0.02em' }}>Knowledge Base</h1>
          <p style={{ fontSize:14, color:'#64748b', margin:'4px 0 0' }}>{articles.length} articles · ChromaDB vector search</p>
        </div>
        <button style={{ background:'#2563eb', color:'white', border:'none', borderRadius:10, padding:'9px 18px', fontSize:13, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:7 }}>
          <Plus size={14} /> Add Article
        </button>
      </div>

      {/* AI Semantic Search */}
      <div style={{ background:'linear-gradient(135deg,#eef2ff,#f5f3ff)', border:'1.5px solid #c7d2fe', borderRadius:16, padding:20, marginBottom:24 }}>
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:12 }}>
          <div style={{ width:30, height:30, borderRadius:9, background:'#4f46e5', display:'flex', alignItems:'center', justifyContent:'center' }}><Brain size={15} color="white" /></div>
          <div>
            <p style={{ fontSize:14, fontWeight:700, color:'#1e1b4b', margin:0 }}>AI Semantic Search</p>
            <p style={{ fontSize:11, color:'#6366f1', margin:0 }}>ChromaDB + Llama 4 Scout · sentence-transformers</p>
          </div>
          <span style={{ marginLeft:'auto', fontSize:10, background:'#ecfdf5', color:'#059669', padding:'2px 9px', borderRadius:20, fontWeight:700 }}>RAG</span>
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <div style={{ flex:1, display:'flex', alignItems:'center', gap:8, background:'white', border:'1.5px solid #c7d2fe', borderRadius:10, padding:'10px 14px' }}>
            <Search size={15} style={{ color:'#94a3b8', flexShrink:0 }} />
            <input value={aiQuery} onChange={e=>setAiQuery(e.target.value)} onKeyDown={e=>e.key==='Enter'&&handleSearch()}
              placeholder="Ask anything — AI finds relevant articles semantically…"
              style={{ flex:1, background:'transparent', border:'none', outline:'none', fontSize:14, color:'#0f172a' }} />
          </div>
          <button onClick={handleSearch} disabled={searching||!aiQuery.trim()}
            style={{ background:'#4f46e5', color:'white', border:'none', borderRadius:10, padding:'10px 20px', fontSize:13, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:7, opacity:!aiQuery.trim()?0.6:1 }}>
            {searching?<Loader2 size={14} style={{ animation:'spin 0.8s linear infinite' }} />:<Brain size={14} />} Search
          </button>
        </div>
        {(searching||aiResult) && (
          <div style={{ marginTop:12, background:'white', border:'1px solid #c7d2fe', borderRadius:10, padding:'12px 14px' }}>
            {searching ? (
              <div style={{ display:'flex', alignItems:'center', gap:8, color:'#6366f1', fontSize:13 }}>
                <Loader2 size={14} style={{ animation:'spin 0.8s linear infinite' }} /> Searching vector database…
              </div>
            ) : (
              <p style={{ fontSize:14, color:'#374151', margin:0, lineHeight:1.7 }}
                dangerouslySetInnerHTML={{ __html: aiResult.replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>') }} />
            )}
          </div>
        )}
      </div>

      <div style={{ display:'flex', gap:8, marginBottom:16, flexWrap:'wrap' }}>
        {CATEGORIES.map(c=>(
          <button key={c} onClick={()=>setCategory(c)}
            style={{ padding:'6px 14px', borderRadius:20, fontSize:13, fontWeight:600, border:'none', cursor:'pointer', background:category===c?'#2563eb':'#f1f5f9', color:category===c?'white':'#64748b', transition:'all .15s' }}>
            {c}
          </button>
        ))}
      </div>

      <div style={{ display:'flex', alignItems:'center', gap:8, background:'white', border:'1.5px solid #e2e8f0', borderRadius:10, padding:'9px 14px', marginBottom:20 }}>
        <Search size={15} style={{ color:'#94a3b8', flexShrink:0 }} />
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Filter articles by title or tag…"
          style={{ flex:1, background:'transparent', border:'none', outline:'none', fontSize:14, color:'#0f172a' }} />
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:16 }}>
        {filtered.map(a => {
          const tags = a.tags || [];
          return (
            <div key={a.id} style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:16, padding:20, cursor:'pointer', transition:'all .2s', boxShadow:'0 1px 3px rgba(0,0,0,0.05)' }}
              onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.borderColor='#c7d2fe';(e.currentTarget as HTMLElement).style.boxShadow='0 6px 18px rgba(0,0,0,0.08)';(e.currentTarget as HTMLElement).style.transform='translateY(-2px)';}}
              onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.borderColor='#e2e8f0';(e.currentTarget as HTMLElement).style.boxShadow='0 1px 3px rgba(0,0,0,0.05)';(e.currentTarget as HTMLElement).style.transform='none';}}>
              <div style={{ marginBottom:10 }}>
                <span style={{ fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:20, background:'#eff6ff', color:'#2563eb', border:'1px solid #bfdbfe' }}>{a.category}</span>
              </div>
              <h3 style={{ fontSize:14, fontWeight:700, color:'#0f172a', marginBottom:10, lineHeight:1.4 }}>{a.title}</h3>
              {tags.length > 0 && (
                <div style={{ display:'flex', gap:5, flexWrap:'wrap', marginBottom:14 }}>
                  {tags.slice(0,3).map(tag=><span key={tag} style={{ fontSize:11, background:'#f8fafc', color:'#64748b', padding:'2px 8px', borderRadius:20 }}>#{tag}</span>)}
                </div>
              )}
              <div style={{ display:'flex', gap:14, fontSize:12, color:'#94a3b8' }}>
                <span style={{ display:'flex', alignItems:'center', gap:4 }}><Eye size={12} /> {a.views.toLocaleString()}</span>
                <span style={{ display:'flex', alignItems:'center', gap:4 }}><ThumbsUp size={12} /> {a.helpful_votes}</span>
                <span style={{ marginLeft:'auto' }}>Added {new Date(a.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign:'center', padding:'60px 24px', background:'white', border:'1px solid #e2e8f0', borderRadius:16 }}>
          <BookOpen size={36} style={{ color:'#cbd5e1', margin:'0 auto 12px' }} />
          <p style={{ fontSize:15, fontWeight:600, color:'#374151', margin:'0 0 4px' }}>No articles found</p>
          <p style={{ fontSize:14, color:'#94a3b8', margin:0 }}>Try a different search term or category</p>
        </div>
      )}
    </div>
  );
}