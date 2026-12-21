import React,{useEffect,useState} from "react";
import {Sparkles,RotateCw,ShieldCheck,Info,Trophy,Target,LoaderCircle} from "lucide-react";
const API=(import.meta.env.VITE_API_URL||"https://nexora-api-shxf.onrender.com/api").replace(/\/$/,"");
const fmt=n=>"KSh "+Number(n||0).toLocaleString("en-KE",{maximumFractionDigits:0});
async function request(path,opts={}){const token=localStorage.getItem("token");const r=await fetch(API+path,{...opts,headers:{"Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{})}});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.message||"Request failed");return d;}
export default function NexoraSpinWin(){
 const [game,setGame]=useState("wheel"),[stake,setStake]=useState("50000"),[pick,setPick]=useState("7"),[difficulty,setDifficulty]=useState("easy");
 const [balance,setBalance]=useState(0),[enabled,setEnabled]=useState(false),[busy,setBusy]=useState(false),[result,setResult]=useState(null),[history,setHistory]=useState([]),[notice,setNotice]=useState("Loading live game status…"),[rotation,setRotation]=useState(0),[rolling,setRolling]=useState(null);
 const settings={easy:{range:5,multiplier:4,label:"Easy"},medium:{range:10,multiplier:8,label:"Medium"},hard:{range:20,multiplier:16,label:"Hard"},expert:{range:50,multiplier:40,label:"Expert"}};
 const amount=Number(stake),count=pick.split(",").filter(Boolean).length,multiplier=game==="wheel"?({1:8,2:4,3:2.6,5:1.55}[count]||0):settings[difficulty].multiplier;
 const valid=Number.isSafeInteger(amount)&&amount>=50000&&amount<=10000000&&amount<=balance;
 const load=async()=>{try{const d=await request("/games/status");setEnabled(Boolean(d.enabled));setBalance(Number(d.balance||0));setHistory(d.history||[]);setNotice(d.enabled?"Live wallet connection ready.":"Live play is not enabled by the server yet.");}catch(e){setNotice(e.message);}};
 useEffect(()=>{load();},[]);
 const play=async()=>{
  if(busy||!valid)return;
  if(game==="number"&&(!Number.isInteger(Number(pick))||Number(pick)<0||Number(pick)>=settings[difficulty].range)){setNotice("Choose a valid lucky number.");return;}
  const selected=game==="wheel"?pick.split(",").map(Number):Number(pick);
  setBusy(true);setResult(null);setNotice("");const requestKey=crypto.randomUUID();
  if(game==="wheel")setRotation(v=>v+360*7);
  else {let ticks=0;const timer=setInterval(()=>{setRolling(Math.floor(Math.random()*settings[difficulty].range));if(++ticks>25)clearInterval(timer);},75);}
  try{
   const d=await request("/games/play",{method:"POST",body:JSON.stringify({game,stake:amount,selection:selected,difficulty,requestKey})});
   const r=d.round;const won=Boolean(r.won);
   setBalance(Number(d.balance));setResult({game:r.game,number:r.outcome,won,payout:r.payout,stake:r.stake,multiplier:r.multiplier});
   setHistory(h=>[r,...h.filter(x=>x.id!==r.id)].slice(0,20));setRolling(r.outcome);
  }catch(e){setNotice(e.message);await load();}
  finally{setBusy(false);}
 };
 const selected=n=>pick.split(",").includes(String(n));
 return <section className="nx-spinwin-page">
  <div className="sectionhead"><div><span className="pill">NEXORA GAMES · {enabled?"LIVE WALLET":"NOT ENABLED"}</span><h1>Spin &amp; Win</h1><p className="muted">Play using your available Nexora wallet balance. Minimum stake KSh 50,000.</p></div></div>
  <div className="nx-spinwin-warning"><ShieldCheck size={18}/><span><b>{enabled?"Server-verified game rounds.":"Live play is currently locked."}</b> {enabled?"Stakes and payouts are processed by the Nexora server.":"No practice credits or simulated wins are available on this screen."}</span></div>
  <div className="nx-spinwin-balance"><div><span>Available wallet balance</span><strong>{fmt(balance)}</strong></div><button type="button" className="secondary" onClick={load}>Refresh balance</button></div>
  <div className="nx-spinwin-tabs"><button type="button" className={game==="wheel"?"active":""} disabled={busy} onClick={()=>{setGame("wheel");setResult(null);}}><RotateCw size={16}/> Spin the Wheel</button><button type="button" className={game==="number"?"active":""} disabled={busy} onClick={()=>{setGame("number");setPick("0");setResult(null);}}><Target size={16}/> Lucky Number</button></div>
  <div className="panel nx-spinwin-panel">
   {game==="wheel"?<><h2>Pick your winning numbers</h2><p className="muted">The server draws one number from 0 to 9. Select 1, 2, 3, or 5 numbers.</p><div className="nx-wheel-stage"><div className="nx-wheel-pointer">▼</div><div className="nx-wheel-disc" style={{transform:"rotate("+rotation+"deg)"}}>{Array.from({length:10},(_,n)=><div key={n} className={"nx-wheel-number "+(selected(n)?"chosen":"")} style={{transform:"translate(-50%,-50%) rotate("+n*36+"deg) translateY(-112px) rotate("+(-n*36)+"deg)"}}>{n}</div>)}</div><div className="nx-wheel-hub"><Sparkles size={23}/></div></div><div className="nx-spinwin-numbergrid">{Array.from({length:10},(_,n)=><button type="button" disabled={busy} key={n} className={selected(n)?"selected":""} onClick={()=>{const a=pick.split(",").filter(Boolean);const b=selected(n)?a.filter(v=>v!==String(n)):[...a,String(n)].slice(-5);setPick(b.join(",")||String(n));setResult(null);}}>{n}</button>)}</div><p className="muted small">Selected {count} of 10 · choose exactly 1, 2, 3 or 5.</p></>:<><h2>Lucky Number</h2><p className="muted">Select a difficulty and predict the number drawn by the server.</p><div className="nx-spinwin-difficulties">{Object.entries(settings).map(([id,s])=><button type="button" key={id} disabled={busy} className={difficulty===id?"selected":""} onClick={()=>{setDifficulty(id);setPick("0");setResult(null);}}>{s.label}<small>1 in {s.range}</small></button>)}</div><div className={"nx-lucky-reveal "+(busy?"rolling":"")}><span className="nx-lucky-caption">{busy?"Drawing securely…":"Server result"}</span><strong>{rolling===null?"?":rolling}</strong><span className="nx-lucky-range">0 — {settings[difficulty].range-1}</span></div><label className="nx-spinwin-label">Your prediction<input disabled={busy} type="number" min="0" max={settings[difficulty].range-1} value={pick} onChange={e=>{setPick(e.target.value);setResult(null);}}/></label></>}
   <label className="nx-spinwin-label">Stake (minimum KSh 50,000)<input disabled={busy} type="number" min="50000" step="1000" value={stake} onChange={e=>setStake(e.target.value)}/></label>
   <div className="nx-spinwin-payout"><span>Potential total return if you win</span><strong>{fmt(valid?Math.floor(amount*multiplier):0)}</strong><small>{multiplier?multiplier+"× gross return, including the stake.":"Select a valid number count."}</small></div>
   {notice&&<div className="notice">{notice}</div>}
   <button type="button" className="primary nx-spinwin-play" disabled={!enabled||!valid||busy||(game==="wheel"&&![1,2,3,5].includes(count))||(game==="number"&&(!Number.isInteger(Number(pick))||Number(pick)<0||Number(pick)>=settings[difficulty].range))} onClick={play}>{busy?<><LoaderCircle size={16}/> Processing securely…</>:game==="wheel"?"Spin for KSh "+fmt(amount):"Play for KSh "+fmt(amount)}</button>
   {result&&<div className={"nx-spinwin-result "+(result.won?"won":"lost")}><div className="nx-spinwin-result-icon">{result.won?<Trophy size={28}/>:<Sparkles size={28}/>}</div><b>{result.won?"You won!":"No win this round"}</b><strong>Number drawn: {result.number}</strong><span>{result.won?"Wallet payout: "+fmt(result.payout):"Stake deducted: "+fmt(result.stake)}</span></div>}
  </div>
  <div className="panel nx-spinwin-history"><h2>Recent game rounds</h2>{history.length?history.map(r=><div className="nx-spinwin-history-row" key={r.id}><span>{r.game==="wheel"?"Spin the Wheel":"Lucky Number"} · drew {r.outcome} · {new Date(r.createdAt).toLocaleString()}</span><b>{r.won?"Won "+fmt(r.payout):"Lost "+fmt(r.stake)}</b></div>):<p className="muted">No game rounds yet.</p>}</div>
  <p className="muted small nx-spinwin-disclaimer"><Info size={14}/> Outcomes are generated on the Nexora server. Only verified server results can affect wallet funds.</p>
 </section>;
}
