import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const DISTRICTS = ['All','Chennai','Coimbatore','Madurai','Salem','Tiruchirappalli','Tirunelveli','Erode','Vellore','Thoothukudi','Dindigul','Thanjavur','Ranipet','Kanchipuram','Namakkal','Cuddalore','Krishnagiri','Villupuram','Pudukottai'];
const FORMATS = ['All', 'Blitz', 'Rapid', 'Classical'];

function getEligibility(age, t) {
  if (!age) return null;
  const a = parseInt(age);
  if (a < t.minAge || a > t.maxAge) return false;
  return true;
}

function EligBadge({ elig, t }) {
  if (elig === null) return null;
  if (elig) return <span style={{ fontSize:11, padding:'2px 9px', borderRadius:99, background:'#EAF3DE', color:'#27500A', border:'0.5px solid #97C459' }}>✓ Eligible</span>;
  return <span style={{ fontSize:11, padding:'2px 9px', borderRadius:99, background:'#FCEBEB', color:'#791F1F', border:'0.5px solid #F09595' }}>✗ {(t.ageCategory||'').toUpperCase()}</span>;
}

function TournamentCard({ t, user, selected, onSelect, showSource }) {
  const elig = user ? getEligibility(user.age, t) : null;
  const inDist = new Set(user?.districts || []).has(t.district);
  const fmtColors = { Blitz:['#FAEEDA','#633806'], Rapid:['#EEEDFE','#3C3489'], Classical:['#E1F5EE','#085041'] };
  const [fbg,ffg] = fmtColors[t.format] || ['#F1EFE8','#444'];
  const isSelected = selected?._id === t._id || selected?.name === t.name;

  return (
    <div onClick={() => onSelect(isSelected ? null : t)} className="card"
      style={{ cursor:'pointer', border: inDist?'1.5px solid #7F77DD':'0.5px solid #D3D1C7', opacity:elig===false?0.6:1 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:8 }}>
        <div style={{ display:'flex', gap:5, flexWrap:'wrap' }}>
          {inDist && <span style={{ fontSize:10, padding:'1px 8px', borderRadius:99, background:'#EEEDFE', color:'#534AB7', border:'0.5px solid #AFA9EC' }}>Your district</span>}
          {t.format && <span style={{ fontSize:10, padding:'1px 8px', borderRadius:99, background:fbg, color:ffg }}>{t.format}</span>}
          {t.ageCategory && <span style={{ fontSize:10, padding:'1px 8px', borderRadius:99, background:'#F1EFE8', color:'#888780' }}>{t.ageCategory.toUpperCase()}</span>}
          {t.fidesRated && <span style={{ fontSize:10, padding:'1px 8px', borderRadius:99, background:'#FAEEDA', color:'#633806' }}>FIDE Rated</span>}
          {showSource && t.source && <span style={{ fontSize:10, padding:'1px 8px', borderRadius:99, background:'#E8F4FF', color:'#1a5c8a', border:'0.5px solid #90CAF9' }}>🌐 Live</span>}
        </div>
        <EligBadge elig={elig} t={t} />
      </div>
      <h3 style={{ fontSize:15, fontWeight:600, color:'#1A1A18', marginBottom:8, fontFamily:'Crimson Pro, serif' }}>{t.name}</h3>
      <div style={{ display:'flex', flexDirection:'column', gap:4, fontSize:13, color:'#888780' }}>
        {t.date && <span>📅 {new Date(t.date).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</span>}
        {(t.venue || t.district) && <span>📍 {[t.venue, t.district].filter(Boolean).join(', ')}</span>}
        {(t.prize || t.entryFee) && <span>🏆 {t.prize || '—'} · Entry: {t.entryFee || 'TBA'}</span>}
      </div>

      {isSelected && (
        <div style={{ marginTop:14, paddingTop:14, borderTop:'0.5px solid #D3D1C7' }}>
          {t.description && <p style={{ fontSize:13, color:'#5F5E5A', lineHeight:1.6, marginBottom:12 }}>{t.description}</p>}
          {(t.rules||[]).length > 0 && <>
            <p style={{ fontSize:12, fontWeight:600, color:'#26215C', marginBottom:8 }}>Tournament Rules</p>
            <ul style={{ paddingLeft:16, fontSize:12, color:'#444', lineHeight:1.9, margin:0 }}>
              {t.rules.map((r,i) => <li key={i}>{r}</li>)}
            </ul>
          </>}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginTop:12 }}>
            {[['Organizer',t.organizer],['Rounds',t.rounds],['Entry',t.entryFee],['Format',t.format]].filter(([,v])=>v).map(([k,v]) => (
              <div key={k} style={{ background:'#F1EFE8', borderRadius:8, padding:'8px 10px' }}>
                <p style={{ margin:0, fontSize:10, color:'#888780' }}>{k}</p>
                <p style={{ margin:0, fontSize:12, fontWeight:500 }}>{v}</p>
              </div>
            ))}
          </div>
          {t.registrationLink && (
            <a href={t.registrationLink} target="_blank" rel="noopener noreferrer"
              style={{ display:'block', marginTop:12, padding:'9px', borderRadius:9, background:'#EAF3DE', color:'#27500A', textAlign:'center', fontSize:13, fontWeight:600, textDecoration:'none', border:'0.5px solid #97C459' }}>
              📝 Register / More Info →
            </a>
          )}
          {t.source && (
            <a href={t.source} target="_blank" rel="noopener noreferrer"
              style={{ display:'block', marginTop:8, padding:'9px', borderRadius:9, background:'#E8F4FF', color:'#1a5c8a', textAlign:'center', fontSize:12, textDecoration:'none', border:'0.5px solid #90CAF9' }}>
              🌐 Source: {new URL(t.source).hostname}
            </a>
          )}
          <Link to="/play" className="btn btn-primary" style={{ display:'flex', marginTop:10, justifyContent:'center', fontSize:13 }}>
            ♟ Practice for this tournament
          </Link>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();
  const [tab, setTab] = useState('local'); // 'local' | 'web'

  // Local DB state
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [seeding, setSeeding] = useState(false);

  // Web search state
  const [webResults, setWebResults] = useState([]);
  const [webLoading, setWebLoading] = useState(false);
  const [webError, setWebError] = useState('');
  const [webSearched, setWebSearched] = useState(false);

  // Shared filters
  const [district, setDistrict] = useState('All');
  const [format, setFormat] = useState('All');
  const [eligOnly, setEligOnly] = useState(false);
  const [selected, setSelected] = useState(null);
  const [customQuery, setCustomQuery] = useState('');

  // Load local tournaments
  const fetchTournaments = useCallback(() => {
    setLoading(true); setFetchError('');
    axios.get('/api/tournaments')
      .then(r => { setTournaments(r.data); setLoading(false); })
      .catch(err => {
        setFetchError(err.response?.data?.message || 'Could not connect to server. Is the backend running on port 5000?');
        setLoading(false);
      });
  }, []);

  useEffect(() => { fetchTournaments(); }, [fetchTournaments]);

  const seed = async () => {
    setSeeding(true);
    try { await axios.post('/api/tournaments/seed'); await fetchTournaments(); }
    catch { setFetchError('Seeding failed. Make sure backend is running.'); setLoading(false); }
    setSeeding(false);
  };

  // Web search tournaments via Claude AI
  const searchWeb = async () => {
    setWebLoading(true); setWebError(''); setWebResults([]); setWebSearched(true);
    try {
      const params = new URLSearchParams();
      if (district !== 'All') params.set('district', district);
      if (format !== 'All') params.set('format', format);
      if (customQuery.trim()) params.set('query', customQuery.trim());
      const { data } = await axios.get(`/api/websearch/tournaments?${params}`);
      setWebResults(data.tournaments || []);
      if ((data.tournaments || []).length === 0) {
        setWebError('No upcoming tournaments found on the web right now. Try different filters or check back later.');
      }
    } catch (err) {
      setWebError(err.response?.data?.message || 'Web search failed. Make sure your Anthropic API key is set correctly in .env');
    }
    setWebLoading(false);
  };

  const filterLocal = (list) => list.filter(t => {
    if (district !== 'All' && t.district !== district) return false;
    if (format !== 'All' && t.format !== format) return false;
    if (eligOnly && user && getEligibility(user.age, t) === false) return false;
    return true;
  });

  const filtered = filterLocal(tournaments);
  const userDistricts = new Set(user?.districts || []);

  return (
    <div style={{ maxWidth:1100, margin:'0 auto', padding:'28px 20px' }}>

      {/* Header */}
      <div style={{ marginBottom:20 }}>
        <h1 style={{ fontSize:30, color:'#26215C', marginBottom:4, fontFamily:'Crimson Pro, serif' }}>Chess Tournaments in Tamil Nadu</h1>
        <p style={{ color:'#888780', fontSize:13, margin:0 }}>
          {user ? `Personalized for age ${user.age} · ${(user.districts||[]).length} districts watched` : 'Sign up for personalized alerts and eligibility checking.'}
        </p>
      </div>

      {/* User banner */}
      {user && (
        <div style={{ background:'#EEEDFE', borderRadius:12, padding:'12px 18px', marginBottom:18, display:'flex', alignItems:'center', gap:14, flexWrap:'wrap' }}>
          <div style={{ flex:1 }}>
            <p style={{ margin:0, fontSize:14, fontWeight:600, color:'#26215C' }}>{user.name}</p>
            <p style={{ margin:0, fontSize:12, color:'#534AB7' }}>
              Watching: {(user.districts||[]).slice(0,3).join(', ')}{(user.districts||[]).length>3?` +${user.districts.length-3} more`:''}
              {(user.districts||[]).length===0?' No districts — update profile':''}
            </p>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ textAlign:'center' }}>
              <p style={{ margin:0, fontSize:10, color:'#534AB7' }}>YOUR AGE</p>
              <p style={{ margin:0, fontSize:24, fontWeight:700, color:'#26215C' }}>{user.age}</p>
            </div>
            <div style={{ background:'#fff', borderRadius:10, padding:'7px 12px', textAlign:'center', border:'0.5px solid #AFA9EC' }}>
              <p style={{ margin:0, fontSize:10, color:'#534AB7' }}>ELIGIBLE</p>
              <p style={{ margin:0, fontSize:20, fontWeight:700, color:'#26215C' }}>{tournaments.filter(t=>getEligibility(user.age,t)===true).length}</p>
              <p style={{ margin:0, fontSize:9, color:'#534AB7' }}>tournaments</p>
            </div>
            <Link to="/profile" className="btn btn-ghost" style={{ fontSize:12 }}>Edit profile</Link>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display:'flex', gap:0, marginBottom:18, background:'#F1EFE8', borderRadius:12, padding:4, width:'fit-content' }}>
        {[['local','📋 My Database'],['web','🌐 Search Web Live']].map(([t,l]) => (
          <button key={t} onClick={()=>setTab(t)} style={{
            padding:'8px 18px', borderRadius:9, border:'none', cursor:'pointer', fontSize:13, fontWeight:600,
            background:tab===t?'#fff':'transparent',
            color:tab===t?'#26215C':'#888780',
            boxShadow:tab===t?'0 1px 4px rgba(0,0,0,0.08)':'none',
            transition:'all 0.15s',
          }}>{l}</button>
        ))}
      </div>

      {/* Filters — shared between tabs */}
      <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:16, alignItems:'center' }}>
        <select value={district} onChange={e=>{setDistrict(e.target.value);setWebSearched(false);}}
          style={{ padding:'7px 12px', borderRadius:99, border:'0.5px solid #D3D1C7', background:'#F1EFE8', fontSize:13, color:'#1A1A18' }}>
          {DISTRICTS.map(d=><option key={d}>{d}</option>)}
        </select>
        {FORMATS.map(f=>(
          <button key={f} onClick={()=>{setFormat(f);setWebSearched(false);}} style={{
            padding:'6px 14px', borderRadius:99, border:'0.5px solid', fontSize:12, fontWeight:500, cursor:'pointer',
            background:format===f?'#EEEDFE':'#F1EFE8', color:format===f?'#3C3489':'#888780',
            borderColor:format===f?'#AFA9EC':'#D3D1C7',
          }}>{f}</button>
        ))}
        {user && (
          <button onClick={()=>setEligOnly(e=>!e)} style={{
            padding:'6px 14px', borderRadius:99, border:'0.5px solid', fontSize:12, fontWeight:500, cursor:'pointer',
            background:eligOnly?'#EAF3DE':'#F1EFE8', color:eligOnly?'#27500A':'#888780',
            borderColor:eligOnly?'#97C459':'#D3D1C7',
          }}>{eligOnly?'✓ ':''}Eligible only</button>
        )}
        <span style={{ marginLeft:'auto', fontSize:12, color:'#888780' }}>
          {tab==='local' ? `${filtered.length} tournament${filtered.length!==1?'s':''}` : `${webResults.length} found`}
        </span>
      </div>

      {/* ── LOCAL TAB ── */}
      {tab === 'local' && (
        <>
          <div style={{ display:'flex', gap:10, marginBottom:16, flexWrap:'wrap', alignItems:'center' }}>
            <button onClick={seed} disabled={seeding} className="btn btn-ghost" style={{ fontSize:12 }}>
              {seeding?'⏳ Loading...':'🌱 Load sample data'}
            </button>
            {tournaments.length>0 && <span style={{ fontSize:12, color:'#888780' }}>{tournaments.length} in database</span>}
          </div>

          {fetchError && (
            <div style={{ background:'#FCEBEB', border:'0.5px solid #F09595', borderRadius:12, padding:'14px 18px', marginBottom:20 }}>
              <p style={{ margin:0, fontSize:14, color:'#791F1F', fontWeight:600 }}>❌ Could not load tournaments</p>
              <p style={{ margin:'4px 0 8px', fontSize:13, color:'#791F1F' }}>{fetchError}</p>
              <button onClick={fetchTournaments} style={{ fontSize:12, padding:'6px 14px', borderRadius:8, border:'0.5px solid #F09595', background:'#fff', color:'#791F1F', cursor:'pointer' }}>Try again</button>
            </div>
          )}

          {loading ? (
            <div style={{ textAlign:'center', padding:60, color:'#888780' }}>
              <p style={{ fontSize:32, margin:'0 0 12px' }}>♟</p>
              <p style={{ fontSize:14 }}>Loading tournaments...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign:'center', padding:60, color:'#888780' }}>
              <p style={{ fontSize:40, margin:'0 0 12px' }}>♟</p>
              <p style={{ fontSize:15, fontWeight:600, color:'#26215C' }}>No tournaments found</p>
              {tournaments.length === 0 ? (
                <>
                  <p style={{ fontSize:13 }}>Click "Load sample data" above, or switch to <strong>🌐 Search Web Live</strong> to find real tournaments!</p>
                  <button onClick={()=>setTab('web')} style={{ marginTop:12, padding:'9px 20px', borderRadius:9, background:'#534AB7', color:'#fff', border:'none', cursor:'pointer', fontSize:13, fontWeight:600 }}>
                    🌐 Search Web for Real Tournaments
                  </button>
                </>
              ) : <p style={{ fontSize:13 }}>Try changing your filters.</p>}
            </div>
          ) : (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(320px, 1fr))', gap:14 }}>
              {filtered.map(t => (
                <TournamentCard key={t._id} t={t} user={user} selected={selected} onSelect={setSelected} showSource={false} />
              ))}
            </div>
          )}
        </>
      )}

      {/* ── WEB SEARCH TAB ── */}
      {tab === 'web' && (
        <>
          {/* Search bar */}
          <div style={{ background:'#fff', border:'1.5px solid #534AB7', borderRadius:14, padding:'16px 18px', marginBottom:18 }}>
            <p style={{ margin:'0 0 10px', fontSize:14, fontWeight:600, color:'#26215C', fontFamily:'Crimson Pro, serif' }}>
              🔍 Search real tournaments from ChessBase India, Tamil Nadu Chess, Chess-Results & more
            </p>
            <div style={{ display:'flex', gap:10 }}>
              <input
                value={customQuery}
                onChange={e=>setCustomQuery(e.target.value)}
                onKeyDown={e=>e.key==='Enter'&&searchWeb()}
                placeholder="e.g. FIDE rated, Under-13, rapid open..."
                style={{ flex:1, padding:'9px 14px', borderRadius:9, border:'0.5px solid #D3D1C7', fontSize:13, background:'#F9F8F5', color:'#1A1A18' }}
              />
              <button onClick={searchWeb} disabled={webLoading} style={{
                padding:'9px 20px', borderRadius:9, border:'none', cursor:'pointer', fontSize:13, fontWeight:600,
                background:webLoading?'#AFA9EC':'#534AB7', color:'#EEEDFE',
              }}>
                {webLoading ? '🔄 Searching...' : '🌐 Search'}
              </button>
            </div>
            <p style={{ margin:'8px 0 0', fontSize:11, color:'#888780' }}>
              ⚡ Uses Claude AI + live web search · Filters above (district, format) apply to the search
            </p>
          </div>

          {/* Loading state */}
          {webLoading && (
            <div style={{ textAlign:'center', padding:60 }}>
              <div style={{ fontSize:32, marginBottom:12, animation:'spin 2s linear infinite', display:'inline-block' }}>♟</div>
              <p style={{ fontSize:14, color:'#534AB7', fontWeight:600 }}>Searching ChessBase India, TNSCA, Chess-Results...</p>
              <p style={{ fontSize:12, color:'#888780' }}>Claude AI is browsing the web for upcoming tournaments</p>
            </div>
          )}

          {/* Error */}
          {webError && !webLoading && (
            <div style={{ background:'#FCEBEB', border:'0.5px solid #F09595', borderRadius:12, padding:'14px 18px', marginBottom:20 }}>
              <p style={{ margin:0, fontSize:14, color:'#791F1F', fontWeight:600 }}>⚠️ {webError}</p>
              {webError.includes('API key') && (
                <p style={{ margin:'6px 0 0', fontSize:12, color:'#791F1F' }}>
                  Make sure ANTHROPIC_API_KEY in your .env starts with <code>sk-ant-</code>
                </p>
              )}
            </div>
          )}

          {/* Results */}
          {!webLoading && webResults.length > 0 && (
            <>
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:14 }}>
                <span style={{ fontSize:13, color:'#27500A', fontWeight:600, background:'#EAF3DE', padding:'4px 12px', borderRadius:99, border:'0.5px solid #97C459' }}>
                  ✅ {webResults.length} tournaments found live
                </span>
                <span style={{ fontSize:12, color:'#888780' }}>Click any card for details & registration link</span>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(320px, 1fr))', gap:14 }}>
                {webResults.map((t,i) => (
                  <TournamentCard key={i} t={t} user={user} selected={selected} onSelect={setSelected} showSource={true} />
                ))}
              </div>
            </>
          )}

          {/* Not yet searched */}
          {!webSearched && !webLoading && (
            <div style={{ textAlign:'center', padding:'40px 20px', color:'#888780' }}>
              <p style={{ fontSize:40, margin:'0 0 12px' }}>🌐</p>
              <p style={{ fontSize:15, fontWeight:600, color:'#26215C' }}>Find Real Tournaments Live</p>
              <p style={{ fontSize:13, maxWidth:400, margin:'0 auto 20px' }}>
                Click <strong>Search</strong> above to find upcoming Tamil Nadu chess tournaments from ChessBase India, TNSCA, Chess-Results, and more — updated in real time.
              </p>
              <button onClick={searchWeb} style={{ padding:'11px 28px', borderRadius:10, background:'#534AB7', color:'#EEEDFE', border:'none', cursor:'pointer', fontSize:14, fontWeight:600 }}>
                🌐 Search Now
              </button>
            </div>
          )}
        </>
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
