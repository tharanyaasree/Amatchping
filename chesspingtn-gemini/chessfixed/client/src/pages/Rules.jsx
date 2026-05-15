import { useState } from 'react';
import { Link } from 'react-router-dom';

const RULES = [
  { icon:'♟', title:'The Board & Setup', content:'Chess is played on an 8×8 board. Each player starts with 16 pieces: 1 King, 1 Queen, 2 Rooks, 2 Bishops, 2 Knights, and 8 Pawns. White always moves first.', details:['Place the board so a white square is at the bottom-right corner.','Queens go on their own color (White Queen on d1, Black Queen on d8).','Kings go on the remaining central square beside the Queen.'] },
  { icon:'♔', title:'The King', content:'The most important piece. Moves one square in any direction. The entire game revolves around protecting your King and attacking your opponent\'s.', details:['Cannot move into check (a square attacked by an enemy piece).','Special move: Castling with a Rook when conditions are met.','Checkmate = King in check with no legal escape = Game over.'] },
  { icon:'♛', title:'The Queen', content:'The most powerful piece. Moves any number of squares in any direction — horizontally, vertically, or diagonally — as long as the path is clear.', details:['Combines the power of a Rook and a Bishop.','Cannot jump over other pieces.','Worth approximately 9 pawns in material value.'] },
  { icon:'♜', title:'The Rook', content:'Moves any number of squares horizontally or vertically. Especially powerful in open files with no pawns blocking.', details:['Cannot move diagonally.','Participates in the special Castling move with the King.','Worth approximately 5 pawns.'] },
  { icon:'♝', title:'The Bishop', content:'Moves any number of squares diagonally. Each Bishop stays on its starting color (light or dark) for the whole game.', details:['One Bishop on light squares, one on dark squares throughout.','Two Bishops together control both square colors powerfully.','Worth approximately 3 pawns.'] },
  { icon:'♞', title:'The Knight', content:'Moves in an "L-shape": 2 squares in one direction then 1 square perpendicular. The only piece that can jump over others.', details:['Always lands on the opposite color from its starting square.','Excellent in closed positions where other pieces are blocked.','Worth approximately 3 pawns.'] },
  { icon:'♙', title:'The Pawn', content:'Moves forward 1 square (or 2 on its first move). Captures diagonally. When a pawn reaches the other side, it promotes to any piece.', details:['En passant: Special capture when opponent\'s pawn moves two squares past yours.','Promotion: Pawn reaching last rank becomes Queen, Rook, Bishop, or Knight.','Pawns cannot move backward.'] },
  { icon:'🏰', title:'Castling', content:'A special King+Rook move. King moves 2 squares toward a Rook, the Rook jumps to the other side. Used to protect the King.', details:['Neither King nor Rook must have moved previously.','No pieces between them, King cannot castle through or into check.','Kingside (short) and Queenside (long) castling are both options.'] },
  { icon:'⚡', title:'Check, Checkmate & Stalemate', content:'Check = King under attack, must be defended. Checkmate = King in check with no escape = you lose. Stalemate = no legal moves but not in check = draw.', details:['Respond to check by: blocking, capturing the attacker, or moving the King.','You can never make a move that leaves your own King in check.','Stalemate is a common endgame trap to watch out for.'] },
  { icon:'🕐', title:'Time Controls in Tournaments', content:'All tournament games use chess clocks. Tamil Nadu tournaments follow FIDE time control standards for each format.', details:['Blitz: 3–10 min per player. Fast and exciting.','Rapid: 10–60 min per player. Most common in district events.','Classical: 60+ min per player. Used in FIDE rated events.','Increment: Extra seconds added per move (e.g. 15+10 means 15 min + 10 sec/move).'] },
  { icon:'📋', title:'Tournament Etiquette', content:'Tamil Nadu chess tournaments follow FIDE Laws strictly. Conduct matters as much as skill.', details:['Touch-move rule: Touch a piece = you must move it (if legal).','Shake hands before and after every game.','No phones at the board — disqualification risk.','Arrive on time. Late arrival beyond the time limit forfeits the game.'] },
];

