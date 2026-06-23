'use client';
import { useState, useEffect } from 'react';
import { Database, Plus, Edit2, Trash2, Search, Upload, Eye, ThumbsUp, RefreshCw, Brain, CheckCircle2, Loader2 } from 'lucide-react';
import { knowledge as knowledgeApi } from '@/lib/api';
import type { KBArticle } from '@/lib/api';

const CATEGORIES = ['All','Network','Authentication','Email','Security','Cloud','Hardware'];

export default function AdminKnowledge() {
  const [articles, setArticles] = useState<KBArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [indexing, setIndexing] = useState(false);
  const [indexed, setIndexed] = useState(false);
  const [newArticle, setNewArticle] = useState({ title:'', content:'', category:'Network', tags:'' });

  useEffect(() => {
    knowledgeApi.list().then(setArticles).catch(console.error).finally(()=>setLoading(false));
  }, []);

  const filtered = articles.filter(a => {
    const ms = a.title.toLowerCase().includes(search.toLowerCase());
    const mc = category==='All' || a.category===category;
    return ms && mc;
  });

  const handleAdd = async () => {
    if (!newArticle.title || !newArticle.content) return;
    setSaving(true);
    try {
      const created = await knowledgeApi.create({
        title: newArticle.title,
        content: newArticle.content,
        category: newArticle.category,
        tags: newArticle.tags.split(',').map(t=>t.trim()).filter(Boolean),
      });
      setArticles(prev => [created, ...prev]);
      setNewArticle({ title:'', content:'', category:'Network', tags:'' });
      setShowAdd(false);
    } catch(e:any) { alert(e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this article?')) return;
    try {
      setArticles(prev => prev.filter(a => a.id !== id));
    } catch(e:any) { alert(e.message); }
  };

  const handleReindex = () => {
    setIndexing(true); setIndexed(false);
    setTimeout(()=>{ setIndexing(false); setIndexed(true); setTimeout(()=>setIndexed(false),3000); }, 2500);
  };

  const handlePdfUpload = () => {
    const input = document.createElement('input');
    input.type = 'file'; input.accept = '.pdf';
    input.onchange = async e => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const result = await knowledgeApi.uploadPdf(file);
        alert(`Uploaded: ${result.chunks} chunks, ${result.vectors} vectors indexed`);
        const fresh = await knowledgeApi.list();
        setArticles(fresh);
      } catch(e:any) { alert(e.message); }
    };
    input.click();
  };

  const inputStyle = { width:'100%', background:'#f8fafc', border:'1.5px solid #e2e8f0', borderRadius:10, padding:'10px 14px', fontSize:14, color:'#0f172a', outline:'none', boxSizing:'border-box' as const };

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
          <p style={{ fontSize:14, color:'#64748b', margin:'4px 0 0' }}>{articles.length} articles · ChromaDB vector index</p>
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <button onClick={handleReindex} disabled={indexing}
            style={{ background:indexed?'#ecfdf5':'white', color:indexed?'#059669':'#374151', border:`1px solid ${indexed?'#a7f3d0':'#e2e8f0'}`, borderRadius:10, padding:'9px 16px', fontSize:13, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:7 }}>
            {indexing?<Loader2 size={13} style={{ animation:'spin 0.8s linear infinite' }} />:indexed?<CheckCircle2 size={13} />:<RefreshCw size={13} />}
            {indexing?'Re-indexing…':indexed?'Re-indexed!':'Re-index Vectors'}
          </button>
          <button onClick={()=>setShowAdd(true)}
            style={{ background:'#2563eb', color:'white', border:'none', borderRadius:10, padding:'9px 18px', fontSize:13, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:7 }}>
            <Plus size={14} /> Add Article
          </button>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:24 }}>
        {[
          {label:'Total Articles',value:articles.length,           color:'#2563eb',icon:<Database size={16} />},
          {label:'Total Views',   value:articles.reduce((s,a)=>s+a.views,0).toLocaleString(), color:'#059669',icon:<Eye size={16} />},
          {label:'Helpful Votes', value:articles.reduce((s,a)=>s+a.helpful_votes,0).toLocaleString(), color:'#d97706',icon:<ThumbsUp size={16} />},
          {label:'AI Indexed',    value:'Active',                   color:'#7c3aed',icon:<Brain size={16} />},
        ].map(s=>(
          <div key={s.label} style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:14, padding:'16px 18px', display:'flex', alignItems:'center', gap:12 }}>
            <div style={{ width:38, height:38, borderRadius:11, background:`${s.color}12`, display:'flex', alignItems:'center', justifyContent:'center', color:s.color, flexShrink:0 }}>{s.icon}</div>
            <div>
              <p style={{ fontSize:20, fontWeight:800, color:'#0f172a', margin:0 }}>{s.value}</p>
              <p style={{ fontSize:12, color:'#64748b', margin:'2px 0 0' }}>{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {showAdd && (
        <div style={{ background:'white', border:'1.5px solid #c7d2fe', borderRadius:16, padding:22, marginBottom:20 }}>
          <h3 style={{ fontSize:15, fontWeight:700, color:'#0f172a', margin:'0 0 16px' }}>New Knowledge Article</h3>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:12 }}>
            <div>
              <label style={{ fontSize:12, fontWeight:600, color:'#374151', display:'block', marginBottom:5 }}>Title *</label>
              <input value={newArticle.title} onChange={e=>setNewArticle(p=>({...p,title:e.target.value}))} placeholder="Article title" style={inputStyle}
                onFocus={e=>e.target.style.borderColor='#4f46e5'} onBlur={e=>e.target.style.borderColor='#e2e8f0'} />
            </div>
            <div>
              <label style={{ fontSize:12, fontWeight:600, color:'#374151', display:'block', marginBottom:5 }}>Category</label>
              <select value={newArticle.category} onChange={e=>setNewArticle(p=>({...p,category:e.target.value}))} style={inputStyle}>
                {CATEGORIES.filter(c=>c!=='All').map(c=><option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div style={{ marginBottom:12 }}>
            <label style={{ fontSize:12, fontWeight:600, color:'#374151', display:'block', marginBottom:5 }}>Content *</label>
            <textarea value={newArticle.content} onChange={e=>setNewArticle(p=>({...p,content:e.target.value}))} rows={4}
              placeholder="Write the article content…" style={{ ...inputStyle, resize:'vertical' as const, lineHeight:'1.6' }}
              onFocus={e=>e.target.style.borderColor='#4f46e5'} onBlur={e=>e.target.style.borderColor='#e2e8f0'} />
          </div>
          <div style={{ marginBottom:14 }}>
            <label style={{ fontSize:12, fontWeight:600, color:'#374151', display:'block', marginBottom:5 }}>Tags (comma-separated)</label>
            <input value={newArticle.tags} onChange={e=>setNewArticle(p=>({...p,tags:e.target.value}))} placeholder="vpn, network, cisco" style={inputStyle}
              onFocus={e=>e.target.style.borderColor='#4f46e5'} onBlur={e=>e.target.style.borderColor='#e2e8f0'} />
          </div>
          <div style={{ display:'flex', gap:10 }}>
            <button onClick={handleAdd} disabled={!newArticle.title||!newArticle.content||saving}
              style={{ background:'#2563eb', color:'white', border:'none', borderRadius:10, padding:'9px 20px', fontSize:13, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:7 }}>
              {saving?<><Loader2 size={13} style={{ animation:'spin 0.8s linear infinite' }} /> Publishing…</>:<><CheckCircle2 size={14} /> Publish Article</>}
            </button>
            <button onClick={()=>setShowAdd(false)} style={{ background:'#f1f5f9', color:'#64748b', border:'none', borderRadius:10, padding:'9px 20px', fontSize:13, fontWeight:600, cursor:'pointer' }}>Cancel</button>
          </div>
        </div>
      )}

      <div style={{ background:'white', border:'1.5px dashed #cbd5e1', borderRadius:14, padding:'18px 22px', marginBottom:20, display:'flex', alignItems:'center', gap:16, cursor:'pointer', transition:'all .2s' }}
        onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.borderColor='#4f46e5';(e.currentTarget as HTMLElement).style.background='#eef2ff';}}
        onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.borderColor='#cbd5e1';(e.currentTarget as HTMLElement).style.background='white';}}
        onClick={handlePdfUpload}>
        <div style={{ width:42, height:42, borderRadius:12, background:'#eef2ff', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}><Upload size={18} style={{ color:'#4f46e5' }} /></div>
        <div style={{ flex:1 }}>
          <p style={{ fontSize:14, fontWeight:600, color:'#0f172a', margin:0 }}>Upload PDFs to Knowledge Base</p>
          <p style={{ fontSize:12, color:'#64748b', margin:'2px 0 0' }}>PDFs are parsed, chunked, and embedded into ChromaDB automatically</p>
        </div>
        <button style={{ background:'#eef2ff', color:'#4f46e5', border:'1px solid #c7d2fe', borderRadius:9, padding:'8px 16px', fontSize:13, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:6 }}>
          <Upload size={13} /> Upload PDF
        </button>
      </div>

      <div style={{ display:'flex', gap:8, marginBottom:14, flexWrap:'wrap' }}>
        {CATEGORIES.map(c=>(
          <button key={c} onClick={()=>setCategory(c)}
            style={{ padding:'6px 14px', borderRadius:20, fontSize:12, fontWeight:600, border:'none', cursor:'pointer', background:category===c?'#2563eb':'#f1f5f9', color:category===c?'white':'#64748b', transition:'all .15s' }}>
            {c}
          </button>
        ))}
      </div>
      <div style={{ display:'flex', alignItems:'center', gap:8, background:'white', border:'1.5px solid #e2e8f0', borderRadius:10, padding:'9px 14px', marginBottom:18 }}>
        <Search size={15} style={{ color:'#94a3b8', flexShrink:0 }} />
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search articles…"
          style={{ flex:1, background:'transparent', border:'none', outline:'none', fontSize:14, color:'#0f172a' }} />
      </div>

      <div style={{ background:'white', border:'1px solid #e2e8f0', borderRadius:16, overflow:'hidden' }}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 110px 80px 70px 90px 80px', gap:8, padding:'10px 18px', background:'#f8fafc', borderBottom:'1px solid #e2e8f0' }}>
          {['Title','Category','Views','Helpful','Created','Actions'].map(h=>(
            <span key={h} style={{ fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.06em' }}>{h}</span>
          ))}
        </div>
        {filtered.map(article=>{
          const tags = article.tags || [];
          return (
            <div key={article.id} style={{ display:'grid', gridTemplateColumns:'1fr 110px 80px 70px 90px 80px', gap:8, padding:'13px 18px', borderBottom:'1px solid #f1f5f9', alignItems:'center' }}
              onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#f8fafc'}
              onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='white'}>
              <div>
                <p style={{ fontSize:13, fontWeight:600, color:'#0f172a', margin:'0 0 3px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{article.title}</p>
                <div style={{ display:'flex', gap:4 }}>
                  {tags.slice(0,2).map(tag=><span key={tag} style={{ fontSize:10, background:'#f1f5f9', color:'#64748b', padding:'1px 6px', borderRadius:20 }}>#{tag}</span>)}
                </div>
              </div>
              <span style={{ fontSize:11, fontWeight:600, padding:'3px 8px', borderRadius:20, background:'#eff6ff', color:'#2563eb', border:'1px solid #bfdbfe', display:'inline-block' }}>{article.category}</span>
              <span style={{ fontSize:13, color:'#374151', display:'flex', alignItems:'center', gap:4 }}><Eye size={12} style={{ color:'#94a3b8' }} /> {article.views.toLocaleString()}</span>
              <span style={{ fontSize:13, color:'#374151', display:'flex', alignItems:'center', gap:4 }}><ThumbsUp size={12} style={{ color:'#94a3b8' }} /> {article.helpful_votes}</span>
              <span style={{ fontSize:12, color:'#94a3b8' }}>{new Date(article.created_at).toLocaleDateString()}</span>
              <div style={{ display:'flex', gap:6 }}>
                <button style={{ width:30, height:30, borderRadius:8, border:'1px solid #e2e8f0', background:'white', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#64748b' }}
                  onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.borderColor='#4f46e5';(e.currentTarget as HTMLElement).style.color='#4f46e5';}}
                  onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.borderColor='#e2e8f0';(e.currentTarget as HTMLElement).style.color='#64748b';}}>
                  <Edit2 size={13} />
                </button>
                <button onClick={()=>handleDelete(article.id)}
                  style={{ width:30, height:30, borderRadius:8, border:'1px solid #fecaca', background:'#fef2f2', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#dc2626' }}
                  onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#fee2e2'}
                  onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='#fef2f2'}>
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          );
        })}
        {filtered.length===0 && (
          <div style={{ textAlign:'center', padding:'48px', color:'#94a3b8' }}>
            <Database size={32} style={{ margin:'0 auto 10px', opacity:0.4 }} />
            <p style={{ margin:0 }}>No articles found</p>
          </div>
        )}
      </div>
    </div>
  );
}