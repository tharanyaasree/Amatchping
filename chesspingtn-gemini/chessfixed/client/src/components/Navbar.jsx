import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const nav = useNavigate();

  const links = [
    { to: '/', label: 'Tournaments' },
    { to: '/rules', label: 'Rules' },
    { to: '/play', label: '♟ Play & Learn' },
  ];

  return (
    <nav style={{ background: '#fff', borderBottom: '0.5px solid #D3D1C7', position: 'sticky', top: 0, zIndex: 50 }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 20px', height: 56, display: 'flex', alignItems: 'center', gap: 24 }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
          <div style={{ width: 32, height: 32, background: '#EEEDFE', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17 }}>♟</div>
          <span style={{ fontFamily: 'Crimson Pro, serif', fontSize: 18, fontWeight: 600, color: '#26215C' }}>ChessPing TN</span>
        </Link>

        <div style={{ display: 'flex', gap: 4, flex: 1 }}>
          {links.map(l => (
            <Link key={l.to} to={l.to} style={{
              padding: '6px 14px', borderRadius: 8, fontSize: 13, fontWeight: 500,
              color: pathname === l.to ? '#534AB7' : '#888780',
              background: pathname === l.to ? '#EEEDFE' : 'transparent',
              textDecoration: 'none', transition: 'all 0.15s',
            }}>{l.label}</Link>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {user ? (
            <>
              <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 12px', borderRadius: 8, background: '#EEEDFE', textDecoration: 'none' }}>
                <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#534AB7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: '#EEEDFE', fontWeight: 600 }}>
                  {user.name[0].toUpperCase()}
                </div>
                <span style={{ fontSize: 13, color: '#26215C', fontWeight: 500 }}>{user.name.split(' ')[0]}</span>
                <span style={{ fontSize: 11, color: '#534AB7', background: '#fff', padding: '1px 7px', borderRadius: 99 }}>Age {user.age}</span>
              </Link>
              <button onClick={() => { logout(); nav('/'); }} className="btn btn-ghost" style={{ fontSize: 12, padding: '6px 12px' }}>Sign out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost" style={{ fontSize: 13, padding: '6px 14px' }}>Login</Link>
              <Link to="/register" className="btn btn-primary" style={{ fontSize: 13, padding: '6px 14px' }}>Sign up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
