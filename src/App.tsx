import {useEffect,useMemo,useState} from "react";
import {Activity,ChevronDown,ChevronRight,Coins,Gift,Gamepad2,Home,Menu,Search,ShieldCheck,Sparkles,Trophy,UserRound,Wallet,Grid3X3,MessageCircle} from "lucide-react";
type Round={id:number;time:string;bet:number;win:number;result:string};
type Game={name:string;category:string;art:string;tone:string;studio:string;date:string;active?:boolean};
const API="https://bnjot777-api.kodokzganz.workers.dev",fmt=(n:number)=>n.toLocaleString("id-ID"),today=()=>new Date().toLocaleDateString("en-CA");
const games:Game[]=[
{name:"Nebula Reels",category:"SLOTS",art:"✦",tone:"nebula",studio:"BNJOT ORIGINAL",date:"DEC 2026",active:true},
{name:"Sugar Orbit",category:"PUZZLE",art:"🍬",tone:"sugar",studio:"BNJOT POP",date:"COMING SOON"},
{name:"Mahjong Matrix",category:"TILE MATCH",art:"▦",tone:"mahjong",studio:"BNJOT ORIGINAL",date:"COMING SOON"},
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
const[credits,setCredits]=useState(10000),[playerId,setPlayerId]=useState(""),[apiReady,setApiReady]=useState(false),[bet,setBet]=useState(100),[spinning,setSpinning]=useState(false),[grid,setGrid]=useState<string[][]>([["☄","🌙","🪐","💎","👑"],["🌙","🪐","💎","👑","✦"],["🪐","💎","👑","✦","☄"]]),[wins,setWins]=useState<any[]>([]),[history,setHistory]=useState<Round[]>(historyLoad),[notice,setNotice]=useState("Welcome to BNJOT777 Virtual Arcade."),[daily,setDaily]=useState(()=>localStorage.getItem("bnjot777-daily")===today()),[menu,setMenu]=useState(false),[tab,setTab]=useState("home"),[query,setQuery]=useState(""),[cat,setCat]=useState("ALL GAMES"),[studio,setStudio]=useState("ALL STUDIOS"),[shown,setShown]=useState(6),[lang,setLang]=useState("ID"),[unit,setUnit]=useState("VIRTUAL CR");
const total=useMemo(()=>history.reduce((s,r)=>s+r.win,0),[history]);
const filtered=useMemo(()=>games.filter(g=>(cat==="ALL GAMES"||g.category===cat)&&(studio==="ALL STUDIOS"||g.studio===studio)&&g.name.toLowerCase().includes(query.toLowerCase().trim())),[cat,studio,query]);
useEffect(()=>{let live=true;(async()=>{try{let id=localStorage.getItem("bnjot777-player-id")||"";if(!id){const r=await fetch(API+"/api/players/guest",{method:"POST"}),d=await r.json();if(!r.ok)throw Error(d.error);id=d.player.id;localStorage.setItem("bnjot777-player-id",id)}let r=await fetch(API+"/api/wallet?playerId="+encodeURIComponent(id)),d=await r.json();if(r.status===404){const c=await fetch(API+"/api/players/guest",{method:"POST"}),x=await c.json();id=x.player.id;localStorage.setItem("bnjot777-player-id",id);r=await fetch(API+"/api/wallet?playerId="+encodeURIComponent(id));d=await r.json()}if(!r.ok)throw Error(d.error);const ar=await fetch(API+"/api/activity?playerId="+encodeURIComponent(id)),ad=await ar.json();if(!live)return;setPlayerId(id);setCredits(d.wallet.balance);if(ar.ok&&Array.isArray(ad.sessions))setHistory(ad.sessions.map((x:any)=>{let p:any={};try{p=JSON.parse(x.result_json||"{}")}catch{}return{id:x.id,time:new Date(x.created_at.replace(" ","T")+"Z").toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"}),bet:x.wager,win:x.payout,result:p.grid?p.grid.flat().join(" "):(p.symbols||["✦"]).join(" ")}}));setApiReady(true);setNotice("Virtual wallet connected.")}catch(e){if(live)setNotice(e instanceof Error?e.message:"API unavailable")}})();return()=>{live=false}},[]);
useEffect(()=>{localStorage.setItem("bnjot777-credits",String(credits));localStorage.setItem("bnjot777-history",JSON.stringify(history));localStorage.setItem("bnjot777-daily",daily?today():"")},[credits,history,daily]);
function go(id:string){setTab(id);setMenu(false);document.getElementById(id)?.scrollIntoView({behavior:"smooth"})}
async function spin(){if(spinning||!apiReady||credits<bet||!playerId)return;setSpinning(true);setNotice("Starting demo round...");try{const r=await fetch(API+"/api/slots/spin",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({playerId,wager:bet})}),d=await r.json();if(!r.ok)throw Error(d.error||"Spin failed");setGrid(d.session.grid);setWins(d.session.wins||[]);setCredits(d.balance);setHistory(h=>[{id:Date.now(),time:new Date().toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"}),bet:d.session.wager,win:d.session.payout,result:d.session.grid.map((x:string[])=>x.join("")).join(" ")},...h].slice(0,8));setNotice(d.session.payout?"+"+fmt(d.session.payout)+" VIRTUAL CREDITS · "+d.session.wins.length+" LINES":"No match this round. Try again.")}catch(e){setNotice(e instanceof Error?e.message:"Spin failed")}finally{setSpinning(false)}}
async function bonus(){if(daily||!playerId||!apiReady)return;try{const r=await fetch(API+"/api/daily-bonus",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({playerId})}),d=await r.json();if(!r.ok){if(r.status===409)setDaily(true);throw Error(d.error)}setCredits(d.balance);setDaily(true);setNotice("Daily reward: +"+fmt(d.bonus)+" virtual credits.")}catch(e){setNotice(e instanceof Error?e.message:"Bonus unavailable")}}
return <div className="app-shell directory-shell">
<header className="directory-header">
  <a className="directory-brand" href="#home"><span className="directory-logo">B</span><span>BNJOT<span>777</span></span></a>
  <nav><a href="#games" className="nav-current">GAMES</a><a href="#play" onClick={()=>setTab("play")}>DEMO PLAY</a><a href="#rewards">DAILY REWARD</a></nav>
  <div className="directory-account"><span className="server-dot"/><span className="account-label">GUEST ACCOUNT</span><b>{fmt(credits)} <small>VCR</small></b><button onClick={()=>go("activity")} aria-label="View account activity"><UserRound size={17}/></button></div>
</header>
<main id="home" className="directory-main">
  <section className="directory-intro" id="games">
    <div className="directory-breadcrumb">BNJOT777 <span>/</span> GAMES</div>
    <div className="directory-heading"><div><div className="directory-overline">THE ORIGINAL ARCADE COLLECTION</div><h1>SLOTS</h1><p>Find your next favourite game.</p></div><div className="directory-intro-note"><span>01 / 012</span><b>DISCOVER THE COLLECTION</b><small>Original virtual games, made for play.</small></div></div>
    <div className="directory-filters">
      <label><span>LANGUAGE</span><select value={lang} onChange={e=>setLang(e.target.value)}><option value="ID">Bahasa Indonesia</option><option value="EN">English</option></select></label>
      <label><span>STUDIO</span><select value={studio} onChange={e=>{setStudio(e.target.value);setShown(6)}}><option>ALL STUDIOS</option><option>BNJOT ORIGINAL</option><option>BNJOT POP</option></select></label>
      <div className="directory-search"><Search size={17}/><input value={query} onChange={e=>{setQuery(e.target.value);setShown(6)}} placeholder="Search games" aria-label="Search games"/>{query&&<button onClick={()=>setQuery("")}>×</button>}</div>
      <button className="directory-search-button" onClick={()=>setShown(6)}>SEARCH</button>
    </div>
    <div className="directory-categories">{categories.map(c=><button key={c} className={cat===c?"active":""} onClick={()=>{setCat(c);setShown(6)}}>{c}</button>)}</div>
    <div className="directory-resultline"><span>{filtered.length} GAMES</span><span>ALL GAMES ARE FREE TO PLAY WITH VIRTUAL CREDITS</span></div>
    <div className="directory-grid">{filtered.slice(0,shown).map((g,i)=><article className={"directory-card "+g.tone} key={g.name}>
      <button className="directory-cover" onClick={()=>g.active?go("play"):setNotice(g.name+" is coming soon.")} aria-label={"Open "+g.name}>
        <span className="cover-number">{String(i+1).padStart(2,"0")}</span><span className="cover-orbit orbit-a"/><span className="cover-orbit orbit-b"/><span className="cover-glow"/>
        <span className="cover-art-title">{g.name}</span><span className="cover-art-sub">BNJOT ORIGINAL GAME</span><span className="cover-play">{g.active?"PLAY DEMO":"COMING SOON"}</span>
      </button>
      <div className="directory-card-meta"><div><small>{g.category} · {g.date}</small><h3>{g.name}</h3></div><span>{g.studio==="BNJOT POP"?"POP":"ORIGINAL"}</span></div>
    </article>)}</div>
    {filtered.length===0?<div className="empty-catalog">No games found. Try another search.</div>:shown<filtered.length?<button className="directory-load" onClick={()=>setShown(v=>v+6)}>LOAD MORE GAMES <ChevronDown size={16}/></button>:null}
  </section>
  <section className="directory-demo" id="play"><div className="directory-section-head"><div><span>BNJOT ORIGINAL · 001</span><h2>Nebula Reels <small>DEMO</small></h2></div><p>Play with free virtual credits only.</p></div>
    <div className="game-console"><div className="console-top"><span>NEBULA REELS · COSMIC TREASURE</span><span>5×3 SLOT ENGINE / DEMO</span></div><div className="reel-stage"><div className="slot-machine"><div className="slot-topline"><span>✦ COSMIC TREASURE ✦</span><span>5 REELS · 3 ROWS</span></div><div className="slot-grid">{grid.map((row,ri)=><div className="slot-row" key={ri}>{row.map((s,ci)=><div className={(spinning?"slot-cell rolling":"slot-cell")+(wins.some((w:any)=>w.line===ri+1)?" hit":"")} key={ci}>{s}</div>)}</div>)}</div><div className="slot-paylines"><span>PAYLINES</span><b>5 ACTIVE</b><span>3+ MATCH LEFT TO RIGHT</span></div></div><div className="reel-caption">MATCH SYMBOLS FROM LEFT TO RIGHT</div></div><div className="game-controls"><div className="bet-control"><label>VIRTUAL CREDIT BET</label><div className="bet-stepper"><button onClick={()=>setBet(v=>Math.max(50,v-50))} disabled={spinning}>−</button><strong>{fmt(bet)} <small>CR</small></strong><button onClick={()=>setBet(v=>Math.min(1000,v+50))} disabled={spinning}>+</button></div><div className="bet-presets">{[100,250,500,1000].map(v=><button className={bet===v?"selected":""} key={v} onClick={()=>setBet(v)} disabled={spinning}>{v}</button>)}</div></div><button className="spin-btn" onClick={spin} disabled={!apiReady||spinning||credits<bet}>{spinning?"PLAYING...":<><Sparkles size={17}/> PLAY DEMO</>}</button></div><div className="game-note"><span>{notice}</span><span>{apiReady?"CONNECTED":"WAITING FOR SERVER"}</span></div></div>
  </section>
  <section className="directory-account-panels" id="rewards"><div className="directory-reward"><Gift size={22}/><span>DAILY REWARD</span><h2>+250 <small>VIRTUAL CREDITS</small></h2><p>Claim your free daily play credits.</p><button onClick={bonus} disabled={!apiReady||daily}>{daily?"CLAIMED TODAY":"CLAIM DAILY BONUS"}</button></div><div className="directory-history" id="activity"><div><span>PLAYER ACCOUNT</span><h2>Recent activity</h2></div>{history.length===0?<p>No play sessions yet.</p>:history.slice(0,5).map(r=><div className="directory-history-row" key={r.id}><span>{r.time}</span><b>Nebula Reels</b><strong className={r.win?"win":"loss"}>{r.win?"+":"−"}{fmt(r.win||r.bet)} CR</strong></div>)}</div></section>
  <div className="directory-disclaimer"><ShieldCheck size={17}/><span>Virtual credits have no monetary value and cannot be purchased, redeemed, exchanged or withdrawn.</span><span>{apiReady?"SERVER ONLINE":"CONNECTING"}</span></div>
</main>
<footer className="directory-footer"><a href="#home">BNJOT<span>777</span></a><span>© 2026 BNJOT777 · VIRTUAL ARCADE</span><span>PLAY FOR FUN</span></footer>
</div>}