const AGE_CATS = [
  { cat:'Under 7', born:'Born 2018+', desc:'Introductory level. Focus on piece movement basics.' },
  { cat:'Under 9', born:'Born 2016+', desc:'Basic tactics and simple endgames.' },
  { cat:'Under 11', born:'Born 2014+', desc:'Opening principles, forks, pins and skewers.' },
  { cat:'Under 13', born:'Born 2012+', desc:'State selection level. Positional play expected.' },
  { cat:'Under 15', born:'Born 2010+', desc:'Opening repertoire and endgame technique.' },
  { cat:'Under 17', born:'Born 2008+', desc:'Advanced tactics, opening theory required.' },
  { cat:'Under 19', born:'Born 2006+', desc:'National competition level preparation.' },
  { cat:'Under 25', born:'Born 2000+', desc:'University-level and young professional players.' },
  { cat:'Open', born:'All ages', desc:'No age restriction. Anyone can participate.' },
  { cat:'Senior 50+', born:'Born 1975 or before', desc:'Veteran category with special prizes.' },
];

export default function Rules() {
  const [open, setOpen] = useState(0);
  return (
    <div style={{ maxWidth:900, margin:'0 auto', padding:'32px 20px' }}>
      <div style={{ marginBottom:32 }}>
        <h1 style={{ fontSize:34, color:'#26215C', marginBottom:6 }}>Chess Rules & Tournament Guide</h1>
        <p style={{ color:'#888780', fontSize:14 }}>Everything you need to know — from how pieces move to how Tamil Nadu tournaments work.</p>
      </div>

      <h2 style={{ fontSize:20, color:'#26215C', marginBottom:14 }}>Official Chess Rules</h2>
      <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:40 }}>
        {RULES.map((r,i) => (
          <div key={i} style={{ background:'#fff', border:`0.5px solid ${open===i?'#7F77DD':'#D3D1C7'}`, borderRadius:12, overflow:'hidden' }}>
            <button onClick={() => setOpen(open===i?-1:i)} style={{ width:'100%', padding:'14px 18px', display:'flex', alignItems:'center', gap:12, background:open===i?'#EEEDFE':'#fff', border:'none', cursor:'pointer', textAlign:'left' }}>
              <span style={{ fontSize:22 }}>{r.icon}</span>
              <span style={{ flex:1, fontSize:15, fontWeight:600, color:open===i?'#26215C':'#1A1A18', fontFamily:'Crimson Pro, serif' }}>{r.title}</span>
              <span style={{ fontSize:18, color:'#534AB7', display:'inline-block', transform:open===i?'rotate(180deg)':'none', transition:'transform 0.2s' }}>⌄</span>
            </button>
            {open===i && (
              <div style={{ padding:'0 18px 16px', borderTop:'0.5px solid #EEEDFE' }}>
                <p style={{ fontSize:14, color:'#444', lineHeight:1.7, margin:'14px 0 10px' }}>{r.content}</p>
                <ul style={{ paddingLeft:18, display:'flex', flexDirection:'column', gap:6 }}>
                  {r.details.map((d,j) => <li key={j} style={{ fontSize:13, color:'#5F5E5A', lineHeight:1.6 }}>{d}</li>)}
                </ul>
              </div>
            )}
          </div>
        ))}
      </div>

      <h2 style={{ fontSize:20, color:'#26215C', marginBottom:6 }}>Age Categories — Tamil Nadu Tournaments</h2>
      <p style={{ color:'#888780', fontSize:13, marginBottom:16 }}>Age calculated as of January 1st of the tournament year (FIDE standard).</p>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(250px, 1fr))', gap:10, marginBottom:40 }}>
        {AGE_CATS.map((a,i) => (
          <div key={i} style={{ background:'#fff', border:'0.5px solid #D3D1C7', borderRadius:10, padding:'12px 14px' }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:5 }}>
              <span style={{ fontSize:12, fontWeight:700, color:'#534AB7', background:'#EEEDFE', padding:'2px 10px', borderRadius:99 }}>{a.cat}</span>
              <span style={{ fontSize:11, color:'#888780' }}>{a.born}</span>
            </div>
            <p style={{ fontSize:12, color:'#5F5E5A', lineHeight:1.5, margin:0 }}>{a.desc}</p>
          </div>
        ))}
      </div>

      <div style={{ background:'linear-gradient(135deg,#534AB7,#7F77DD)', borderRadius:16, padding:'28px 32px', textAlign:'center' }}>
        <p style={{ fontSize:28, margin:'0 0 6px', fontFamily:'Crimson Pro, serif', color:'#EEEDFE' }}>Ready to Practice?</p>
        <p style={{ fontSize:14, color:'#AFA9EC', marginBottom:20 }}>Play against Magnus, our AI tutor. Get taught, challenged, and coached in real-time.</p>
        <Link to="/play" style={{ display:'inline-block', padding:'10px 28px', background:'#EEEDFE', color:'#534AB7', borderRadius:10, fontWeight:600, fontSize:14, textDecoration:'none' }}>♟ Play with AI Tutor</Link>
      </div>
    </div>
  );
}
