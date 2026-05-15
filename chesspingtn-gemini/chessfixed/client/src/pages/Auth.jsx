import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DISTRICTS = ['Chennai','Coimbatore','Madurai','Salem','Tiruchirappalli','Tirunelveli','Erode','Vellore','Thoothukudi','Dindigul','Thanjavur','Ranipet','Kanchipuram','Namakkal','Cuddalore','Krishnagiri','Villupuram','Pudukottai'];

export function Login() {
  const [form, setForm] = useState({ email:'', password:'' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();

  const submit = async () => {
    if (!form.email || !form.password) { setError('Please fill in all fields.'); return; }
    setLoading(true); setError('');
    try { await login(form.email.trim().toLowerCase(), form.password); nav('/'); }
    catch (e) { setError(e.response?.data?.message || 'Login failed. Check your email and password.'); }
    setLoading(false);
  };

  return (
    <div style={{ minHeight:'80vh', display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
      <div style={{ width:'100%', maxWidth:400 }}>
        <div style={{ textAlign:'center', marginBottom:28 }}>
          <div style={{ fontSize:40, marginBottom:8 }}>♟</div>
          <h1 style={{ fontSize:26, color:'#26215C', fontFamily:'Crimson Pro, serif' }}>Welcome back</h1>
          <p style={{ color:'#888780', fontSize:13 }}>Sign in to ChessPing TN</p>
        </div>
        <div className="card">
          {error && <div style={{ background:'#FCEBEB', color:'#791F1F', padding:'10px 12px', borderRadius:8, fontSize:13, marginBottom:14 }}>❌ {error}</div>}
          {[['Email','email','email','you@gmail.com'],['Password','password','password','••••••••']].map(([l,k,t,p]) => (
            <div key={k} style={{ marginBottom:14 }}>
              <label style={{ fontSize:12, color:'#888780', display:'block', marginBottom:5 }}>{l}</label>
              <input type={t} value={form[k]} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))}
                onKeyDown={e=>e.key==='Enter'&&submit()} placeholder={p}
                style={{ width:'100%', padding:'9px 12px', borderRadius:9, border:'0.5px solid #D3D1C7', fontSize:13, background:'#F9F8F5', color:'#1A1A18', boxSizing:'border-box' }} />
            </div>
          ))}
          <button onClick={submit} disabled={loading} className="btn btn-primary"
            style={{ width:'100%', justifyContent:'center', fontSize:14, padding:11, marginTop:4 }}>
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
          <p style={{ textAlign:'center', fontSize:13, color:'#888780', marginTop:14 }}>
            No account? <Link to="/register" style={{ color:'#534AB7', fontWeight:500 }}>Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export function Register() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name:'', email:'', password:'', age:'', districts:[], alertFrequency:'instant' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const nav = useNavigate();
  const up = (k,v) => setForm(f=>({...f,[k]:v}));
  const toggleDistrict = d => up('districts', form.districts.includes(d) ? form.districts.filter(x=>x!==d) : [...form.districts,d]);

  const getEligible = () => {
    const a = parseInt(form.age); if(isNaN(a)) return [];
    const c=[];
    if(a<=7)c.push('Under 7'); if(a<=9)c.push('Under 9'); if(a<=11)c.push('Under 11');
    if(a<=13)c.push('Under 13'); if(a<=15)c.push('Under 15'); if(a<=17)c.push('Under 17');
    if(a<=19)c.push('Under 19'); if(a<=25)c.push('Under 25'); if(a>=50)c.push('Senior 50+');
    c.push('Open'); return c;
  };

  const goToStep2 = () => {
    setError('');
    if (!form.name.trim()) { setError('Please enter your full name.'); return; }
    if (!form.email.trim() || !form.email.includes('@')) { setError('Please enter a valid email.'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    if (!form.age || isNaN(parseInt(form.age))) { setError('Please enter your age.'); return; }
    setStep(2);
  };

  const submit = async () => {
    setError('');
    if (form.districts.length === 0) { setError('Please select at least one district.'); return; }
    setLoading(true);
    try {
      // FIXED: send exactly what server expects, no 'formats' with 'All'
      const payload = {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        age: parseInt(form.age),
        districts: form.districts,
        formats: ['Blitz', 'Rapid', 'Classical'], // send valid formats
        alertFrequency: form.alertFrequency,
      };
      await register(payload);
      nav('/');
    } catch (e) {
      const msg = e.response?.data?.message || e.message || 'Registration failed.';
      setError(msg);
      console.error('Register error:', e.response?.data);
    }
    setLoading(false);
  };

  const inputStyle = { width:'100%', padding:'9px 12px', borderRadius:9, border:'0.5px solid #D3D1C7', fontSize:13, background:'#F9F8F5', color:'#1A1A18', boxSizing:'border-box' };

  return (
    <div style={{ minHeight:'80vh', display:'flex', alignItems:'center', justifyContent:'center', padding:'20px 20px 60px' }}>
      <div style={{ width:'100%', maxWidth:460 }}>
        <div style={{ textAlign:'center', marginBottom:24 }}>
          <div style={{ fontSize:36, marginBottom:6 }}>♟</div>
          <h1 style={{ fontSize:26, color:'#26215C', fontFamily:'Crimson Pro, serif' }}>Join ChessPing TN</h1>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:6, marginTop:10 }}>
            {[1,2].map(s=>(
              <div key={s} style={{ display:'flex', alignItems:'center', gap:6 }}>
                <div style={{ width:26, height:26, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:700, background:step>=s?'#534AB7':'#D3D1C7', color:'#fff' }}>{s}</div>
                {s===1 && <div style={{ width:36, height:2, background:step>=2?'#534AB7':'#D3D1C7', borderRadius:2 }} />}
              </div>
            ))}
          </div>
          <p style={{ color:'#888780', fontSize:12, marginTop:6 }}>{step===1?'Your profile details':'Choose your districts'}</p>
        </div>

        <div className="card">
          {error && <div style={{ background:'#FCEBEB', color:'#791F1F', padding:'10px 12px', borderRadius:8, fontSize:13, marginBottom:14 }}>❌ {error}</div>}

          {step===1 && (
            <>
              <p style={{ fontSize:14, fontWeight:600, color:'#26215C', marginBottom:16, fontFamily:'Crimson Pro, serif' }}>Your profile</p>
              {[['Full name','name','text','Arjun Kumar'],['Email address','email','email','you@gmail.com'],['Password (min. 6 chars)','password','password','Min. 6 characters']].map(([l,k,t,p])=>(
                <div key={k} style={{ marginBottom:14 }}>
                  <label style={{ fontSize:12, color:'#888780', display:'block', marginBottom:5 }}>{l}</label>
                  <input type={t} value={form[k]} onChange={e=>up(k,e.target.value)} placeholder={p} style={inputStyle} />
                </div>
              ))}
              <div style={{ marginBottom:16 }}>
                <label style={{ fontSize:12, color:'#888780', display:'block', marginBottom:5 }}>
                  Your age <span style={{ color:'#534AB7' }}>— for eligibility checking</span>
                </label>
                <input type="number" min={4} max={90} value={form.age} onChange={e=>up('age',e.target.value)} placeholder="e.g. 17" style={inputStyle} />
                {getEligible().length>0 && (
                  <div style={{ marginTop:8 }}>
                    <p style={{ fontSize:11, color:'#888780', marginBottom:5 }}>You qualify for:</p>
                    <div style={{ display:'flex', flexWrap:'wrap', gap:5 }}>
                      {getEligible().map(c=><span key={c} style={{ fontSize:11, padding:'2px 9px', borderRadius:99, background:'#EAF3DE', color:'#27500A', border:'0.5px solid #97C459' }}>{c}</span>)}
                    </div>
                  </div>
                )}
              </div>
              <button onClick={goToStep2} className="btn btn-primary" style={{ width:'100%', justifyContent:'center', fontSize:14, padding:11 }}>
                Next: Choose districts →
              </button>
            </>
          )}

          {step===2 && (
            <>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:5 }}>
                <p style={{ fontSize:14, fontWeight:600, color:'#26215C', margin:0, fontFamily:'Crimson Pro, serif' }}>Which districts to watch?</p>
                <div style={{ display:'flex', gap:8 }}>
                  <button onClick={()=>up('districts',[...DISTRICTS])} style={{ fontSize:11, color:'#534AB7', background:'none', border:'none', cursor:'pointer', padding:0, fontWeight:500 }}>Select all</button>
                  <span style={{ color:'#D3D1C7' }}>|</span>
                  <button onClick={()=>up('districts',[])} style={{ fontSize:11, color:'#888780', background:'none', border:'none', cursor:'pointer', padding:0 }}>Clear</button>
                </div>
              </div>
              <p style={{ fontSize:12, color:'#888780', marginBottom:10 }}>
                Get alerts for these districts.{' '}
                <span style={{ color:form.districts.length>0?'#27500A':'#791F1F', fontWeight:600 }}>{form.districts.length} selected</span>
              </p>
              {form.districts.length===0 && (
                <div style={{ background:'#FAEEDA', border:'0.5px solid #E8C07A', borderRadius:8, padding:'8px 12px', marginBottom:12, fontSize:12, color:'#633806' }}>
                  ⚠️ Select at least one district to continue.
                </div>
              )}
              <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginBottom:16, maxHeight:200, overflowY:'auto' }}>
                {DISTRICTS.map(d=>(
                  <span key={d} onClick={()=>toggleDistrict(d)} style={{
                    fontSize:12, padding:'5px 12px', borderRadius:99, cursor:'pointer', userSelect:'none',
                    background:form.districts.includes(d)?'#EEEDFE':'#F1EFE8',
                    color:form.districts.includes(d)?'#3C3489':'#5F5E5A',
                    border:form.districts.includes(d)?'0.5px solid #AFA9EC':'0.5px solid #D3D1C7',
                    fontWeight:form.districts.includes(d)?600:400,
                  }}>{form.districts.includes(d)?'✓ ':''}{d}</span>
                ))}
              </div>
              <div style={{ marginBottom:16 }}>
                <p style={{ fontSize:12, color:'#888780', marginBottom:8 }}>Alert frequency</p>
                <div style={{ display:'flex', gap:8 }}>
                  {[['instant','⚡ Instant'],['daily','🌅 Daily'],['weekly','📅 Weekly']].map(([v,l])=>(
                    <button key={v} onClick={()=>up('alertFrequency',v)} style={{
                      flex:1, padding:'7px 6px', borderRadius:9,
                      border:`1.5px solid ${form.alertFrequency===v?'#534AB7':'#D3D1C7'}`,
                      background:form.alertFrequency===v?'#EEEDFE':'#F9F8F5',
                      cursor:'pointer', fontSize:11,
                      color:form.alertFrequency===v?'#26215C':'#888780',
                      fontWeight:form.alertFrequency===v?600:400,
                    }}>{l}</button>
                  ))}
                </div>
              </div>
              <div style={{ display:'flex', gap:8 }}>
                <button onClick={()=>{setStep(1);setError('');}} className="btn btn-ghost" style={{ flex:1, justifyContent:'center' }}>← Back</button>
                <button onClick={submit} disabled={loading||form.districts.length===0} className="btn btn-primary"
                  style={{ flex:2, justifyContent:'center', fontSize:14, padding:11, opacity:(loading||form.districts.length===0)?0.5:1 }}>
                  {loading?'⏳ Creating account...':'✓ Create account'}
                </button>
              </div>
            </>
          )}

          <p style={{ textAlign:'center', fontSize:13, color:'#888780', marginTop:14 }}>
            Already have an account? <Link to="/login" style={{ color:'#534AB7', fontWeight:500 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
