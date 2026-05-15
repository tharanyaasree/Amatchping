import { useState, useRef, useEffect, useCallback } from 'react';
import { Chessboard } from 'react-chessboard';
import { Chess } from 'chess.js';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const DIFFICULTIES = [
  { key:'beginner', label:'Beginner', desc:'Learns the basics', color:'#EAF3DE', fg:'#27500A' },
  { key:'intermediate', label:'Intermediate', desc:'Club level play', color:'#EEEDFE', fg:'#26215C' },
  { key:'advanced', label:'Advanced', desc:'Strong opponent', color:'#FCEBEB', fg:'#791F1F' },
];

const QUICK_QUESTIONS = [
  "What is the best opening for beginners?",
  "How do I castle?",
  "What is en passant?",
  "How do I checkmate with a Queen?",
  "What are the basic tactics I should learn?",
  "How do I improve my endgame?",
];

export default function Play() {
  const { user, loading } = useAuth();
  const [game, setGame] = useState(new Chess());
  const [fen, setFen] = useState(new Chess().fen());
  const [difficulty, setDifficulty] = useState('beginner');
  const [gameActive, setGameActive] = useState(false);
  const [playerColor, setPlayerColor] = useState('white');
  const [status, setStatus] = useState('');
  const [aiThinking, setAiThinking] = useState(false);
  const [lastAiReason, setLastAiReason] = useState('');
  const [moveHistory, setMoveHistory] = useState([]);
  const [chatMessages, setChatMessages] = useState([
    { role:'assistant', content:`♟ Hi${user ? ` ${user.name.split(' ')[0]}` : ''}! I'm Magnus, your chess tutor. I can teach you chess, explain rules, and play against you. Choose a difficulty and color to start a game, or just ask me anything about chess!` }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [tab, setTab] = useState('game');
  const chatEndRef = useRef(null);
  const gameRef = useRef(game);
  gameRef.current = game;

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior:'smooth' }); }, [chatMessages]);

  const updateGame = (newGame) => {
    setGame(newGame);
    setFen(newGame.fen());
    setMoveHistory(newGame.history());
    if (newGame.isCheckmate()) setStatus(`Checkmate! ${newGame.turn() === 'w' ? 'Black' : 'White'} wins!`);
    else if (newGame.isDraw()) setStatus('Draw!');
    else if (newGame.isCheck()) setStatus(`${newGame.turn() === 'w' ? 'White' : 'Black'} is in Check!`);
    else setStatus('');
  };

  const startGame = () => {
    const newGame = new Chess();
    updateGame(newGame);
    setGameActive(true);
    setLastAiReason('');
    setChatMessages(prev => [...prev, { role:'assistant', content:`Game started! You're playing as ${playerColor}. Difficulty: ${difficulty}. ${playerColor === 'black' ? "I'll go first as White..." : "You go first — make your move!"}` }]);
    if (playerColor === 'black') {
      setTimeout(() => makeAiMove(newGame, []), 800);
    }
  };

  const resetGame = () => {
    setGameActive(false);
    const newGame = new Chess();
    updateGame(newGame);
    setLastAiReason('');
    setStatus('');
  };

  const makeAiMove = useCallback(async (currentGame, history) => {
    setAiThinking(true);
    try {
      const { data } = await axios.post('/api/ai/move', {
        fen: currentGame.fen(),
        history,
        difficulty,
      });
      if (data.move) {
        const newGame = new Chess(currentGame.fen());
        const moves = newGame.moves({ verbose: true });
        // Try the move directly
        let moved = false;
        try {
          const result = newGame.move(data.move);
          if (result) moved = true;
        } catch {}
        // Fallback: pick a random legal move
        if (!moved && moves.length > 0) {
          const rnd = moves[Math.floor(Math.random() * moves.length)];
          newGame.move(rnd);
        }
        updateGame(newGame);
        setLastAiReason(data.reason || '');
        if (data.reason) {
          setChatMessages(prev => [...prev, { role:'assistant', content:`I played **${data.move}** — ${data.reason}` }]);
        }
      }
    } catch (err) {
      // Fallback: random legal move
      const moves = currentGame.moves({ verbose: true });
      if (moves.length > 0) {
        const newGame = new Chess(currentGame.fen());
        newGame.move(moves[Math.floor(Math.random() * moves.length)]);
        updateGame(newGame);
        setChatMessages(prev => [...prev, { role:'assistant', content:"I've made my move! Your turn." }]);
      }
    }
    setAiThinking(false);
  }, [difficulty]);

  const onDrop = (sourceSquare, targetSquare) => {
    if (!gameActive || aiThinking) return false;
    const currentTurn = game.turn() === 'w' ? 'white' : 'black';
    if (currentTurn !== playerColor) return false;

    const newGame = new Chess(game.fen());
    let move = null;
    try {
      move = newGame.move({ from: sourceSquare, to: targetSquare, promotion: 'q' });
    } catch { return false; }
    if (!move) return false;

    const newHistory = newGame.history();
    updateGame(newGame);

    if (!newGame.isGameOver()) {
      setTimeout(() => makeAiMove(newGame, newHistory), 600);
    }
    return true;
  };

  const sendChat = async (message) => {
    const msg = message || chatInput.trim();
    if (!msg) return;
    if (!user) {
      setChatMessages(prev => [...prev, { role:'assistant', content:"🔐 Please sign in first to use the tutor!" }]);
      return;
    }
    setChatInput('');
    const newMessages = [...chatMessages, { role:'user', content:msg }];
    setChatMessages(newMessages);
    setChatLoading(true);

    let assistantMsg = '';
    const abortController = new AbortController();
    const timeoutId = setTimeout(() => abortController.abort(), 8000);

    try {
      const apiMessages = newMessages
        .filter(m => m.role !== 'system')
        .map(m => ({ role: m.role, content: m.content }));

      const response = await fetch('/api/ai/tutor', {
        method:'POST',
        headers:{ 'Content-Type':'application/json' },
        body: JSON.stringify({ messages: apiMessages }),
        signal: abortController.signal,
      });

      if (!response.ok) {
        clearTimeout(timeoutId);
        let errorMsg = "Sorry, something went wrong.";
        if (response.status === 401) {
          errorMsg = "🔐 Your session expired. Please sign in again.";
        } else if (response.status === 500) {
          errorMsg = "⚠️ Server error. Check your API key and MongoDB connection.";
        } else if (response.status === 429) {
          errorMsg = "⏱️ Rate limited. Wait a moment and try again.";
        }
        setChatMessages(prev => [...prev, { role:'assistant', content:errorMsg }]);
        setChatLoading(false);
        return;
      }

      setChatMessages(prev => [...prev, { role:'assistant', content:'●●●' }]);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');
        for (const line of lines) {
          if (!line.startsWith('data:')) continue;
          try {
            const data = JSON.parse(line.slice(5));
            if (data.error) {
              throw new Error(data.error);
            }
            if (data.text) {
              assistantMsg += data.text;
              setChatMessages(prev => [...prev.slice(0,-1), { role:'assistant', content:assistantMsg }]);
            }
          } catch (e) {
            if (e instanceof SyntaxError) continue;
            throw e;
          }
        }
      }
      clearTimeout(timeoutId);
    } catch (err) {
      clearTimeout(timeoutId);
      let errorMsg = "Sorry, couldn't connect.";
      if (err.name === 'AbortError') {
        errorMsg = "⏱️ Request timed out. Server is slow. Try again.";
      } else if (err instanceof TypeError) {
        errorMsg = "🌐 Network error. Check your connection.";
      } else if (err.message) {
        errorMsg = `⚠️ Error: ${err.message}`;
      }
      setChatMessages(prev => [...prev, { role:'assistant', content:errorMsg }]);
    }
    setChatLoading(false);
  };

  const boardOrientation = playerColor === 'black' ? 'black' : 'white';
  const isPlayerTurn = gameActive && !aiThinking && (game.turn() === 'w' ? 'white' : 'black') === playerColor;

  return (
    <div style={{ maxWidth:1200, margin:'0 auto', padding:'24px 20px' }}>
      <style>{`@keyframes pulse { 0%, 100% { opacity: 1 } 50% { opacity: 0.4 } }`}</style>
      <div style={{ marginBottom:20 }}>
        <h1 style={{ fontSize:30, color:'#26215C' }}>♟ Play & Learn with Magnus</h1>
        <p style={{ color:'#888780', fontSize:13 }}>Your AI chess tutor. Get coached, play a game, and ask anything about chess — all in one place.</p>
      </div>

      {/* Mobile tabs */}
      <div style={{ display:'flex', gap:6, marginBottom:16 }}>
        {['game','tutor'].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding:'7px 18px', borderRadius:99, border:'0.5px solid', fontSize:13, fontWeight:500, cursor:'pointer',
            background: tab===t ? '#EEEDFE' : '#F1EFE8',
            color: tab===t ? '#3C3489' : '#888780',
            borderColor: tab===t ? '#AFA9EC' : '#D3D1C7',
          }}>{t === 'game' ? '♟ Game' : '💬 Tutor Chat'}</button>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 380px', gap:20, alignItems:'start' }}>
        {/* LEFT: Board */}
        <div style={{ display: tab === 'tutor' ? 'none' : 'block' }}>
          {/* Game controls */}
          {!gameActive ? (
            <div style={{ background:'#fff', border:'0.5px solid #D3D1C7', borderRadius:14, padding:'20px', marginBottom:16 }}>
              <p style={{ fontSize:15, fontWeight:600, color:'#26215C', marginBottom:14, fontFamily:'Crimson Pro, serif' }}>Set up your game</p>
              <div style={{ marginBottom:14 }}>
                <p style={{ fontSize:12, color:'#888780', marginBottom:8 }}>Difficulty</p>
                <div style={{ display:'flex', gap:8 }}>
                  {DIFFICULTIES.map(d => (
                    <button key={d.key} onClick={() => setDifficulty(d.key)} style={{
                      flex:1, padding:'8px 6px', borderRadius:10, border:`1.5px solid ${difficulty===d.key ? d.fg : '#D3D1C7'}`,
                      background: difficulty===d.key ? d.color : '#F9F8F5', cursor:'pointer',
                    }}>
                      <p style={{ margin:0, fontSize:13, fontWeight:600, color:difficulty===d.key ? d.fg : '#888780' }}>{d.label}</p>
                      <p style={{ margin:0, fontSize:11, color:'#888780' }}>{d.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ marginBottom:16 }}>
                <p style={{ fontSize:12, color:'#888780', marginBottom:8 }}>Play as</p>
                <div style={{ display:'flex', gap:8 }}>
                  {['white','black'].map(c => (
                    <button key={c} onClick={() => setPlayerColor(c)} style={{
                      flex:1, padding:'10px', borderRadius:10, border:`1.5px solid ${playerColor===c ? '#534AB7' : '#D3D1C7'}`,
                      background: playerColor===c ? '#EEEDFE' : '#F9F8F5', cursor:'pointer', fontSize:14,
                      color: playerColor===c ? '#26215C' : '#888780', fontWeight: playerColor===c ? 600 : 400,
                    }}>
                      {c === 'white' ? '♔ White' : '♚ Black'}
                    </button>
                  ))}
                </div>
              </div>
              <button onClick={startGame} className="btn btn-primary" style={{ width:'100%', justifyContent:'center', fontSize:14, padding:'11px' }}>
                Start Game
              </button>
            </div>
          ) : (
            <div style={{ background:'#fff', border:'0.5px solid #D3D1C7', borderRadius:14, padding:'12px 16px', marginBottom:16, display:'flex', alignItems:'center', gap:12 }}>
              <div style={{ flex:1 }}>
                {status ? (
                  <span style={{ fontSize:14, fontWeight:600, color: status.includes('Check') ? '#A32D2D' : '#27500A' }}>{status}</span>
                ) : (
                  <span style={{ fontSize:13, color:'#888780' }}>
                    {aiThinking ? (
                      <span style={{ display:'flex', alignItems:'center', gap:6 }}>
                        <span style={{ display:'inline-block', animation:'pulse 1.5s infinite' }}>♟</span>
                        Magnus is thinking...
                      </span>
                    ) : isPlayerTurn ? '⬆ Your turn' : '⏳ Waiting...'}
                  </span>
                )}
                {lastAiReason && <p style={{ margin:'2px 0 0', fontSize:11, color:'#534AB7' }}>Magnus: {lastAiReason}</p>}
              </div>
              <button onClick={resetGame} className="btn btn-ghost" style={{ fontSize:12, padding:'6px 12px' }}>New Game</button>
            </div>
          )}

          {/* Board */}
          <div style={{ borderRadius:14, overflow:'hidden', border:'0.5px solid #D3D1C7' }}>
            <Chessboard
              position={fen}
              onPieceDrop={onDrop}
              boardOrientation={boardOrientation}
              arePiecesDraggable={isPlayerTurn}
              boardWidth={420}
              customBoardStyle={{ borderRadius:0 }}
              customDarkSquareStyle={{ backgroundColor:'#7F77DD' }}
              customLightSquareStyle={{ backgroundColor:'#EEEDFE' }}
            />
          </div>

          {/* Move history */}
          {moveHistory.length > 0 && (
            <div style={{ background:'#fff', border:'0.5px solid #D3D1C7', borderRadius:12, padding:'12px 16px', marginTop:12 }}>
              <p style={{ fontSize:12, color:'#888780', marginBottom:8 }}>Move history</p>
              <div style={{ display:'flex', flexWrap:'wrap', gap:4 }}>
                {moveHistory.map((m,i) => (
                  <span key={i} style={{ fontSize:12, padding:'2px 8px', borderRadius:6, background: i%2===0 ? '#EEEDFE' : '#F1EFE8', color: i%2===0 ? '#534AB7' : '#5F5E5A' }}>
                    {i%2===0 && <span style={{ color:'#AFA9EC', marginRight:3 }}>{Math.floor(i/2)+1}.</span>}{m}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: Chat tutor */}
        <div style={{ display: tab === 'game' ? 'flex' : 'flex', flexDirection:'column', background:'#fff', border:'0.5px solid #D3D1C7', borderRadius:14, overflow:'hidden', height:640 }}>
          <div style={{ background:'#EEEDFE', padding:'12px 16px', borderBottom:'0.5px solid #D3D1C7', display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ width:34, height:34, borderRadius:'50%', background:'#534AB7', display:'flex', alignItems:'center', justifyContent:'center', fontSize:16 }}>♟</div>
            <div>
              <p style={{ margin:0, fontSize:14, fontWeight:600, color:'#26215C' }}>Magnus</p>
              <p style={{ margin:0, fontSize:11, color:'#534AB7' }}>AI Chess Tutor · {chatLoading ? 'Thinking...' : 'Online'}</p>
            </div>
          </div>

          {/* Messages */}
          <div style={{ flex:1, overflowY:'auto', padding:'14px', display:'flex', flexDirection:'column', gap:10 }}>
            {chatMessages.map((m,i) => (
              <div key={i} style={{ display:'flex', justifyContent: m.role==='user' ? 'flex-end' : 'flex-start' }}>
                <div style={{
                  maxWidth:'85%', padding:'9px 13px', borderRadius: m.role==='user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                  background: m.role==='user' ? '#534AB7' : '#F1EFE8',
                  color: m.role==='user' ? '#EEEDFE' : '#2C2C2A',
                  fontSize:13, lineHeight:1.6,
                }}>
                  {m.content || <span style={{ opacity:0.5 }}>●●●</span>}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Quick questions */}
          <div style={{ padding:'8px 12px', borderTop:'0.5px solid #D3D1C7', display:'flex', gap:6, overflowX:'auto' }}>
            {QUICK_QUESTIONS.slice(0,3).map((q,i) => (
              <button key={i} onClick={() => sendChat(q)} style={{
                whiteSpace:'nowrap', fontSize:11, padding:'4px 10px', borderRadius:99,
                border:'0.5px solid #D3D1C7', background:'#F1EFE8', color:'#5F5E5A', cursor:'pointer',
              }}>{q}</button>
            ))}
          </div>

          {/* Input */}
          <div style={{ padding:'10px 12px', borderTop:'0.5px solid #D3D1C7', display:'flex', gap:8 }}>
            <input
              value={chatInput} onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => e.key==='Enter' && sendChat()}
              placeholder="Ask Magnus anything about chess..."
              style={{ flex:1, padding:'8px 12px', borderRadius:10, border:'0.5px solid #D3D1C7', fontSize:13, background:'#F9F8F5' }}
            />
            <button onClick={() => sendChat()} disabled={chatLoading || !chatInput.trim()} style={{
              padding:'8px 14px', borderRadius:10, background:'#534AB7', color:'#EEEDFE',
              border:'none', cursor:'pointer', fontSize:13, opacity: chatLoading || !chatInput.trim() ? 0.5 : 1,
            }}>→</button>
          </div>
        </div>
      </div>
    </div>
  );
}
