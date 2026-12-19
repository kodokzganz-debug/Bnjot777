import { useEffect, useMemo, useState } from "react";
import { Activity, ChevronDown, CircleHelp, Coins, Crown, Gamepad2, History, Menu, ShieldCheck, Sparkles, Volume2, VolumeX, Wallet, Zap } from "lucide-react";

type Round = { id: number; time: string; bet: number; win: number; result: string };
const icons = ["✦", "♛", "☾", "♦", "⚡", "✧"];
const fmt = (n: number) => n.toLocaleString("id-ID");
const initialCredits = 10000;
const API_BASE = "https://bnjot777-api.kodokzganz.workers.dev";
const dailyBonus = 250;
const todayKey = () => new Date().toLocaleDateString("en-CA");
function loadNumber(key: string, fallback: number) { try { const value = Number(localStorage.getItem(key)); return Number.isFinite(value) && value >= 0 ? value : fallback; } catch { return fallback; } }
function loadHistory(): Round[] { try { const value = JSON.parse(localStorage.getItem("bnjot777-history") || "[]"); return Array.isArray(value) ? value.slice(0, 8) : []; } catch { return []; } }

export default function App() {
  const [credits, setCredits] = useState(() => loadNumber("bnjot777-credits", initialCredits));
  const [playerId, setPlayerId] = useState(() => { try { return localStorage.getItem("bnjot777-player-id") || ""; } catch { return ""; } });
  const [apiReady, setApiReady] = useState(false);
  const [bet, setBet] = useState(100);
  const [spinning, setSpinning] = useState(false);
  const [reels, setReels] = useState(["✦", "♛", "☾"]);
  const [history, setHistory] = useState<Round[]>(loadHistory);
  const [sound, setSound] = useState(false);
  const [notice, setNotice] = useState("Selamat datang di arcade virtual.");
  const [dailyClaimed, setDailyClaimed] = useState(() => { try { return localStorage.getItem("bnjot777-daily") === todayKey(); } catch { return false; } });
  const [mobileMenu, setMobileMenu] = useState(false);
  const totalWon = useMemo(() => history.reduce((sum, r) => sum + r.win, 0), [history]);

  useEffect(() => {
    let active = true;
    async function connect() {
      try {
        let currentId = "";
        try { currentId = localStorage.getItem("bnjot777-player-id") || ""; } catch {}
        if (!currentId) {
          const created = await fetch(API_BASE + "/api/players/guest", { method: "POST" });
          const createdData = await created.json();
          if (!created.ok) throw new Error(createdData.error || "Guest account creation failed");
          currentId = createdData.player.id;
          try { localStorage.setItem("bnjot777-player-id", currentId); } catch {}
        }
        let walletResponse = await fetch(API_BASE + "/api/wallet?playerId=" + encodeURIComponent(currentId));
        let walletData = await walletResponse.json();
        if (walletResponse.status === 404) {
          const created = await fetch(API_BASE + "/api/players/guest", { method: "POST" });
          const createdData = await created.json();
          if (!created.ok) throw new Error(createdData.error || "Guest account creation failed");
          currentId = createdData.player.id;
          try { localStorage.setItem("bnjot777-player-id", currentId); } catch {}
          walletResponse = await fetch(API_BASE + "/api/wallet?playerId=" + encodeURIComponent(currentId));
          walletData = await walletResponse.json();
        }
        if (!walletResponse.ok) throw new Error(walletData.error || "Wallet unavailable");
        const activityResponse = await fetch(API_BASE + "/api/activity?playerId=" + encodeURIComponent(currentId));
        const activityData = await activityResponse.json();
        if (!active) return;
        setPlayerId(currentId);
        setCredits(walletData.wallet.balance);
        if (activityResponse.ok && Array.isArray(activityData.sessions)) {
          setHistory(activityData.sessions.map((item: any) => {
            let parsed: any = {};
            try { parsed = JSON.parse(item.result_json || "{}"); } catch {}
            return { id: item.id, time: new Date(item.created_at.replace(" ", "T") + "Z").toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }), bet: item.wager, win: item.payout, result: (parsed.symbols || ["✦","♛","☾"]).join(" ") };
          }));
        }
        setApiReady(true);
        setNotice("Terhubung ke wallet virtual BNJOT777.");
      } catch (error) {
        if (active) setNotice(error instanceof Error ? error.message : "API belum dapat dihubungi.");
      }
    }
    connect();
    return () => { active = false; };
  }, []);

  useEffect(() => { try { localStorage.setItem("bnjot777-credits", String(credits)); localStorage.setItem("bnjot777-history", JSON.stringify(history)); localStorage.setItem("bnjot777-daily", dailyClaimed ? todayKey() : ""); } catch { setNotice("Penyimpanan browser tidak tersedia. Progress hanya berlaku sementara."); } }, [credits, history, dailyClaimed]);

  async function spin() {
    if (spinning || !apiReady || credits < bet || !playerId) return;
    setSpinning(true);
    setNotice("Mengirim ronde ke server...");
    try {
      const result = await fetch(API_BASE + "/api/spin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerId, wager: bet })
      });
      const data = await result.json();
      if (!result.ok) throw new Error(data.error || "Spin gagal diproses.");
      setReels(data.session.symbols);
      setCredits(data.balance);
      setHistory(h => [{ id: Date.now(), time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }), bet: data.session.wager, win: data.session.payout, result: data.session.symbols.join(" ") }, ...h].slice(0, 8));
      setNotice(data.session.payout ? "Nice! Kamu mendapat " + fmt(data.session.payout) + " credits." : "Belum cocok. Coba lagi kalau mau.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Spin gagal diproses.");
    } finally {
      setSpinning(false);
    }
  }

  async function claimDaily() {
    if (dailyClaimed || !playerId || !apiReady) return;
    try {
      const result = await fetch(API_BASE + "/api/daily-bonus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerId })
      });
      const data = await result.json();
      if (!result.ok) {
        if (result.status === 409) setDailyClaimed(true);
        throw new Error(data.error || "Bonus belum bisa diklaim.");
      }
      setCredits(data.balance);
      setDailyClaimed(true);
      setNotice("Bonus harian " + fmt(data.bonus) + " demo credits berhasil diklaim.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Bonus belum bisa diklaim.");
    }
  }

  function resetCredits() {
    setCredits(initialCredits);
    setHistory([]);
    setReels(["✦", "♛", "☾"]);
    setNotice("Saldo dan riwayat demo di-reset. Bonus harian tetap mengikuti batas harian.");
  }

  return <div className="app-shell">
    <div className="ambient ambient-one" /><div className="ambient ambient-two" />
    <header className="topbar">
      <a className="brand" href="#home"><span className="brand-mark"><Crown size={20} /></span><span>BNJOT<span className="gold">777</span><small>VIRTUAL ARCADE</small></span></a>
      <nav className={mobileMenu ? "nav-links open" : "nav-links"}><a className="active" href="#games">Games</a><a href="#rewards">Rewards</a><a href="#activity">Activity</a></nav>
      <div className="top-actions"><div className="credit-pill"><Coins size={16}/><b>{fmt(credits)}</b><span>CR</span></div><button className="avatar" aria-label="Profile">M</button><button className="mobile-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Open menu"><Menu size={20}/></button></div>
    </header>

    <main id="home">
      <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><span className="pulse-dot"/> YOUR PLAYGROUND, YOUR RULES</div><h1>PLAY THE<br/><span>EXTRAORDINARY.</span></h1><p>Masuk ke dunia arcade dengan game original, visual premium, dan credits virtual. Main santai, tanpa uang sungguhan.</p><a className="primary-cta" href="#games">Explore games <span>↗</span></a></div>
        <div className="hero-art"><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="hero-crown">♛</div><div className="hero-star star-a">✦</div><div className="hero-star star-b">✧</div><div className="hero-caption">EST. 2026 <span>•</span> ARCADE CLUB</div></div>
      </section>

      <section className="stats-row"><div className="stat"><span className="stat-icon"><Wallet size={17}/></span><div><small>YOUR BALANCE</small><strong>{fmt(credits)} <i>CR</i></strong></div></div><div className="stat"><span className="stat-icon"><Activity size={17}/></span><div><small>ROUNDS PLAYED</small><strong>{history.length.toString().padStart(2,"0")}</strong></div></div><div className="stat"><span className="stat-icon"><Sparkles size={17}/></span><div><small>TOTAL WON</small><strong>{fmt(totalWon)} <i>CR</i></strong></div></div><span className={apiReady ? "api-state connected" : "api-state"}>{apiReady ? "● SERVER CONNECTED" : "○ CONNECTING API"}</span></section>

      <section className="section-head" id="games"><div><div className="eyebrow">THE ARCADE</div><h2>Choose your <span>game.</span></h2></div><button className="view-all">All games <ChevronDown size={15}/></button></section>
      <section className="game-layout">
        <article className="game-card featured">
          <div className="game-card-top"><span className="tag"><Zap size={12}/> FEATURED</span><span className="game-number">01 / ORIGINAL</span></div>
          <div className="game-visual"><div className="visual-glow"/><div className="reel-frame">{reels.map((r,i)=><div className={spinning ? "reel spinning" : "reel"} key={i}>{r}</div>)}</div><div className="visual-label">NEBULA <b>REELS</b></div><div className="visual-sub">A COSMIC ARCADE ORIGINAL</div></div>
          <div className="game-info"><div><h3>Nebula Reels</h3><p>Match the symbols. Catch the cosmic streak.</p></div><span className="online"><i/> DEMO LIVE</span></div>
          <div className="game-controls"><div className="bet-control"><label>BET AMOUNT</label><div className="bet-stepper"><button onClick={() => setBet(v => Math.max(50, v-50))} disabled={spinning}>−</button><strong>{fmt(bet)} <small>CR</small></strong><button onClick={() => setBet(v => Math.min(1000, v+50))} disabled={spinning}>+</button></div><div className="bet-presets">{[100,250,500,1000].map(v=><button className={bet===v?"selected":""} key={v} onClick={()=>setBet(v)} disabled={spinning}>{v}</button>)}</div></div><button className="spin-btn" onClick={spin} disabled={!apiReady || spinning || credits < bet}>{spinning ? <><span className="loader"/> SPINNING</> : <><Sparkles size={17}/> SPIN NOW</>}</button></div>
          <div className="game-note"><span>{notice}</span><button onClick={()=>setSound(!sound)} aria-label="Toggle sound">{sound?<Volume2 size={16}/>:<VolumeX size={16}/>}</button></div>
        </article>
        <aside className="side-column">
          <div className="side-card coming"><div className="coming-icon">✧</div><span className="tag muted">COMING SOON</span><h3>Midnight<br/>Fortune</h3><p>Something mysterious is on its way.</p><div className="progress"><i/></div><small>IN DEVELOPMENT</small></div>
          <div className="side-card rewards" id="rewards"><div className="reward-icon"><Crown size={20}/></div><div><small>ARCADE PERK</small><h3>Daily Drop</h3><p>Virtual credits for your next session.</p><button onClick={claimDaily} disabled={!apiReady || dailyClaimed}>{dailyClaimed ? "Claimed today ✓" : "Claim +250 CR"} <span>↗</span></button></div></div>
        </aside>
      </section>

      <section className="bottom-grid" id="activity"><div className="history-panel"><div className="panel-head"><div><div className="eyebrow">YOUR SESSION</div><h2><History size={19}/> Recent activity</h2></div><span className="tiny-count">{history.length} ROUNDS</span></div>{history.length===0 ? <div className="empty-state"><div className="empty-icon"><Gamepad2 size={22}/></div><b>No rounds yet</b><span>Your game activity will show up here.</span></div> : <div className="history-list">{history.slice(0,5).map(r=><div className="history-item" key={r.id}><span className="history-symbol">{r.result.split(" ")[0]}</span><div className="history-desc"><b>Nebula Reels</b><small>{r.time} · Bet {fmt(r.bet)} CR</small></div><strong className={r.win?"win":"loss"}>{r.win?"+": "−"}{fmt(r.win || r.bet)} CR</strong></div>)}</div>}</div>
        <div className="safe-panel"><div className="safe-icon"><ShieldCheck size={22}/></div><div className="eyebrow">PLAY RESPONSIBLY</div><h3>Just for fun.<br/><span>Always virtual.</span></h3><p>BNJOT777 menggunakan demo credits yang tidak memiliki nilai uang, tidak dapat dibeli, ditukar, atau ditarik. Saldo dan riwayat tersimpan lokal di browser perangkat ini.</p><div className="safe-foot"><CircleHelp size={14}/> Learn about virtual play</div></div></section>
    </main>
    <footer><a className="footer-brand" href="#home">BNJOT<span>777</span></a><span>© 2026 BNJOT777 ARCADE. BUILT FOR FUN.</span><span className="footer-status"><i/> ALL SYSTEMS NOMINAL</span></footer>
  </div>;
}