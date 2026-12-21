import React,{useMemo,useState} from "react";
import {Sparkles,RotateCw,ShieldCheck,Info,Trophy,Target} from "lucide-react";

const fmt=n=>"KSh "+Number(n||0).toLocaleString("en-KE",{maximumFractionDigits:0});
const randomInt=max=>{
  const bytes=new Uint32Array(1);
  window.crypto.getRandomValues(bytes);
  return bytes[0]%max;
};

export default function NexoraSpinWin(){
  const [game,setGame]=useState("wheel");
  const [stake,setStake]=useState("50000");
  const [pick,setPick]=useState("7");
  const [difficulty,setDifficulty]=useState("easy");
  const [credits,setCredits]=useState(500000);
  const [busy,setBusy]=useState(false);
  const [result,setResult]=useState(null);
  const [history,setHistory]=useState([]);
  const [notice,setNotice]=useState("");
  const [wheelRotation,setWheelRotation]=useState(0);
  const [rollingNumber,setRollingNumber]=useState(null);
  const amount=Number(stake);
  const valid=Number.isSafeInteger(amount)&&amount>=50000&&amount<=credits;
  const settings=useMemo(()=>({
    easy:{range:5,multiplier:4,label:"Easy"},
    medium:{range:10,multiplier:8,label:"Medium"},
    hard:{range:20,multiplier:16,label:"Hard"},
    expert:{range:50,multiplier:40,label:"Expert"}
  }),[]);
  const wheelOdds=({1:8,2:4,3:2.6,5:1.55});
  const selectedCount=Math.max(1,Math.min(5,pick.split(",").filter(Boolean).length));
  const multiplier=game==="wheel"?(wheelOdds[selectedCount]||8):settings[difficulty].multiplier;
  const play=()=>{
    if(busy)return;
    if(!valid){setNotice(amount<50000?"Minimum practice stake is KSh 50,000.":"Your practice credits are insufficient or the stake is invalid.");return;}
    setNotice("");setResult(null);setBusy(true);setCredits(v=>v-amount);
    const range=game==="wheel"?10:settings[difficulty].range;
    const number=randomInt(range);
    if(game==="wheel"){
      setWheelRotation(v=>v+360*7+(360-number*36));
      window.setTimeout(()=>finishRound(number,amount),4300);
    }else{
      let ticks=0;
      const roll=window.setInterval(()=>{setRollingNumber(randomInt(range));ticks++;},75);
      window.setTimeout(()=>{window.clearInterval(roll);setRollingNumber(number);finishRound(number,amount);},2200);
    }
  };
  const finishRound=(number,stakeAmount)=>{
    const success=game==="wheel"?pick.split(",").map(x=>x.trim()).includes(String(number)):number===Number(pick);
    const gross=success?Math.floor(stakeAmount*multiplier):0;
    if(gross)setCredits(v=>v+gross);
    const round={id:Date.now(),game,stake:stakeAmount,number,won:success,payout:gross};
    setResult(round);setHistory(h=>[round,...h].slice(0,8));setBusy(false);
  };
  const reset=()=>{setCredits(500000);setHistory([]);setResult(null);setNotice("");setRollingNumber(null);setWheelRotation(0);};
  return <section className="nx-spinwin-page">
    <div className="sectionhead"><div><span className="pill">NEXORA GAMES · PRACTICE</span><h1>Spin &amp; Win</h1><p className="muted">Try the games using simulated credits. No real wallet funds are used.</p></div></div>
    <div className="nx-spinwin-warning"><ShieldCheck size={18}/><span><b>Practice mode only.</b> This version does not debit your Nexora wallet or pay withdrawable prizes.</span></div>
    <div className="nx-spinwin-balance"><div><span>Practice credits</span><strong>{fmt(credits)}</strong></div><button type="button" className="secondary" onClick={reset}>Reset demo</button></div>
    <div className="nx-spinwin-tabs"><button type="button" className={game==="wheel"?"active":""} onClick={()=>{setGame("wheel");setResult(null);setNotice("");}}><RotateCw size={16}/> Spin the Wheel</button><button type="button" className={game==="number"?"active":""} onClick={()=>{setGame("number");setPick("0");setResult(null);setNotice("");}}><Target size={16}/> Lucky Number</button></div>
    <div className="panel nx-spinwin-panel">
      {game==="wheel"?<>
        <h2>Pick a winning number</h2><p className="muted">The demo draws one number from 0 to 9. Choose one or more numbers.</p>
        <div className="nx-wheel-stage"><div className="nx-wheel-pointer">▼</div><div className="nx-wheel-disc" style={{transform:"rotate("+wheelRotation+"deg)"}}>{Array.from({length:10},(_,n)=><div key={n} className={"nx-wheel-number "+(pick.split(",").includes(String(n))?"chosen":"")} style={{transform:"translate(-50%,-50%) rotate("+n*36+"deg) translateY(-112px) rotate("+(-n*36)+"deg)"}}>{n}</div>)}</div><div className="nx-wheel-hub"><Sparkles size={23}/></div></div><div className="nx-spinwin-numbergrid">{Array.from({length:10},(_,n)=>{const selected=pick.split(",").includes(String(n));return <button type="button" disabled={busy} key={n} className={selected?"selected":""} onClick={()=>{const values=pick.split(",").filter(Boolean);const next=selected?values.filter(v=>v!==String(n)):[...values,String(n)].slice(-5);setPick(next.join(",")||String(n));setResult(null);}}>{n}</button>;})}</div>
        <p className="muted small">Selected: {pick.split(",").filter(Boolean).join(", ")||"None"} · {Math.max(1,pick.split(",").filter(Boolean).length)} of 10 numbers</p>
      </>:<>
        <h2>Lucky Number</h2><p className="muted">Choose a difficulty, then predict the number drawn.</p>
        <div className="nx-spinwin-difficulties">{Object.entries(settings).map(([id,s])=><button type="button" key={id} disabled={busy} className={difficulty===id?"selected":""} onClick={()=>{setDifficulty(id);setPick("0");setResult(null);}}>{s.label}<small>1 in {s.range}</small></button>)}</div>
        <div className={"nx-lucky-reveal "+(busy?"rolling":"")}><span className="nx-lucky-caption">{busy?"Finding your number…":"Your lucky number"}</span><strong>{rollingNumber===null?"?":rollingNumber}</strong><span className="nx-lucky-range">0 — {settings[difficulty].range-1}</span></div><label className="nx-spinwin-label">Your prediction (0–{settings[difficulty].range-1})<input disabled={busy} type="number" min="0" max={settings[difficulty].range-1} value={pick} onChange={e=>{setPick(e.target.value);setResult(null);}} /></label>
      </>}
      <label className="nx-spinwin-label">Practice stake (minimum KSh 50,000)<input type="number" min="50000" step="1000" value={stake} onChange={e=>setStake(e.target.value)}/></label>
      <div className="nx-spinwin-payout"><span>Potential total return</span><strong>{fmt(valid?Math.floor(amount*multiplier):0)}</strong><small>Indicative demo multiplier: {multiplier}× including the stake.</small></div>
      {notice&&<div className="notice">{notice}</div>}
      <button type="button" className="primary nx-spinwin-play" disabled={!valid||busy||(game==="number"&&(!Number.isInteger(Number(pick))||Number(pick)<0||Number(pick)>=settings[difficulty].range))} onClick={play}>{busy?"Drawing…":game==="wheel"?"Spin practice wheel":"Play practice round"}</button>
      {result&&<div className={"nx-spinwin-result "+(result.won?"won":"lost")}><div className="nx-spinwin-result-icon">{result.won?<Trophy size={28}/>:<Sparkles size={28}/>}</div><b>{result.won?"You got it!":"Not this time"}</b><strong>Number drawn: {result.number}</strong><span>{result.won?"Practice return: "+fmt(result.payout):"Your practice stake was used."}</span></div>}
    </div>
    <div className="panel nx-spinwin-history"><h2>Recent practice rounds</h2>{history.length?history.map(row=><div className="nx-spinwin-history-row" key={row.id}><span>{row.game==="wheel"?"Spin the Wheel":"Lucky Number"} · drew {row.number}</span><b>{row.won?"Won "+fmt(row.payout):"No win"}</b></div>):<p className="muted">Your demo rounds will appear here.</p>}</div>
    <p className="muted small nx-spinwin-disclaimer"><Info size={14}/> Simulated results and credits are for interface testing only. They have no cash value.</p>
  </section>;
}
