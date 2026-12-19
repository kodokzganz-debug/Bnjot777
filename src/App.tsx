import {useEffect,useMemo,useState} from "react";
import {Activity,ChevronDown,ChevronRight,Coins,Gift,Gamepad2,Home,Menu,Search,ShieldCheck,Sparkles,Trophy,UserRound,Wallet,Grid3X3,MessageCircle} from "lucide-react";
type Round={id:number;time:string;bet:number;win:number;result:string};
type Game={name:string;category:string;art:string;tone:string;studio:string;date:string;active?:boolean};
const API="https://bnjot777-api.kodokzganz.workers.dev",fmt=(n:number)=>n.toLocaleString("id-ID"),today=()=>new Date().toISOString().slice(0,10);
const games:Game[]=[
{name:"Mahjong Matrix",category:"SLOTS",art:"發",tone:"mahjong",studio:"BNJOT ORIGINAL",date:"DEC 2026",active:true},
{name:"Sugar Orbit",category:"PUZZLE",art:"🍬",tone:"sugar",studio:"BNJOT POP",date:"COMING SOON"},
{name:"Nebula Reels",category:"ARCADE",art:"✦",tone:"nebula",studio:"BNJOT ORIGINAL",date:"COMING SOON"},
{name:"Dragon's Vault",category:"SLOTS",art:"🐉",tone:"dragon",studio:"BNJOT ORIGINAL",date:"COMING SOON"},
{name:"Ice Escape",category:"ADVENTURE",art:"❄",tone:"ice",studio:"BNJOT POP",date:"COMING SOON"},
{name:"Lucky Comet",category:"ARCADE",art:"☄",tone:"comet",studio:"BNJOT ORIGINAL",date:"COMING SOON"},
{name:"Solar Bloom",category:"SLOTS",art:"☼",tone:"solar",studio:"BNJOT ORIGINAL",date:"COMING SOON"},
{name:"Pixel Raiders",category:"ARCADE",art:"◈",tone:"pixel",studio:"BNJOT POP",date:"COMING SOON"},
{name:"Moonlit Garden",category:"PUZZLE",art:"☾",tone:"moon",studio:"BNJOT ORIGINAL",date:"COMING SOON"},
{name:"Crystal Current",category:"ADVENTURE",art:"◇",tone:"crystal",studio:"BNJOT POP",date:"COMING SOON"},
{name:"Temple of Tides",category:"STRATEGY",art:"♜",tone:"temple",studio:"BNJOT ORIGINAL",date:"COMING SOON"},
{name:"Starforge",category:"SLOTS",art:"✧",tone:"starforge",studio:"BNJOT POP",date:"COMING SOON"}];
const categories=["ALL GAMES","SLOTS","ARCADE","PUZZLE","TILE MATCH","ADVENTURE","STRATEGY"];
function historyLoad():Round[]{try{return JSON.parse(localStorage.getItem("bnjot777-history")||"[]").slice(0,8)}catch{return[]}}
export default function App(){
const[credits,setCredits]=useState(10000),[playerId,setPlayerId]=useState(""),[apiReady,setApiReady]=useState(false),[bet,setBet]=useState(100),[spinning,setSpinning]=useState(false),[grid,setGrid]=useState<string[][]>([["●","發","🀄","八","竹"],["竹","●","中","發","●"],["八","🀄","竹","中","發"],["發","竹","●","🀄","八"],["🀄","中","發","●","竹"]]),[wins,setWins]=useState<any[]>([]),[history,setHistory]=useState<Round[]>(historyLoad),[notice,setNotice]=useState("Welcome to BNJOT777 Virtual Arcade."),[daily,setDaily]=useState(()=>localStorage.getItem("bnjot777-daily")===today()),[menu,setMenu]=useState(false),[tab,setTab]=useState("home"),[query,setQuery]=useState(""),[cat,setCat]=useState("ALL GAMES"),[studio,setStudio]=useState("ALL STUDIOS"),[shown,setShown]=useState(6),[lang,setLang]=useState("ID"),[unit,setUnit]=useState("VIRTUAL CR");
const total=useMemo(()=>history.reduce((s,r)=>s+r.win,0),[history]);
const filtered=useMemo(()=>games.filter(g=>(cat==="ALL GAMES"||g.category===cat)&&(studio==="ALL STUDIOS"||g.studio===studio)&&g.name.toLowerCase().includes(query.toLowerCase().trim())),[cat,studio,query]);
useEffect(()=>{let live=true;(async()=>{try{let id=localStorage.getItem("bnjot777-player-id")||"";if(!id){const r=await fetch(API+"/api/players/guest",{method:"POST"}),d=await r.json();if(!r.ok)throw Error(d.error);id=d.player.id;localStorage.setItem("bnjot777-player-id",id)}let r=await fetch(API+"/api/wallet?playerId="+encodeURIComponent(id)),d=await r.json();if(r.status===404){const c=await fetch(API+"/api/players/guest",{method:"POST"}),x=await c.json();id=x.player.id;localStorage.setItem("bnjot777-player-id",id);r=await fetch(API+"/api/wallet?playerId="+encodeURIComponent(id));d=await r.json()}if(!r.ok)throw Error(d.error);const ar=await fetch(API+"/api/activity?playerId="+encodeURIComponent(id)),ad=await ar.json();if(!live)return;setPlayerId(id);setCredits(d.wallet.balance);if(ar.ok&&Array.isArray(ad.sessions))setHistory(ad.sessions.map((x:any)=>{let p:any={};try{p=JSON.parse(x.result_json||"{}")}catch{}return{id:x.id,time:new Date(x.created_at.replace(" ","T")+"Z").toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"}),bet:x.wager,win:x.payout,result:p.grid?p.grid.flat().join(" "):(p.symbols||["✦"]).join(" ")}}));setApiReady(true);setNotice("Virtual wallet connected.")}catch(e){if(live)setNotice(e instanceof Error?e.message:"API unavailable")}})();return()=>{live=false}},[]);
useEffect(()=>{localStorage.setItem("bnjot777-credits",String(credits));localStorage.setItem("bnjot777-history",JSON.stringify(history));localStorage.setItem("bnjot777-daily",daily?today():"")},[credits,history,daily]);
function go(id:string){setTab(id);setMenu(false);document.getElementById(id)?.scrollIntoView({behavior:"smooth"})}
async function spin(){if(spinning||!apiReady||credits<bet||!playerId)return;setSpinning(true);setNotice("Starting demo round...");try{const r=await fetch(API+"/api/slots/spin",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({playerId,wager:bet})}),d=await r.json();if(!r.ok)throw Error(d.error||"Spin failed");setGrid(d.session.grid);setWins(d.session.wins||[]);setCredits(d.balance);setHistory(h=>[{id:Date.now(),time:new Date().toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"}),bet:d.session.wager,win:d.session.payout,result:d.session.grid.map((x:string[])=>x.join("")).join(" ")},...h].slice(0,8));setNotice(d.session.payout?"+"+fmt(d.session.payout)+" VIRTUAL CREDITS · "+d.session.wins.length+" LINES":"No match this round. Try again.")}catch(e){setNotice(e instanceof Error?e.message:"Spin failed")}finally{setSpinning(false)}}
async function bonus(){if(daily||!playerId||!apiReady)return;try{const r=await fetch(API+"/api/daily-bonus",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({playerId})}),d=await r.json();if(!r.ok){if(r.status===409)setDaily(true);throw Error(d.error)}setCredits(d.balance);setDaily(true);setNotice("Daily reward: +"+fmt(d.bonus)+" virtual credits.")}catch(e){setNotice(e instanceof Error?e.message:"Bonus unavailable")}}
return <div className="app-shell pp-catalog">
<header className="pp-header">
 <a className="pp-brand" href="#home"><span className="pp-mark">B</span><b>BNJOT<span>777</span></b></a>
 <nav className="pp-nav"><a href="#home">HOME</a><div className="pp-nav-products">GAMES <ChevronDown size={12}/><div className="pp-dropdown"><a href="#games">Slots</a><a href="#play">Demo Arcade</a><a href="#rewards">Daily rewards</a></div></div><a href="#play">DEMO PLAY</a><a href="#activity">PLAYER AREA</a></nav>
 <div className="pp-header-wallet"><span className="pp-live-dot"/><span>VIRTUAL WALLET</span><b>{fmt(credits)} <small>VCR</small></b></div>
 <button className="pp-mobile-menu" onClick={()=>setMenu(v=>!v)}><Menu size={20}/></button>
</header>
{menu&&<div className="pp-mobile-links"><a href="#games" onClick={()=>setMenu(false)}>Games</a><a href="#play" onClick={()=>setMenu(false)}>Demo play</a><a href="#activity" onClick={()=>setMenu(false)}>Player area</a></div>}
<main id="home" className="pp-main">
 <section className="pp-catalog" id="games">
  <div className="pp-title-block"><h1>SLOTS</h1><p>Find out more about our games</p></div>
  <div className="pp-filter-panel">
   <label><span>SHOW GAMES IN</span><select value={lang} onChange={e=>setLang(e.target.value)}><option value="EN">English</option><option value="ID">Bahasa Indonesia</option></select></label>
   <label><span>PLAY CREDITS</span><select value={unit} onChange={e=>setUnit(e.target.value)}><option value="VIRTUAL CR">Virtual credits</option></select></label>
   <label><span>STUDIO</span><select value={studio} onChange={e=>{setStudio(e.target.value);setShown(6)}}><option value="ALL STUDIOS">All</option><option value="BNJOT ORIGINAL">BNJOT Original</option><option value="BNJOT POP">BNJOT POP</option></select></label>
   <div className="pp-search"><input value={query} onChange={e=>{setQuery(e.target.value);setShown(6)}} placeholder="Search Games" aria-label="Search Games"/><button onClick={()=>setShown(6)}>SEARCH</button></div>
  </div>
  <div className="pp-game-grid">{filtered.slice(0,shown).map((g,i)=><article className={"pp-game-card "+g.tone} key={g.name}>
   <button className="pp-game-art" onClick={()=>g.active?go("play"):setNotice(g.name+" is coming soon.")} aria-label={"Open "+g.name}>
    <span className="pp-art-backdrop"/><span className="pp-art-ring ring-one"/><span className="pp-art-ring ring-two"/><span className="pp-art-spark spark-one">✦</span><span className="pp-art-spark spark-two">✧</span><span className="pp-art-symbol">{g.art}</span><span className="pp-art-word">{g.name}</span><span className="pp-art-cta">{g.active?"PLAY DEMO":"COMING SOON"}</span>
   </button>
   <div className="pp-game-caption"><span>{g.date==="COMING SOON"?"COMING SOON":g.date}</span><h2>{g.name}</h2></div>
  </article>)}</div>
  {filtered.length===0?<p className="pp-empty">No games found. Try another search.</p>:shown<filtered.length?<button className="pp-load-more" onClick={()=>setShown(v=>v+6)}>LOAD MORE GAMES <ChevronDown size={15}/></button>:null}
 </section>
 <section className="pp-demo" id="play"><div className="pp-section-title"><div><small>BNJOT ORIGINAL · FEATURED GAME</small><h2>Mahjong Matrix</h2></div><span>VIRTUAL CREDITS ONLY</span></div>
  <div className="game-console mahjong-console"><div className="console-top"><span>MAHJONG MATRIX · DRAGON TREASURE</span><span>5 REELS · 3 ROWS / DEMO</span></div><div className="reel-stage mahjong-stage"><div className="slot-machine mahjong-machine"><div className="slot-topline"><span>🐉 DRAGON TREASURE 🐉</span><span>5 REELS · 3 ROWS</span></div><div className="mahjong-multiplier"><b>×1</b><b>×2</b><b>×3</b><b>×5</b></div><div className="slot-grid">{grid.map((row,ri)=><div className="slot-row" key={ri}>{row.map((s,ci)=><div className={(spinning?"slot-cell rolling":"slot-cell")+(wins.some((w:any)=>w.line===ri+1)?" hit":"")} key={ci}>{s}</div>)}</div>)}</div><div className="mahjong-win">WIN <strong>{fmt(wins.reduce((sum:number,w:any)=>sum+w.payout,0))} CR</strong></div><div className="slot-paylines"><span>WAYS TO WIN</span><b>5 ACTIVE LINES</b><span>3+ MATCH LEFT TO RIGHT</span></div></div><div className="reel-caption">MATCH THE MAHJONG TILES FROM LEFT TO RIGHT</div></div><div className="game-controls mahjong-controls"><div className="bet-control"><label>BET · VIRTUAL CREDITS</label><div className="bet-stepper"><button onClick={()=>setBet(v=>Math.max(50,v-50))} disabled={spinning}>−</button><strong>{fmt(bet)} <small>CR</small></strong><button onClick={()=>setBet(v=>Math.min(1000,v+50))} disabled={spinning}>+</button></div><div className="bet-presets">{[100,250,500,1000].map(v=><button className={bet===v?"selected":""} key={v} onClick={()=>setBet(v)} disabled={spinning}>{v}</button>)}</div></div><button className="spin-btn mahjong-spin" onClick={spin} disabled={!apiReady||spinning||credits<bet}>{spinning?"SPINNING...":<><Sparkles size={17}/> SPIN</>}</button></div><div className="game-note"><span>{notice}</span><span>{apiReady?"CONNECTED":"WAITING FOR SERVER"}</span></div></div>
 </section>
 <section className="pp-player-area" id="rewards"><div className="pp-reward"><Gift size={22}/><div><small>DAILY REWARD</small><h2>+250 VIRTUAL CREDITS</h2><p>Claim free credits once a day.</p></div><button onClick={bonus} disabled={!apiReady||daily}>{daily?"CLAIMED TODAY":"CLAIM REWARD"}</button></div><div className="pp-history" id="activity"><div><small>PLAYER AREA</small><h2>Recent activity</h2></div>{history.length===0?<p>No play sessions yet.</p>:history.slice(0,5).map(r=><div className="directory-history-row" key={r.id}><span>{r.time}</span><b>Mahjong Matrix</b><strong className={r.win?"win":"loss"}>{r.win?"+":"−"}{fmt(r.win||r.bet)} CR</strong></div>)}</div></section>
 <div className="pp-disclaimer"><ShieldCheck size={16}/><span>Virtual credits have no monetary value and cannot be purchased, redeemed, exchanged or withdrawn.</span></div>
</main>
<footer className="pp-footer"><b>BNJOT<span>777</span></b><span>© 2026 BNJOT777</span><span>VIRTUAL ARCADE · PLAY FOR FUN</span></footer>
</div>}
