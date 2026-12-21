import React,{useEffect,useMemo,useState} from "react";
import {Activity,ArrowUpRight,BookOpen,Clock3,Info,RefreshCw,ShieldCheck,TrendingUp} from "lucide-react";
const WATCHLIST=[
 {symbol:"FX:EURUSD",label:"EUR / USD",name:"Euro · US Dollar",kind:"Forex"},
 {symbol:"FX:GBPUSD",label:"GBP / USD",name:"British Pound · US Dollar",kind:"Forex"},
 {symbol:"FX:USDJPY",label:"USD / JPY",name:"US Dollar · Japanese Yen",kind:"Forex"},
 {symbol:"OANDA:XAUUSD",label:"XAU / USD",name:"Gold · US Dollar",kind:"Metals"},
 {symbol:"BINANCE:BTCUSDT",label:"BTC / USDT",name:"Bitcoin · Tether",kind:"Crypto"},
 {symbol:"BINANCE:ETHUSDT",label:"ETH / USDT",name:"Ethereum · Tether",kind:"Crypto"},
 {symbol:"NASDAQ:NDX",label:"NASDAQ 100",name:"US Technology Index",kind:"Indices"},
 {symbol:"SP:SPX",label:"S&P 500",name:"US Large-Cap Index",kind:"Indices"}
];
const FRAMES=[["1","1m"],["5","5m"],["15","15m"],["60","1h"],["240","4h"],["D","1D"]];
const CURRENCIES=["KES","USD","EUR","GBP","JPY","CHF","AUD","CAD"];
const format=(n,c)=>new Intl.NumberFormat(undefined,{style:"currency",currency:c,maximumFractionDigits:c==="JPY"?0:2}).format(Number(n)||0);
export default function NexoraMarkets({me}){
 const [asset,setAsset]=useState(WATCHLIST[0]),[frame,setFrame]=useState("15"),[currency,setCurrency]=useState("KES"),[rates,setRates]=useState({KES:1}),[rateUpdated,setRateUpdated]=useState(""),[rateState,setRateState]=useState("loading"),[category,setCategory]=useState("All"),[refreshKey,setRefreshKey]=useState(0);
 const [practiceDirection,setPracticeDirection]=useState("UP"),[practiceExpiry,setPracticeExpiry]=useState("5m"),[practiceNote,setPracticeNote]=useState(""),[practiceRows,setPracticeRows]=useState([]),[clock,setClock]=useState(Date.now());
 useEffect(()=>{try{const saved=JSON.parse(localStorage.getItem("nexora-markets-practice-v1")||"[]");if(Array.isArray(saved))setPracticeRows(saved.slice(0,30));}catch{}},[]);
 useEffect(()=>{try{localStorage.setItem("nexora-markets-practice-v1",JSON.stringify(practiceRows));}catch{}},[practiceRows]);
 useEffect(()=>{const timer=setInterval(()=>setClock(Date.now()),1000);return()=>clearInterval(timer)},[]);
 const recordPractice=()=>{const row={id:crypto.randomUUID(),symbol:asset.symbol,label:asset.label,direction:practiceDirection,expiry:practiceExpiry,createdAt:Date.now(),note:practiceNote.trim(),result:"OPEN"};setPracticeRows(rows=>[row,...rows].slice(0,30));setPracticeNote("");};
 const markPractice=(id,result)=>setPracticeRows(rows=>rows.map(row=>row.id===id?{...row,result,markedAt:Date.now()}:row));
 const expiryMs=row=>row.createdAt+({ "1m":60000,"5m":300000,"15m":900000,"1h":3600000 }[row.expiry]||300000);
 const remaining=row=>Math.max(0,expiryMs(row)-clock);
 useEffect(()=>{let alive=true;fetch("https://open.er-api.com/v6/latest/KES",{cache:"no-store"}).then(r=>{if(!r.ok)throw new Error("FX unavailable");return r.json()}).then(d=>{if(!alive||d.result!=="success")return;setRates({KES:1,...d.rates});setRateUpdated(d.time_last_update_utc||"");setRateState("live")}).catch(()=>{if(alive)setRateState("unavailable")});return()=>{alive=false}},[]);
 const visible=useMemo(()=>WATCHLIST.filter(x=>category==="All"||x.kind===category),[category]);
 const balanceKES=Number(me?.wallet?.balance||0),converted=balanceKES*(Number(rates[currency])||1);
 const chartUrl="https://www.tradingview.com/widgetembed/?symbol="+encodeURIComponent(asset.symbol)+"&interval="+encodeURIComponent(frame)+"&theme=dark&style=1&locale=en&toolbar_bg=%230b1424&hide_top_toolbar=false&hide_legend=false&saveimage=false&calendar=false&hide_volume=true&allow_symbol_change=true&details=true&hotlist=false&symboledit=true&studies=[]&autosize=true";
 return <section className="nx-markets">
  <div className="nx-markets-hero"><div><span className="nx-markets-kicker"><Activity size={14}/> LIVE MARKET MONITOR</span><h1>NEXORA Markets</h1><p>Explore global markets, follow price action and build your market knowledge.</p></div><div className="nx-markets-live"><i/> Live chart feed <small>via TradingView</small></div></div>
  <div className="nx-markets-notice"><Info size={17}/><span><b>Markets preview.</b> Charts are for information and learning. Cash predictions and wallet-funded trades are not enabled in this release.</span></div>
  <div className="nx-markets-toolbar"><label>Display currency<select value={currency} onChange={e=>setCurrency(e.target.value)}>{CURRENCIES.map(c=><option key={c}>{c}</option>)}</select></label><div className="nx-markets-wallet"><small>Your Nexora wallet · KES base</small><strong>{format(balanceKES,"KES")}</strong><span>{currency==="KES"?"Wallet shown in KES":"Indicative display equivalent: "+format(converted,currency)}</span></div><div className="nx-markets-rate"><span className={rateState==="live"?"ok":""}>{rateState==="live"?"FX display rates updated":"FX conversion "+rateState}</span>{rateUpdated&&<small>{rateUpdated}</small>}</div></div>
  <div className="nx-markets-grid"><aside className="nx-markets-watch"><div className="nx-markets-panel-title"><div><small>MARKET WATCH</small><b>Instruments</b></div><button type="button" onClick={()=>setRefreshKey(x=>x+1)} aria-label="Refresh chart"><RefreshCw size={16}/></button></div><div className="nx-markets-categories">{["All","Forex","Metals","Crypto","Indices"].map(x=><button key={x} className={category===x?"active":""} onClick={()=>setCategory(x)}>{x}</button>)}</div>{visible.map(x=><button type="button" key={x.symbol} className={"nx-market-asset "+(asset.symbol===x.symbol?"selected":"")} onClick={()=>setAsset(x)}><span><b>{x.label}</b><small>{x.name}</small></span><em>{x.kind}</em></button>)}</aside>
   <div className="nx-markets-chart-panel"><div className="nx-markets-chart-head"><div><span className="nx-markets-kicker">{asset.kind.toUpperCase()}</span><h2>{asset.label}</h2><p>{asset.name}</p></div><div className="nx-markets-timeframes">{FRAMES.map(([v,l])=><button key={v} className={frame===v?"active":""} onClick={()=>setFrame(v)}>{l}</button>)}</div></div><div className="nx-markets-chart-frame"><iframe key={asset.symbol+"-"+frame+"-"+refreshKey} title={asset.label+" live chart"} src={chartUrl} loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade"/></div><div className="nx-markets-chart-foot"><span><span className="nx-markets-dot"/> Chart supplied by TradingView</span><a href={"https://www.tradingview.com/chart/?symbol="+encodeURIComponent(asset.symbol)} target="_blank" rel="noreferrer">Open full chart <ArrowUpRight size={13}/></a></div></div>
  </div>
  <section className="nx-markets-practice">
   <div className="nx-markets-practice-head"><div><span className="nx-markets-kicker">PRACTICE MODE · NO CASH</span><h3>Market predictions journal</h3><p>Make a directional call, watch the live chart, then record whether your prediction was correct after the selected period. This is practice only—not a trade or a wallet transaction.</p></div><span className="nx-markets-demo-pill">DEMO ONLY</span></div>
   <div className="nx-markets-practice-form">
    <div className="nx-markets-practice-asset"><small>Selected instrument</small><b>{asset.label}</b><span>{asset.name}</span></div>
    <label>Direction<select value={practiceDirection} onChange={e=>setPracticeDirection(e.target.value)}><option value="UP">Price goes UP</option><option value="DOWN">Price goes DOWN</option></select></label>
    <label>Prediction period<select value={practiceExpiry} onChange={e=>setPracticeExpiry(e.target.value)}><option value="1m">1 minute</option><option value="5m">5 minutes</option><option value="15m">15 minutes</option><option value="1h">1 hour</option></select></label>
    <label className="nx-markets-practice-note">Notes (optional)<input value={practiceNote} onChange={e=>setPracticeNote(e.target.value)} maxLength={140} placeholder="Why do you expect this move?"/></label>
    <button type="button" onClick={recordPractice}>Record practice prediction</button>
   </div>
   <div className="nx-markets-practice-list"><div className="nx-markets-practice-list-head"><b>Your practice history</b><small>{practiceRows.length} / 30 saved on this device</small></div>
    {practiceRows.length===0?<div className="nx-markets-practice-empty">No predictions yet. Choose UP or DOWN to start practising.</div>:practiceRows.map(row=><article className="nx-markets-practice-row" key={row.id}><div className="nx-markets-practice-main"><b>{row.label}</b><span className={row.direction==="UP"?"up":"down"}>{row.direction==="UP"?"↑ UP":"↓ DOWN"} · {row.expiry}</span>{row.note&&<small>{row.note}</small>}</div><div className="nx-markets-practice-status">{row.result==="OPEN"?remaining(row)>0?<><b>In progress</b><small>{Math.ceil(remaining(row)/1000)}s remaining</small></>:<><b>Period complete</b><small>Compare the chart, then record result</small><div><button type="button" onClick={()=>markPractice(row.id,"CORRECT")}>Correct</button><button type="button" onClick={()=>markPractice(row.id,"INCORRECT")}>Incorrect</button></div></>:<b className={row.result==="CORRECT"?"up":"down"}>{row.result==="CORRECT"?"Marked correct":"Marked incorrect"}</b>}</div></article>)}
   </div>
   <p className="nx-markets-practice-foot">Practice records are stored only in this browser on this device. Results are self-marked against the chart; they are not independently verified or used to award money.</p>
  </section>
  <div className="nx-markets-learning"><div className="nx-markets-learn-icon"><BookOpen size={21}/></div><div><span className="nx-markets-kicker">MARKET LEARNING</span><h3>Learn before you predict</h3><p>Understand candlesticks, trends, support and resistance, risk management and the difference between a market quote and an executable price.</p></div><div className="nx-markets-learn-points"><span><TrendingUp size={15}/> Trend analysis</span><span><ShieldCheck size={15}/> Risk management</span><span><Clock3 size={15}/> Timeframes</span><span><Activity size={15}/> Price action</span></div></div>
  <p className="nx-markets-disclaimer">Market prices can move rapidly. Third-party chart data may be delayed or indicative. The currency selector changes display only; your Nexora wallet and all existing wallet records remain in KES. Practice predictions do not place trades or reserve, debit or credit funds.</p>
 </section>;
}
