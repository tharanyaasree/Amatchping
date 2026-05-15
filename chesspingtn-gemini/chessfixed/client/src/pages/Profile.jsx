import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const DISTRICTS = ['Chennai','Coimbatore','Madurai','Salem','Tiruchirappalli','Tirunelveli','Erode','Vellore','Thoothukudi','Dindigul','Thanjavur','Ranipet','Kanchipuram','Namakkal','Cuddalore','Krishnagiri','Villupuram','Pudukottai'];

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name:user?.name||'', age:user?.age||'', districts:user?.districts||[], alertFrequency:user?.alertFrequency||'instant', alertsEnabled:user?.alertsEnabled??true });
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testLoading, setTestLoading] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const up = (k,v) => setForm(f=>({...f,[k]:v}));
  const toggleDistrict = d => up('districts', form.districts.includes(d) ? form.districts.filter(x=>x!==d) : [...form.districts,d]);

  useEffect(() => {
    axios.get('/api/alerts/history')
      .then(r => setHistory(r.data))
      .catch(() => {})
      .finally(() => setHistoryLoading(false));
  }, [testResult]);

  const getEligible = () => {
    const a = parseInt(form.age); if (isNaN(a)) return [];
    const c = [];
    if(a<=7)c.push('Under 7'); if(a<=9)c.push('Under 9'); if(a<=11)c.push('Under 11');
    if(a<=13)c.push('Under 13'); if(a<=15)c.push('Under 15'); if(a<=17)c.push('Under 17');
    if(a<=19)c.push('Under 19'); if(a<=25)c.push('Under 25'); if(a>=50)c.push('Senior 50+');
    c.push('Open'); return c;
  };

  const save = async () => {
    setSaving(true);
    await updateUser(form);
    setSaved(true); setTimeout(()=>setSaved(false),2500); setSaving(false);
  };

  const sendTest = async () => {
    setTestLoading(true); setTestResult(null);
    try {
      const { data } = await axios.post('/api/alerts/test');
      setTestResult({ ok: data.success, msg: data.message });
    } catch(e) {
      setTestResult({ ok: false, msg: e.response?.data?.message || 'Failed. Check your .env EMAIL settings.' });
    }
    setTestLoading(false);
  };

  if (!user) { nav('/login'); return null; }

  const S = { // inline styles reused
    label: { fontSize:12, color:'#888780', display:'block', marginBottom:5 },
    input: { width:'100%', padding:'9px 12px', borderRadius:9, border:'0.5px solid #D3D1C7', fontSize:13, background:'#F9F8F5', color:'#1A1A18' },
    card: { background:'#fff', border:'0.5px solid #D3D1C7', borderRadius:14, padding:'20px 22px', marginBottom:16 },
  };

  return (
    <div style={{ maxWidth:680, margin:'0 auto', padding:'32px 20px' }}>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:28 }}>
        <div style={{ width:50, height:50, borderRadius:'50%', background:'#534AB7', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, color:'#EEEDFE', fontWeight:700 }}>
          {user.name[0].toUpperCase()}
        </div>
        <div>
          <h1 style={{ fontSize:22, color:'#26215C', margin:0 }}>{user.name}</h1>
          <p style={{ margin:0, fontSize:13, color:'#888780' }}>{user.email}</p>
        </div>
        <button onClick={()=>{logout();nav('/');}} style={{ marginLeft:'auto', padding:'7px 14px', borderRadius:8, border:'0.5px solid #D3D1C7', background:'#fff', fontSize:12, cursor:'pointer' }}>Sign out</button>
      </div>

      {/* ── EMAIL ALERTS — MAIN FEATURE ── */}
      <div style={{ ...S.card, border:'2px solid #534AB7' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16 }}>
          <span style={{ fontSize:24 }}>🔔</span>
          <div style={{ flex:1 }}>
            <p style={{ margin:0, fontSize:16, fontWeight:700, color:'#26215C', fontFamily:'Crimson Pro,serif' }}>Email Tournament Alerts</p>
            <p style={{ margin:0, fontSize:12, color:'#534AB7' }}>Get emailed the moment a tournament is announced in your districts</p>
          </div>
          {/* Toggle switch */}
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
            <button onClick={()=>up('alertsEnabled',!form.alertsEnabled)} style={{
              width:48, height:26, borderRadius:99, border:'none', cursor:'pointer', position:'relative',
              background: form.alertsEnabled ? '#534AB7' : '#D3D1C7', transition:'background 0.2s',
            }}>
              <div style={{ position:'absolute', top:3, left:form.alertsEnabled?22:2, width:20, height:20, borderRadius:'50%', background:'#fff', transition:'left 0.2s', boxShadow:'0 1px 4px rgba(0,0,0,0.2)' }} />
            </button>
            <span style={{ fontSize:10, color: form.alertsEnabled?'#27500A':'#888780', fontWeight:600 }}>{form.alertsEnabled?'ON':'OFF'}</span>
          </div>
        </div>

        {/* Alert frequency */}
        <div style={{ marginBottom:14 }}>
          <label style={S.label}>How often should we email you?</label>
          <div style={{ display:'flex', gap:8 }}>
            {[['instant','⚡ Instant','As soon as announced'],['daily','🌅 Daily','Morning digest at 8am'],['weekly','📅 Weekly','Every Monday']].map(([v,l,d])=>(
              <button key={v} onClick={()=>up('alertFrequency',v)} style={{
                flex:1, padding:'9px 6px', borderRadius:10, cursor:'pointer', textAlign:'center',
                border:`1.5px solid ${form.alertFrequency===v?'#534AB7':'#D3D1C7'}`,
                background:form.alertFrequency===v?'#EEEDFE':'#F9F8F5',
              }}>
                <p style={{ margin:0, fontSize:13, fontWeight:600, color:form.alertFrequency===v?'#26215C':'#888780' }}>{l}</p>
                <p style={{ margin:0, fontSize:10, color:'#888780' }}>{d}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Test alert button */}
        <button onClick={sendTest} disabled={testLoading || !form.alertsEnabled} style={{
          width:'100%', padding:'11px', borderRadius:10, border:'none', cursor:'pointer', fontSize:14, fontWeight:600,
          background: form.alertsEnabled ? (testLoading?'#AFA9EC':'#534AB7') : '#D3D1C7',
          color: form.alertsEnabled ? '#EEEDFE' : '#fff',
          marginBottom: testResult ? 10 : 0,
        }}>
          {testLoading ? '📨 Sending test email...' : '📧 Send test alert to my email now'}
        </button>

        {testResult && (
          <div style={{ padding:'12px 14px', borderRadius:10, background:testResult.ok?'#EAF3DE':'#FCEBEB', border:`0.5px solid ${testResult.ok?'#97C459':'#F09595'}` }}>
            <p style={{ margin:0, fontSize:13, color:testResult.ok?'#27500A':'#791F1F', fontWeight:500 }}>
              {testResult.ok ? '✅ ' : '❌ '}{testResult.msg}
            </p>
            {!testResult.ok && (
              <p style={{ margin:'6px 0 0', fontSize:12, color:'#791F1F' }}>
                Make sure EMAIL_USER and EMAIL_PASS are set correctly in your .env file. See README for Gmail App Password setup.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Profile settings */}
      <div style={S.card}>
        <p style={{ fontSize:15, fontWeight:600, color:'#26215C', marginBottom:16, fontFamily:'Crimson Pro,serif' }}>Your profile</p>

        <div style={{ marginBottom:14 }}>
          <label style={S.label}>Full name</label>
          <input value={form.name} onChange={e=>up('name',e.target.value)} style={S.input} />
        </div>

        <div style={{ marginBottom:16 }}>
          <label style={S.label}>Your age <span style={{ color:'#534AB7' }}>— determines which tournaments you're eligible for</span></label>
          <input type="number" min={4} max={90} value={form.age} onChange={e=>up('age',e.target.value)}
            style={{ ...S.input, width:100, fontSize:22, fontWeight:700, color:'#26215C', textAlign:'center' }} />
          {getEligible().length > 0 && (
            <div style={{ marginTop:10 }}>
              <p style={{ fontSize:11, color:'#888780', marginBottom:6 }}>At age {form.age} you qualify for:</p>
              <div style={{ display:'flex', flexWrap:'wrap', gap:5 }}>
                {getEligible().map(c=><span key={c} style={{ fontSize:12, padding:'3px 10px', borderRadius:99, background:'#EAF3DE', color:'#27500A', border:'0.5px solid #97C459' }}>{c}</span>)}
              </div>
            </div>
          )}
        </div>

        <div style={{ marginBottom:16 }}>
          <label style={S.label}>Districts to watch ({form.districts.length} selected) — alerts fire only for these</label>
          <div style={{ display:'flex', flexWrap:'wrap', gap:6, maxHeight:180, overflowY:'auto', padding:'4px 0' }}>
            {DISTRICTS.map(d=>(
              <span key={d} onClick={()=>toggleDistrict(d)} style={{
                fontSize:12, padding:'5px 12px', borderRadius:99, cursor:'pointer', userSelect:'none',
                background:form.districts.includes(d)?'#EEEDFE':'#F1EFE8',
                color:form.districts.includes(d)?'#3C3489':'#5F5E5A',
                border:form.districts.includes(d)?'0.5px solid #AFA9EC':'0.5px solid #D3D1C7',
                fontWeight:form.districts.includes(d)?500:400,
              }}>{d}</span>
            ))}
          </div>
        </div>

        <button onClick={save} disabled={saving} style={{
          width:'100%', padding:'11px', borderRadius:10, border:'none', cursor:'pointer', fontSize:14, fontWeight:600,
          background:saved?'#1D9E75':'#534AB7', color:saved?'#fff':'#EEEDFE', transition:'background 0.3s',
        }}>
          {saved ? '✓ Saved successfully!' : saving ? 'Saving...' : 'Save changes'}
        </button>
      </div>

      {/* Alert history */}
      <div style={S.card}>
        <p style={{ fontSize:15, fontWeight:600, color:'#26215C', marginBottom:14, fontFamily:'Crimson Pro,serif' }}>📬 Alert history</p>
        {historyLoading ? (
          <p style={{ color:'#888780', fontSize:13 }}>Loading history...</p>
        ) : history.length === 0 ? (
          <div style={{ textAlign:'center', padding:'20px 0', color:'#888780' }}>
            <p style={{ fontSize:24, margin:'0 0 8px' }}>📭</p>
            <p style={{ fontSize:13, margin:0 }}>No alerts sent yet. Click "Send test alert" above to try!</p>
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {history.map((log,i) => (
              <div key={i} style={{ display:'flex', alignItems:'flex-start', gap:12, padding:'10px 14px', borderRadius:10, background:log.status==='sent'?'#F5F3FF':'#FCEBEB', border:`0.5px solid ${log.status==='sent'?'#AFA9EC':'#F09595'}` }}>
                <span style={{ fontSize:18, marginTop:1 }}>{log.status==='sent'?'✅':'❌'}</span>
                <div style={{ flex:1 }}>
                  <p style={{ margin:0, fontSize:13, fontWeight:500, color:'#26215C' }}>{log.subject}</p>
                  <p style={{ margin:'3px 0 0', fontSize:11, color:'#888780' }}>
                    {new Date(log.sentAt).toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})}
                    {log.tournaments?.length ? ` · ${log.tournaments.length} tournament${log.tournaments.length>1?'s':''}` : ''}
                  </p>
                  {log.status==='failed' && <p style={{ margin:'3px 0 0', fontSize:11, color:'#791F1F' }}>{log.error}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
