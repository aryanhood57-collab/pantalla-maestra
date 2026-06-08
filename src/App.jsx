import { useState, useEffect, useRef } from "react";

const TOTAL_SECONDS = 90 * 60;
const TEAMS = [
  { name:"ALFA",    version:"A", color:"#2E6B4A", emoji:"🟢" },
  { name:"BETA",    version:"B", color:"#1D4ED8", emoji:"🔵" },
  { name:"GAMMA",   version:"A", color:"#B45309", emoji:"🟡" },
  { name:"DELTA",   version:"B", color:"#C55A11", emoji:"🟠" },
  { name:"ÉPSILON", version:"A", color:"#B91C1C", emoji:"🔴" },
  { name:"ZETA",    version:"B", color:"#6D28D9", emoji:"🟣" },
  { name:"ETA",     version:"A", color:"#374151", emoji:"⚫" },
];

const BLOCKS = [
  { label:"🟢 Bloque I — Calentamiento", retos:[1,2,3], from:0, to:30*60, color:"#2E6B4A" },
  { label:"🟡 Bloque II — Núcleo técnico", retos:[4,5,6,7], from:30*60, to:62*60, color:"#92640A" },
  { label:"🔴 Bloque III — Sprint final", retos:[8,9,10], from:62*60, to:90*60, color:"#B91C1C" },
];

const RETO_LABELS = [
  "","🔍 La cocina del desastre","💧 La huella invisible","☣️ El archivo contaminado",
  "⚖️ El normativo","🌱 El ODS perdido","🍽️ El menú bajo sospecha",
  "👨‍🍳 El chef del futuro","🔗 La cadena rota","🌿 El ingrediente fugitivo","🔐 La contraseña final"
];

function fmt(s) {
  const m = String(Math.floor(s/60)).padStart(2,"0");
  const sec = String(s%60).padStart(2,"0");
  return `${m}:${sec}`;
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,600&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{--forest:#0B2818;--gold:#D4A017;--ink:#111827;--muted:#6B7280;}
html,body{min-height:100%;background:var(--forest)}
.master{min-height:100vh;font-family:'DM Sans',sans-serif;background:linear-gradient(160deg,#0B2818,#122B1E,#0B2818);color:#fff;display:flex;flex-direction:column}
/* TOP BAR */
.topbar{background:rgba(0,0,0,.4);border-bottom:1px solid rgba(212,160,23,.2);padding:.6rem 1.5rem;display:flex;align-items:center;justify-content:space-between;flex-shrink:0}
.topbar-title{font-family:'Bebas Neue',sans-serif;font-size:1.1rem;letter-spacing:.08em;color:var(--gold)}
.topbar-sub{font-size:.7rem;color:rgba(255,255,255,.4);letter-spacing:.06em}
/* MAIN GRID */
.main-grid{display:grid;grid-template-rows:auto 1fr auto;flex:1;gap:0}
/* TIMER SECTION */
.timer-section{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2rem 1rem 1rem;flex-shrink:0}
.timer-label{font-size:.7rem;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:rgba(212,160,23,.6);margin-bottom:.25rem}
.big-timer{font-family:'Bebas Neue',sans-serif;font-size:clamp(5rem,20vw,12rem);line-height:1;letter-spacing:.04em;color:var(--gold);transition:color .3s;filter:drop-shadow(0 0 40px rgba(212,160,23,.3))}
.big-timer.urgent{color:#FF6B6B;filter:drop-shadow(0 0 40px rgba(255,107,107,.4));animation:turgent .8s ease-in-out infinite}
.big-timer.done{color:#FF6B6B}
@keyframes turgent{0%,100%{opacity:1}50%{opacity:.5}}
/* PROGRESS BAR */
.global-progress{height:6px;background:rgba(255,255,255,.08);margin:0 1.5rem;border-radius:3px;overflow:hidden}
.global-pfill{height:100%;background:linear-gradient(90deg,var(--gold),#4A9163);transition:width .5s linear;border-radius:3px}
/* BLOCK BANNER */
.block-banner{margin:1rem 1.5rem .5rem;padding:.5rem 1rem;border-radius:8px;font-size:.8rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;text-align:center;transition:all .3s}
/* CONTROLS */
.controls{display:flex;gap:.75rem;justify-content:center;padding:.75rem 1.5rem;flex-shrink:0}
.ctrl-btn{padding:.6rem 1.5rem;border-radius:10px;border:none;font-family:'Bebas Neue',sans-serif;font-size:1rem;letter-spacing:.06em;cursor:pointer;transition:all .2s}
.ctrl-btn.start{background:linear-gradient(135deg,var(--gold),#A07830);color:#111}
.ctrl-btn.start:hover{transform:translateY(-1px);box-shadow:0 4px 16px rgba(212,160,23,.4)}
.ctrl-btn.pause{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);color:#fff}
.ctrl-btn.pause:hover{background:rgba(255,255,255,.15)}
.ctrl-btn.reset{background:rgba(185,28,28,.15);border:1px solid rgba(185,28,28,.3);color:#FF6B6B}
.ctrl-btn.reset:hover{background:rgba(185,28,28,.25)}
/* BOARD */
.board{padding:0 1rem 1rem;flex:1;overflow:auto}
.board-title{font-size:.65rem;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.3);text-align:center;margin-bottom:.6rem}
.board-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:.6rem}
.team-card{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:.8rem 1rem;transition:all .2s}
.team-card.completed{border-color:var(--gold);background:rgba(212,160,23,.08)}
.tc-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:.5rem}
.tc-name{font-family:'Bebas Neue',sans-serif;font-size:1.05rem;letter-spacing:.06em}
.tc-version{font-size:.62rem;font-weight:700;letter-spacing:.1em;padding:.15rem .45rem;border-radius:100px;background:rgba(255,255,255,.08);color:rgba(255,255,255,.5)}
.reto-dots{display:flex;gap:.25rem;flex-wrap:wrap}
.rdot{width:18px;height:18px;border-radius:4px;border:1.5px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);display:flex;align-items:center;justify-content:center;font-size:.6rem;cursor:pointer;transition:all .15s;position:relative}
.rdot:hover{border-color:rgba(255,255,255,.35);transform:scale(1.1)}
.rdot.done{border-color:var(--gold);background:rgba(212,160,23,.2);color:var(--gold)}
.rdot.done::after{content:'✓';position:absolute;font-size:.55rem;font-weight:700;color:var(--gold)}
.rdot-num{color:rgba(255,255,255,.2);font-size:.6rem;font-weight:700}
.tc-progress{margin-top:.5rem;height:3px;background:rgba(255,255,255,.08);border-radius:2px;overflow:hidden}
.tc-pfill{height:100%;background:linear-gradient(90deg,var(--gold),#4A9163);transition:width .3s}
.tc-status{margin-top:.35rem;font-size:.68rem;color:rgba(255,255,255,.4)}
.tc-status.won{color:var(--gold);font-weight:700}
/* RETO REFERENCE */
.reto-ref{padding:.5rem 1rem;border-top:1px solid rgba(255,255,255,.06);background:rgba(0,0,0,.2);flex-shrink:0}
.reto-ref-inner{display:flex;gap:.35rem;flex-wrap:wrap;justify-content:center}
.rref{font-size:.6rem;color:rgba(255,255,255,.3);padding:.15rem .4rem;border-radius:5px;background:rgba(255,255,255,.04);white-space:nowrap}
`;

export default function App() {
  const [secs, setSecs]     = useState(TOTAL_SECONDS);
  const [running, setRun]   = useState(false);
  const [winner, setWinner] = useState(null);
  const [progress, setProgress] = useState(
    TEAMS.reduce((acc, t) => ({ ...acc, [t.name]: Array(10).fill(false) }), {})
  );
  const ref = useRef();

  useEffect(() => {
    if (!running) return;
    if (secs <= 0) { setRun(false); return; }
    ref.current = setInterval(() => setSecs(s => Math.max(0, s - 1)), 1000);
    return () => clearInterval(ref.current);
  }, [running, secs]);

  function toggleReto(teamName, idx) {
    setProgress(prev => {
      const next = { ...prev, [teamName]: [...prev[teamName]] };
      next[teamName][idx] = !next[teamName][idx];
      const allDone = next[teamName].every(Boolean);
      if (allDone && !winner) setWinner(teamName);
      return next;
    });
  }

  function reset() {
    setRun(false);
    setSecs(TOTAL_SECONDS);
    setWinner(null);
    setProgress(TEAMS.reduce((acc, t) => ({ ...acc, [t.name]: Array(10).fill(false) }), {}));
  }

  const elapsed = TOTAL_SECONDS - secs;
  const pct = (elapsed / TOTAL_SECONDS) * 100;
  const urgent = secs > 0 && secs <= 5 * 60;
  const done = secs === 0;

  const currentBlock = BLOCKS.find(b => elapsed >= b.from && elapsed < b.to) || BLOCKS[BLOCKS.length - 1];

  return (
    <>
      <style>{CSS}</style>
      <div className="master">
        {/* TOP BAR */}
        <div className="topbar">
          <div>
            <div className="topbar-title">🔐 OPERACIÓN: CÓDIGO VERDE — PANTALLA MAESTRA</div>
            <div className="topbar-sub">Educación Ambiental EDA1003 · ITSE Panamá · Instructora: Marilyn Ho Diéguez</div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:"1rem"}}>
            {winner && (
              <div style={{background:"rgba(212,160,23,.15)",border:"1px solid var(--gold)",borderRadius:"8px",padding:".35rem .85rem",fontSize:".75rem",fontWeight:700,color:"var(--gold)"}}>
                🏆 GANADOR: {winner}
              </div>
            )}
            <div style={{fontSize:".72rem",color:"rgba(255,255,255,.4)"}}>
              {TEAMS.filter(t => progress[t.name].every(Boolean)).length} / {TEAMS.length} completados
            </div>
          </div>
        </div>

        {/* TIMER */}
        <div className="timer-section">
          <div className="timer-label">⏱ Tiempo restante</div>
          <div className={`big-timer ${urgent?"urgent":""} ${done?"done":""}`}>{fmt(secs)}</div>
        </div>

        {/* PROGRESS BAR */}
        <div className="global-progress">
          <div className="global-pfill" style={{width:`${pct}%`}} />
        </div>

        {/* BLOCK BANNER */}
        <div className="block-banner" style={{background:currentBlock.color+"25",color:currentBlock.color}}>
          {currentBlock.label} — Retos {currentBlock.retos[0]} al {currentBlock.retos[currentBlock.retos.length-1]}
        </div>

        {/* CONTROLS */}
        <div className="controls">
          {!running && secs > 0 && secs < TOTAL_SECONDS && (
            <button className="ctrl-btn start" onClick={()=>setRun(true)}>▶ Reanudar</button>
          )}
          {!running && secs === TOTAL_SECONDS && (
            <button className="ctrl-btn start" onClick={()=>setRun(true)}>🚀 Iniciar Gincana</button>
          )}
          {running && (
            <button className="ctrl-btn pause" onClick={()=>setRun(false)}>⏸ Pausar</button>
          )}
          <button className="ctrl-btn reset" onClick={reset}>↺ Reiniciar todo</button>
        </div>

        {/* TEAM BOARD */}
        <div className="board">
          <div className="board-title">Haz clic en cada número para marcar el reto completado ↓</div>
          <div className="board-grid">
            {TEAMS.map(team => {
              const prog = progress[team.name];
              const done = prog.filter(Boolean).length;
              const isWinner = winner === team.name;
              return (
                <div key={team.name} className={`team-card ${isWinner?"completed":""}`}
                  style={isWinner?{borderColor:team.color,background:team.color+"15"}:{}}
                >
                  <div className="tc-header">
                    <span className="tc-name" style={{color:isWinner?team.color:"#fff"}}>
                      {team.emoji} {team.name}
                    </span>
                    <span className="tc-version">V.{team.version}</span>
                  </div>
                  <div className="reto-dots">
                    {Array.from({length:10},(_,i) => (
                      <div
                        key={i}
                        className={`rdot ${prog[i]?"done":""}`}
                        title={RETO_LABELS[i+1]}
                        onClick={()=>toggleReto(team.name,i)}
                        style={prog[i]?{borderColor:team.color,background:team.color+"25"}:{}}
                      >
                        {!prog[i] && <span className="rdot-num">{i+1}</span>}
                        {prog[i] && <span style={{color:team.color,fontSize:".6rem",fontWeight:800}}>✓</span>}
                      </div>
                    ))}
                  </div>
                  <div className="tc-progress">
                    <div className="tc-pfill" style={{width:`${done*10}%`,background:isWinner?`linear-gradient(90deg,${team.color},${team.color}99)`:undefined}} />
                  </div>
                  <div className={`tc-status ${isWinner?"won":""}`}>
                    {isWinner ? "🏆 ¡GANADOR!" : `${done}/10 retos completados`}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RETO REFERENCE */}
        <div className="reto-ref">
          <div className="reto-ref-inner">
            {RETO_LABELS.slice(1).map((l,i)=>(
              <span key={i} className="rref">{l}</span>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
