import { useState, useEffect, useRef } from "react";

// ─── Design Tokens (from profile-base-v3.jsx design system) ─────────────────
const BLUE = "#3D63DD";
const PURPLE = "#7C3AED";
const EMERALD = "#059669";
const AMBER = "#D97706";
const T = {
  bg: "#FAFAF8",
  card: "#FFFFFF",
  border: "#E8E6E1",
  text: "#1A1A1A",
  textMid: "#4A4A4A",
  textMuted: "#6A6A6A",
  textFaint: "#A0A0A0",
};

// ─── Waitlist Config ────────────────────────────────────────────────────────
const TYPEFORM_URL = "https://btsellers13.typeform.com/to/Kmt1MYgZ";
// TODO: Replace with your Google Apps Script deployment URL
const GOOGLE_SHEET_URL = "https://script.google.com/macros/s/AKfycbx3R5l5uY6VMUB_PzdP1A-1vQM2EBKc207ngeoh0gTB4rysRyzSm3eE9pahul1iNwXh/exec";

async function handleWaitlist(email) {
  if (!email || !email.includes("@")) return;
  // Save to Google Sheet (fire and forget — don't block redirect)
  try {
    fetch(GOOGLE_SHEET_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
  } catch (e) {
    // Don't block the redirect if sheet save fails
  }
  // Redirect to Typeform with email as hidden field
  window.open(`${TYPEFORM_URL}#email=${encodeURIComponent(email)}`, "_blank");
}

function useCounter(end, duration = 1800, startOnView = true) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(!startOnView);
  const ref = useRef(null);
  useEffect(() => {
    if (!startOnView) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setStarted(true); }, { threshold: 0.3 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [startOnView]);
  useEffect(() => {
    if (!started) return;
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      setCount(Math.round((1 - Math.pow(1 - p, 3)) * end));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [started, end, duration]);
  return { count, ref };
}

// ─── Intersection reveal hook ───────────────────────────────────────────────
function useReveal(delay = 0) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.15 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return {
    ref,
    style: {
      opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0)" : "translateY(28px)",
      transition: `opacity 0.7s cubic-bezier(.22,1,.36,1) ${delay}ms, transform 0.7s cubic-bezier(.22,1,.36,1) ${delay}ms`,
    },
  };
}

// ─── Shared tiny components ─────────────────────────────────────────────────
const Mono = ({ children, style: s }) => (
  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "10px", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", ...s }}>{children}</span>
);
const GradientText = ({ children, style: s }) => (
  <span style={{ background: `linear-gradient(135deg, ${BLUE}, ${PURPLE})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", ...s }}>{children}</span>
);

// ─────────────────────────────────────────────────────────────────────────────
// NAV
// ─────────────────────────────────────────────────────────────────────────────
function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);
  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
      padding: scrolled ? "12px 20px" : "20px 20px",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      background: scrolled ? "rgba(250,250,248,0.92)" : "transparent",
      backdropFilter: scrolled ? "blur(16px)" : "none",
      borderBottom: scrolled ? `1px solid ${T.border}` : "1px solid transparent",
      transition: "all 0.35s ease",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <div style={{ width: "28px", height: "28px", borderRadius: "7px", background: `linear-gradient(135deg, ${BLUE}, ${PURPLE})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
        </div>
        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "16px", fontWeight: 700, letterSpacing: "-0.03em" }}><GradientText>Profile Base</GradientText></span>
      </div>
      <div style={{ display: "flex", alignItems: "center" }}>
        <button onClick={() => document.getElementById("waitlist").scrollIntoView({ behavior: "smooth" })} style={{
          padding: "9px 22px", borderRadius: "8px", border: "none",
          background: `linear-gradient(135deg, ${BLUE}, ${PURPLE})`, color: "#fff",
          fontSize: "13px", fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
          boxShadow: `0 2px 12px ${BLUE}33`, transition: "transform 0.2s, box-shadow 0.2s",
        }} onMouseEnter={e => { e.target.style.transform = "translateY(-1px)"; e.target.style.boxShadow = `0 4px 20px ${BLUE}44`; }}
           onMouseLeave={e => { e.target.style.transform = "translateY(0)"; e.target.style.boxShadow = `0 2px 12px ${BLUE}33`; }}>
          Join the Waitlist
        </button>
      </div>
    </nav>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// HERO
// ─────────────────────────────────────────────────────────────────────────────
function Hero() {
  const [email, setEmail] = useState("");
  const r1 = useReveal(0), r2 = useReveal(150), r3 = useReveal(300), r4 = useReveal(450);
  return (
    <section style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "140px 24px 80px", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 80% 60% at 50% 0%, ${BLUE}08 0%, transparent 70%), radial-gradient(ellipse 60% 40% at 80% 20%, ${PURPLE}06 0%, transparent 60%)`, pointerEvents: "none" }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.03'/%3E%3C/svg%3E")`, pointerEvents: "none" }} />
      <div ref={r1.ref} style={{ ...r1.style, marginBottom: "20px" }}><Mono style={{ color: BLUE }}>The Living ICP Platform</Mono></div>
      <h1 ref={r2.ref} style={{ ...r2.style, fontFamily: "'DM Sans', sans-serif", fontSize: "clamp(36px, 5.5vw, 64px)", fontWeight: 700, lineHeight: 1.08, letterSpacing: "-0.035em", maxWidth: "780px", margin: "0 0 24px", color: T.text }}>
        Your ideal customer profile is out of date.<br /><GradientText>Keep it current with Profile Base.</GradientText>
      </h1>
      <p ref={r3.ref} style={{ ...r3.style, fontSize: "17px", lineHeight: 1.7, color: T.textMuted, maxWidth: "540px", margin: "0 0 40px" }}>
        Build, maintain, and share a living buyer profile so your team and AI tools always work from a single source of truth.
      </p>
      <div ref={r4.ref} style={{ ...r4.style, display: "flex", gap: "8px", alignItems: "center", background: T.card, border: `1px solid ${T.border}`, borderRadius: "12px", padding: "6px 6px 6px 20px", boxShadow: "0 4px 24px rgba(0,0,0,0.06)", width: "min(100%, 440px)" }}>
        <input type="email" value={email} onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key === "Enter" && handleWaitlist(email)} placeholder="you@company.com" style={{ flex: 1, border: "none", outline: "none", fontSize: "14px", color: T.text, fontFamily: "inherit", background: "transparent" }} />
        <button onClick={() => handleWaitlist(email)} style={{ padding: "12px 24px", borderRadius: "8px", border: "none", background: `linear-gradient(135deg, ${BLUE}, ${PURPLE})`, color: "#fff", fontSize: "13.5px", fontWeight: 600, cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap", boxShadow: `0 2px 12px ${BLUE}33` }}>Join the Waitlist</button>
      </div>
      <p style={{ fontSize: "11.5px", color: T.textFaint, marginTop: "14px" }}>Free to start · No credit card required · Set up in an afternoon</p>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAIN SECTION
// ─────────────────────────────────────────────────────────────────────────────
function PainSection() {
  const r0 = useReveal(0);
  const painIcon = (svg, color = PURPLE) => (
    <div style={{ width: "36px", height: "36px", padding: "8px", borderRadius: "9px", background: `${color}08`, display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "10px" }}>{svg}</div>
  );
  const pains = [
    { icon: painIcon(<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={PURPLE} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>), stat: "1", unit: "yr+", label: "since your personas were last updated" },
    { icon: painIcon(<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={BLUE} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>, BLUE), stat: "20", unit: "+", label: "blog posts, emails, and decks using outdated buyer language" },
    { icon: painIcon(<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={PURPLE} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>), stat: "7", unit: "", label: "different versions of your buyer floating across your team" },
    { icon: painIcon(<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={BLUE} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /><path d="M7 8h2m2 0h4" /><path d="M7 12h8" /></svg>, BLUE), stat: "37", unit: "", label: "custom GPTs, skills, and AI agents producing content from an outdated ICP" },
    { icon: painIcon(<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={PURPLE} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21.21 15.89A10 10 0 1 1 8 2.83" /><path d="M22 12A10 10 0 0 0 12 2v10z" /></svg>), stat: "0", unit: "", label: "data points used to update your personas" },
    { icon: painIcon(<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={BLUE} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="23" /><line x1="8" y1="23" x2="16" y2="23" /></svg>, BLUE), stat: "0", unit: "", label: "buyer interviews used to build or refresh your ICP" },
  ];
  return (
    <section style={{ padding: "80px 24px", background: T.card, borderTop: `1px solid ${T.border}`, borderBottom: `1px solid ${T.border}` }}>
      <div style={{ maxWidth: "960px", margin: "0 auto" }}>
        <div ref={r0.ref} style={{ ...r0.style, textAlign: "center", marginBottom: "56px" }}>
          <Mono style={{ color: PURPLE, marginBottom: "12px", display: "block" }}>The Problem</Mono>
          <h2 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "clamp(26px, 3.5vw, 38px)", fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1.15, color: T.text, maxWidth: "640px", margin: "0 auto" }}>
            Your ICP was built once.<br /><span style={{ color: T.textMuted }}>But your market is constantly changing.</span>
          </h2>
        </div>
        <div className="pain-grid-6" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "14px" }}>
          {pains.map((p, i) => {
            const r = useReveal(i * 80);
            const statNum = parseInt(p.stat);
            const counter = useCounter(statNum, statNum === 0 ? 400 : 1400);
            return (
              <div key={i} ref={el => { r.ref.current = el; counter.ref.current = el; }} style={{ ...r.style, padding: "24px 20px", borderRadius: "14px", border: `1px solid ${T.border}`, background: T.bg, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
                {p.icon}
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "36px", fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 1, marginBottom: "4px" }}>
                  <GradientText>{counter.count}</GradientText>
                  {p.unit && <span style={{ fontSize: "18px", color: T.textFaint, fontWeight: 500 }}> {p.unit}</span>}
                </div>
                <p style={{ fontSize: "12.5px", color: T.textMuted, lineHeight: 1.45, margin: "8px 0 0" }}>{p.label}</p>
              </div>
            );
          })}
        </div>

        {/* Survey data callout */}
        {(() => {
          const r = useReveal(200);
          return (
            <div ref={r.ref} style={{
              ...r.style,
              marginTop: "40px", padding: "32px 36px", borderRadius: "14px",
              background: `linear-gradient(135deg, ${BLUE}05, ${PURPLE}05)`,
              border: `1px solid ${BLUE}12`,
              textAlign: "center",
            }}>
              <div style={{
                fontFamily: "'JetBrains Mono', monospace", fontSize: "clamp(40px, 6vw, 56px)", fontWeight: 700,
                lineHeight: 1, marginBottom: "12px",
              }}>
                <GradientText>7.4×</GradientText>
              </div>
              <p style={{ fontSize: "16px", color: T.textMid, lineHeight: 1.6, margin: "0 0 12px", maxWidth: "480px", marginLeft: "auto", marginRight: "auto" }}>
                Companies that updated their personas in the last 6 months are 7.4× more likely to exceed revenue and lead goals.
              </p>
              <p style={{ fontSize: "11.5px", color: T.textFaint, margin: 0, fontStyle: "italic" }}>
                — Cintell Benchmark Study
              </p>
            </div>
          );
        })()}
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// BUILD ANIMATION (Option B — Fields filling in)
// ─────────────────────────────────────────────────────────────────────────────
function BuildAnimation() {
  const [filled, setFilled] = useState(0);

  useEffect(() => {
    setFilled(0);
    const timers = [];
    for (let i = 1; i <= 7; i++) {
      timers.push(setTimeout(() => setFilled(i), 600 + i * 700));
    }
    return () => timers.forEach(clearTimeout);
  }, []);

  const sections = [
    { label: "Company Stage", value: "Pre-seed through early Series A", group: "Firmographics" },
    { label: "Company Size", value: "10–50 employees", group: "Firmographics" },
    { label: "Industry", value: "B2B SaaS, B2B services", group: "Firmographics" },
    { label: "Primary Buyer", value: "Head of Marketing", group: "Buyer Profile" },
    { label: "Seniority", value: "Director to VP level", group: "Buyer Profile" },
    { label: "Top Pain Point", value: "ICP is stale, no time to maintain it", group: "Felt Needs" },
    { label: "Key Use Case", value: "Feed live ICP to AI tools via MCP", group: "Use Cases" },
  ];

  const groups = [...new Set(sections.map(s => s.group))];

  return (
    <div style={{ position: "absolute", inset: 0, padding: "16px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <style>{`
        @keyframes typeCursor { 0%, 100% { border-right-color: ${BLUE}; } 50% { border-right-color: transparent; } }
        .typing-field { border-right: 2px solid ${BLUE}; padding-right: 2px; animation: typeCursor 0.8s step-end infinite; }
      `}</style>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
        <Mono style={{ color: BLUE, fontSize: "8px" }}>The Seed-Stage B2B</Mono>
        <div style={{ fontSize: "9px", color: T.textFaint }}>
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: filled >= 7 ? EMERALD : BLUE }}>{Math.min(filled, 7)}</span>/7 fields
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ height: "3px", borderRadius: "2px", background: T.border, marginBottom: "14px", overflow: "hidden" }}>
        <div style={{ height: "100%", borderRadius: "2px", background: `linear-gradient(90deg, ${BLUE}, ${PURPLE})`, width: `${(Math.min(filled, 7) / 7) * 100}%`, transition: "width 0.5s ease" }} />
      </div>

      {groups.map((group) => {
        const groupSections = sections.filter(s => s.group === group);
        return (
          <div key={group} style={{ marginBottom: "10px" }}>
            <Mono style={{ fontSize: "7px", color: T.textFaint, marginBottom: "5px", display: "block" }}>{group}</Mono>
            <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
              {groupSections.map((s, si) => {
                const idx = sections.indexOf(s);
                const isFilled = filled > idx;
                const isFilling = filled === idx + 1;
                return (
                  <div key={si} style={{
                    display: "flex", padding: "5px 10px", borderRadius: "6px",
                    background: isFilled ? `${BLUE}04` : T.card,
                    border: `1px solid ${isFilling ? BLUE + "40" : T.border}`,
                    transition: "all 0.3s ease",
                  }}>
                    <div style={{ width: "80px", fontSize: "9px", color: T.textFaint, fontWeight: 500, flexShrink: 0, paddingTop: "1px" }}>{s.label}</div>
                    <div style={{ fontSize: "10px", color: isFilled ? T.text : T.textFaint, fontWeight: isFilled ? 600 : 400 }}>
                      {isFilled ? (
                        <span>{s.value}</span>
                      ) : isFilling ? (
                        <span className="typing-field">{s.value}</span>
                      ) : (
                        <span style={{ color: T.border }}>—</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {filled >= 7 && (
        <div style={{
          padding: "7px 12px", borderRadius: "6px", textAlign: "center",
          background: `${EMERALD}10`, border: `1px solid ${EMERALD}20`,
          fontSize: "9px", fontWeight: 600, color: EMERALD,
          animation: "fadeSlide 0.4s ease forwards",
          marginTop: "4px",
        }}>✓ Structured ICP complete — 30 minutes, not 30 days</div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SIMULATE ANIMATION
// ─────────────────────────────────────────────────────────────────────────────
function SimulateAnimation() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    setStep(0);
    const timers = [
      setTimeout(() => setStep(1), 400),
      setTimeout(() => setStep(2), 1400),
      setTimeout(() => setStep(3), 2800),
      setTimeout(() => setStep(4), 4200),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const chat = [
    { role: "label" },
    { role: "user", text: "How would you respond to this cold email? \"Your team is producing 30+ pieces of content a month, but your ICP hasn't been updated since Q2.\"" },
    { role: "buyer", text: "Honestly, that would get my attention. That's basically our situation. But I'd wonder — how do you know that? It would feel a little presumptuous from a cold email." },
    { role: "user", text: "What if we led with the pain point instead? \"Every blog post your team ships this month is based on buyer assumptions from 6 months ago.\"" },
    { role: "buyer", text: "That's better. It's specific, it's something I already worry about, and it doesn't assume you know my situation — it just names a problem I recognize. I'd keep reading." },
  ];

  return (
    <div style={{ position: "absolute", inset: 0, padding: "14px 18px", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px", padding: "7px 10px", borderRadius: "8px", background: `${PURPLE}06`, border: `1px solid ${PURPLE}15` }}>
        <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: PURPLE }} />
        <Mono style={{ fontSize: "8px", color: PURPLE }}>Simulate Mode</Mono>
        <span style={{ fontSize: "9.5px", color: T.textFaint, marginLeft: "auto" }}>Acting as: Head of Marketing</span>
      </div>

      {/* Chat */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "7px", justifyContent: "center", overflow: "hidden" }}>
        {chat.slice(1).map((msg, i) => (
          <div key={i} style={{
            display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
            opacity: step > i ? 1 : 0,
            transform: step > i ? "translateY(0)" : "translateY(12px)",
            transition: "all 0.5s cubic-bezier(.22,1,.36,1)",
          }}>
            <div style={{
              maxWidth: "85%", padding: "8px 12px",
              borderRadius: msg.role === "user" ? "10px 10px 3px 10px" : "10px 10px 10px 3px",
              background: msg.role === "user" ? T.text : T.card,
              border: msg.role === "user" ? "none" : `1px solid ${PURPLE}20`,
              fontSize: "10.5px", lineHeight: 1.55,
              color: msg.role === "user" ? "#fff" : T.textMid,
            }}>
              {msg.role === "buyer" && (
                <Mono style={{ fontSize: "7px", color: PURPLE, display: "block", marginBottom: "3px" }}>Head of Marketing</Mono>
              )}
              {msg.text}
            </div>
          </div>
        ))}
      </div>

      {/* Insight tag */}
      {step >= 4 && (
        <div style={{
          padding: "6px 10px", borderRadius: "6px", textAlign: "center",
          background: `${EMERALD}10`, border: `1px solid ${EMERALD}20`,
          fontSize: "9px", fontWeight: 600, color: EMERALD,
          animation: "fadeSlide 0.4s ease forwards",
          marginTop: "6px",
        }}>✓ Insight: lead with recognized pain, not assumptions about their situation</div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// GRADE ANIMATION
// ─────────────────────────────────────────────────────────────────────────────
function GradeAnimation() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    setStep(0);
    const timers = [
      setTimeout(() => setStep(1), 400),
      setTimeout(() => setStep(2), 1000),
      setTimeout(() => setStep(3), 1600),
      setTimeout(() => setStep(4), 2200),
      setTimeout(() => setStep(5), 2800),
      setTimeout(() => setStep(6), 3400),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const dimensions = [
    { label: "Tone Accuracy", score: 92, color: EMERALD },
    { label: "Messaging Consistency", score: 78, color: AMBER },
    { label: "Pain Point Coverage", score: 85, color: BLUE },
    { label: "Value Prop Alignment", score: 64, color: "#DC2626" },
    { label: "Buyer Language Match", score: 88, color: EMERALD },
  ];

  const overallScore = Math.round(dimensions.reduce((s, d) => s + d.score, 0) / dimensions.length);

  return (
    <div style={{ position: "absolute", inset: 0, padding: "16px 18px", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <Mono style={{ fontSize: "8px", color: BLUE }}>Content Grade</Mono>
          <span style={{ fontSize: "9px", color: T.textFaint, opacity: step >= 1 ? 1 : 0, transition: "opacity 0.3s" }}>Q1 Sales Deck.pptx</span>
        </div>
        {step >= 6 && (
          <div style={{
            padding: "3px 10px", borderRadius: "5px", fontSize: "10px", fontWeight: 700,
            background: overallScore >= 80 ? `${EMERALD}12` : `${AMBER}12`,
            color: overallScore >= 80 ? EMERALD : AMBER,
            animation: "fadeSlide 0.3s ease forwards",
          }}>{overallScore}/100 · Good</div>
        )}
      </div>

      {/* Score bars */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "8px", justifyContent: "center" }}>
        {dimensions.map((d, i) => {
          const visible = step > i;
          const barColor = d.score >= 85 ? EMERALD : d.score >= 70 ? AMBER : "#DC2626";
          return (
            <div key={i} style={{ opacity: visible ? 1 : 0, transform: visible ? "translateX(0)" : "translateX(-12px)", transition: "all 0.4s ease" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "3px" }}>
                <span style={{ fontSize: "10px", fontWeight: 600, color: T.textMid }}>{d.label}</span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "10px", fontWeight: 700, color: barColor }}>{visible ? d.score : 0}</span>
              </div>
              <div style={{ height: "6px", borderRadius: "3px", background: T.border, overflow: "hidden" }}>
                <div style={{
                  height: "100%", borderRadius: "3px", background: barColor,
                  width: visible ? `${d.score}%` : "0%",
                  transition: "width 0.8s cubic-bezier(.22,1,.36,1) 0.2s",
                }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Drift callout */}
      {step >= 6 && (
        <div style={{
          padding: "8px 12px", borderRadius: "6px",
          background: `${AMBER}08`, border: `1px solid ${AMBER}18`,
          fontSize: "9px", color: AMBER, fontWeight: 500, lineHeight: 1.5,
          animation: "fadeSlide 0.4s ease forwards",
          display: "flex", alignItems: "flex-start", gap: "6px",
        }}>
          <span style={{ fontSize: "11px", flexShrink: 0 }}>⚠</span>
          <span>Value prop on slide 4 references Q3 pain points — your ICP updated this pain point 3 weeks ago.</span>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FOUR PILLARS
// ─────────────────────────────────────────────────────────────────────────────
function Pillars() {
  const [active, setActive] = useState(0);
  const r0 = useReveal(0);
  const pillars = [
    { num: "01", title: "Build", headline: "Generate a structured ICP from what you already have.", body: "Upload call transcripts, paste old persona docs, or just describe your customers in a conversation. Profile Base synthesizes it into a structured, queryable ICP in a single session.", proof: "First-draft ICP generated in 30–45 minutes", icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" /></svg> },
    { num: "02", title: "Maintain", headline: "Your ICP stays current without becoming a project.", body: "As new data flows in — call transcripts, CRM activity, ad performance — Profile Base surfaces specific suggested updates. Your team reviews each one. It suggests, you decide.", proof: "Weekly suggested updates with approval workflow", icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M23 6l-9.5 9.5-5-5L1 18" /><path d="M17 6h6v6" /></svg> },
    { num: "03", title: "Distribute", headline: "Every AI tool gets current buyer context. Automatically.", body: "The live ICP is published via MCP so Claude, ChatGPT, your outbound tools, and your content workflows all work from the same current profile. Set it once.", proof: "Zero manual context-pasting across AI sessions", icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" /></svg> },
    { num: "04", title: "Simulate", headline: "Test your messaging against realistic buyer reactions.", body: "Flip to simulate mode and the AI becomes your buyer. Pressure-test value props, run drafts past a simulated Head of Marketing, or rehearse objection handling — all grounded in your real ICP data.", proof: "Validate messaging before spending a dollar on campaigns", icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg> },
    { num: "05", title: "Grade", headline: "Know if your content is actually on-message.", body: "Profile Base connects to Pitch, Google Slides, Drive, and your website — then scores every piece across five dimensions: tone accuracy, messaging consistency, pain point coverage, value prop alignment, and buyer language match. See what's working, where it drifted, and exactly how to fix it.", proof: "Five-dimensional content scoring against your live ICP", icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg> },
  ];
  return (
    <section id="how-it-works" style={{ padding: "100px 24px", background: T.bg }}>
      <div style={{ maxWidth: "960px", margin: "0 auto" }}>
        <div ref={r0.ref} style={{ ...r0.style, textAlign: "center", marginBottom: "56px" }}>
          <Mono style={{ color: BLUE, display: "block", marginBottom: "12px" }}>The Solution</Mono>
          <h2 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "clamp(26px, 3.5vw, 38px)", fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1.15, color: T.text }}>Build your ICP. Learn from every buyer interaction. Update in minutes.</h2>
        </div>
        <div className="pillar-tabs" style={{ display: "flex", gap: "4px", marginBottom: "32px", background: "#F0EFEC", borderRadius: "10px", padding: "4px" }}>
          {pillars.map((p, i) => (
            <button key={i} onClick={() => setActive(i)} style={{
              flex: 1, padding: "12px 16px", border: "none", borderRadius: "8px", cursor: "pointer", fontFamily: "inherit", fontSize: "13.5px", fontWeight: 600,
              background: active === i ? T.card : "transparent", color: active === i ? T.text : T.textFaint,
              boxShadow: active === i ? "0 1px 4px rgba(0,0,0,0.08)" : "none", transition: "all 0.25s ease",
              display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
            }}>
              <Mono style={{ fontSize: "9px", color: active === i ? BLUE : T.textFaint }}>{p.num}</Mono>{p.title}
            </button>
          ))}
        </div>
        <div key={active} className="grid-pillars" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "40px", alignItems: "center", padding: "40px", background: T.card, borderRadius: "16px", border: `1px solid ${T.border}`, boxShadow: "0 2px 16px rgba(0,0,0,0.04)", animation: "fadeSlide 0.4s ease forwards" }}>
          <div>
            <div style={{ color: BLUE, marginBottom: "16px" }}>{pillars[active].icon}</div>
            <h3 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "24px", fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.25, color: T.text, margin: "0 0 16px" }}>{pillars[active].headline}</h3>
            <p style={{ fontSize: "14.5px", lineHeight: 1.7, color: T.textMuted, margin: "0 0 20px" }}>{pillars[active].body}</p>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "8px 14px", borderRadius: "8px", background: "#F0FAF0", border: "1px solid #D4EED4", fontSize: "12.5px", color: "#2D6A2D", fontWeight: 500 }}>
              <span>✓</span> {pillars[active].proof}
            </div>
          </div>
          {/* Pillar Animations */}
          <div style={{ aspectRatio: "4/3", borderRadius: "12px", background: `linear-gradient(145deg, ${T.bg}, ${BLUE}04)`, border: `1px solid ${T.border}`, overflow: "hidden", position: "relative" }}>

            {/* ── BUILD: Fields filling in ── */}
            {active === 0 && (
              <BuildAnimation key="build" />
            )}

            {/* ── MAINTAIN: Signal feed + approval ── */}
            {active === 1 && (
              <div key="maintain" style={{ position: "absolute", inset: 0, padding: "20px", display: "flex", flexDirection: "column", gap: "8px", justifyContent: "center" }}>
                <style>{`
                  @keyframes slideInRight { from { opacity:0; transform: translateX(40px); } to { opacity:1; transform: translateX(0); } }
                  @keyframes stampApprove { 0% { opacity:0; transform: scale(1.5) rotate(-10deg); } 60% { opacity:1; transform: scale(0.95) rotate(1deg); } 100% { opacity:1; transform: scale(1) rotate(0deg); } }
                  .maintain-item { animation: slideInRight 0.5s ease forwards; opacity: 0; }
                  .maintain-stamp { animation: stampApprove 0.4s ease forwards; opacity: 0; }
                `}</style>
                {[
                  { signal: "New pain point detected from 3 recent calls", type: "update", delay: "0.3s", approved: true, stampDelay: "2s" },
                  { signal: "Buyer title shift: 'Head of Ops' appearing in 40% of closes", type: "update", delay: "0.8s", approved: true, stampDelay: "2.6s" },
                  { signal: "Objection pattern: 'We already use Notion for this'", type: "new", delay: "1.3s", approved: false, stampDelay: "3.2s" },
                ].map((s, i) => (
                  <div key={i} className="maintain-item" style={{
                    animationDelay: s.delay,
                    padding: "12px 16px", borderRadius: "10px",
                    background: T.card, border: `1px solid ${T.border}`,
                    display: "flex", alignItems: "center", gap: "12px",
                  }}>
                    <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: s.type === "new" ? AMBER : EMERALD, flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: "11px", fontWeight: 600, color: T.text, marginBottom: "2px" }}>{s.signal}</div>
                      <Mono style={{ fontSize: "7px", color: s.type === "new" ? AMBER : EMERALD }}>{s.type === "new" ? "New signal" : "Suggested update"}</Mono>
                    </div>
                    <div className="maintain-stamp" style={{ animationDelay: s.stampDelay }}>
                      {s.approved ? (
                        <div style={{ padding: "4px 10px", borderRadius: "5px", background: `${EMERALD}12`, border: `1px solid ${EMERALD}25`, fontSize: "10px", fontWeight: 700, color: EMERALD }}>Approved ✓</div>
                      ) : (
                        <div style={{ padding: "4px 10px", borderRadius: "5px", background: `${AMBER}12`, border: `1px solid ${AMBER}25`, fontSize: "10px", fontWeight: 700, color: AMBER }}>Review →</div>
                      )}
                    </div>
                  </div>
                ))}
                <Mono style={{ color: T.textFaint, fontSize: "8px", textAlign: "center", marginTop: "4px" }}>You decide what stays. Updated weekly.</Mono>
              </div>
            )}

            {/* ── DISTRIBUTE: Central node radiating to tools ── */}
            {active === 2 && (
              <div key="distribute" style={{ position: "absolute", inset: 0 }}>
                <style>{`
                  @keyframes pulseLine { 0% { stroke-dashoffset: 60; opacity: 0.2; } 50% { opacity: 0.8; } 100% { stroke-dashoffset: 0; opacity: 0.2; } }
                  @keyframes popIn { from { opacity:0; transform: scale(0.5); } to { opacity:1; transform: scale(1); } }
                  .dist-tool { animation: popIn 0.4s ease forwards; opacity: 0; }
                  .dist-line { stroke-dasharray: 60; animation: pulseLine 2s ease infinite; }
                `}</style>
                <svg width="100%" height="100%" viewBox="0 0 320 240" style={{ position: "absolute", inset: 0 }}>
                  {/* Lines from center to tools */}
                  {[
                    { x: 80, y: 60 }, { x: 240, y: 50 }, { x: 60, y: 170 },
                    { x: 250, y: 160 }, { x: 160, y: 40 }, { x: 160, y: 200 },
                  ].map((t, i) => (
                    <line key={i} className="dist-line" x1="160" y1="120" x2={t.x} y2={t.y}
                      stroke={BLUE} strokeWidth="1.5" style={{ animationDelay: `${i * 0.3}s` }} />
                  ))}
                </svg>
                {/* Center ICP node */}
                <div style={{
                  position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
                  width: "72px", height: "72px", borderRadius: "50%",
                  background: `linear-gradient(135deg, ${BLUE}, ${PURPLE})`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: `0 0 24px ${BLUE}30`,
                  zIndex: 2,
                }}>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: "10px", fontWeight: 700, color: "#fff" }}>ICP</div>
                    <div style={{ fontSize: "7px", color: "rgba(255,255,255,0.7)" }}>LIVE</div>
                  </div>
                </div>
                {/* Tool nodes */}
                {[
                  { label: "Claude", x: "22%", y: "20%", delay: "0.4s" },
                  { label: "ChatGPT", x: "70%", y: "15%", delay: "0.6s" },
                  { label: "Outbound", x: "13%", y: "65%", delay: "0.8s" },
                  { label: "Ad copy", x: "72%", y: "62%", delay: "1.0s" },
                  { label: "Email", x: "45%", y: "10%", delay: "0.5s" },
                  { label: "Content", x: "45%", y: "80%", delay: "0.9s" },
                ].map((t, i) => (
                  <div key={i} className="dist-tool" style={{
                    animationDelay: t.delay,
                    position: "absolute", top: t.y, left: t.x,
                    transform: "translate(-50%, -50%)",
                    padding: "6px 12px", borderRadius: "8px",
                    background: T.card, border: `1px solid ${T.border}`,
                    fontSize: "10px", fontWeight: 600, color: T.textMid,
                    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                    zIndex: 1,
                  }}>{t.label}</div>
                ))}
              </div>
            )}

            {/* ── SIMULATE: Chat with simulated buyer ── */}
            {active === 3 && (
              <SimulateAnimation key="simulate" />
            )}

            {/* ── GRADE: Content scoring bars ── */}
            {active === 4 && (
              <GradeAnimation key="grade" />
            )}

          </div>
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// RELATIONAL DATABASE SECTION
// ─────────────────────────────────────────────────────────────────────────────

const ICPS = [
  {
    id: "t1", name: "The Seed-Stage B2B", tier: "Tier 1", color: BLUE,
    fields: ["Firmographics", "Technographics", "Felt Needs", "Use Cases"],
    meta: "10–50 emp · $0–3M ARR · B2B SaaS",
    feltNeeds: ["Single source of truth for who we sell to", "Maintaining buyer intelligence over time", "AI tools working off current buyer context", "Keeping messaging sharp as the market moves", "Aligning sales and marketing on the buyer"],
    ibps: [
      { id: "hom", name: "Head of Marketing", role: "Primary Buyer · Decision Maker", color: "#7C3AED", fields: ["Demographics", "Psychographics", "Felt Needs", "Use Cases", "Buyer Language"], feltNeeds: ["Stop wasting 20 min re-prompting AI tools", "A credible, current ICP to point to", "Signal from real sales calls, not assumptions", "Reduce time spent on research and synthesis", "Produce on-ICP content faster"], messaging: { painHook: "You spend 20 minutes at the start of every AI session pasting buyer context. Your ICP is 6 months old and you know it.", valueProp: "Evergreen keeps your ICP current automatically and feeds it to every AI tool you use. No more manual context. No more stale personas.", keyBenefit: "Save hours per week on AI prompting and content creation. Every piece of content starts on-ICP.", objectionPreempt: "Not another tool to manage. Connects to what you already use, runs in the background, surfaces updates for your review.", proofPoint: "Works from whatever you have — call transcripts, old persona docs, CRM data. Messy notes included.", cta: "Join the Waitlist" } },
      { id: "cl", name: "Content Lead", role: "Key User · Daily Operator", color: "#9333EA", fields: ["Demographics", "Psychographics", "Felt Needs", "Use Cases", "Buyer Language"], feltNeeds: ["Current buyer language at their fingertips", "Less editing of AI-generated content", "Confidence that content is on-ICP", "Faster onboarding for new segments"], messaging: { painHook: "You're writing for a buyer you've never spoken to, based on assumptions from 4 months ago. Your AI drafts need heavy editing.", valueProp: "Real buyer language from actual sales conversations, updated continuously. AI drafts that are 80% there, not 40%.", keyBenefit: "Write content that sounds like the buyer talks. Less editing, more publishing. Current pain points, not guesses.", objectionPreempt: "You don't need to learn a new tool. It connects to your AI workflow via MCP. The buyer context is just there.", proofPoint: "Verbatim buyer language pulled from real call transcripts. Updated weekly as new calls happen.", cta: "See How It Works" } },
      { id: "dg", name: "Demand Gen Lead", role: "Key User · Targeting Owner", color: "#A855F7", fields: ["Demographics", "Psychographics", "Felt Needs", "Use Cases", "Buyer Language"], feltNeeds: ["ICP specific enough to build targeting from", "Knowing when buyer behavior shifts", "Ad copy that converts because it's on-persona", "Closing the feedback loop"], messaging: { painHook: "You're targeting audiences based on a persona from last year. Your ads get clicks but the leads don't close.", valueProp: "ICP data specific enough to translate into targeting criteria: job titles, company profiles, pain points, buying triggers. Updated as the buyer evolves.", keyBenefit: "Higher-quality leads. Better ad copy. Less wasted spend. You know when the buyer shifts before your metrics drop.", objectionPreempt: "Not replacing your ABM or ad tools. Feeding them better inputs so they perform better.", proofPoint: "ICP criteria pulled from real sales data, not marketing assumptions.", cta: "Join the Waitlist" } },
      { id: "lm", name: "Lifecycle Marketer", role: "Key User · Nurture Operator", color: "#C084FC", fields: ["Demographics", "Psychographics", "Felt Needs", "Use Cases", "Buyer Language"], feltNeeds: ["Segment-specific messaging for nurture flows", "Know when to update email sequences", "Better segmentation criteria", "Content matching real buying journey"], messaging: { painHook: "Your nurture flows were built months ago. Half the pain points are probably wrong. You segment by industry, but you know that's not specific enough.", valueProp: "Segment-specific buyer intelligence: current pain points, objections, and buying triggers for each ICP segment. Updated continuously.", keyBenefit: "Nurture sequences that match the real buying journey. Segmentation by pain point and stage, not just firmographics.", objectionPreempt: "Integrates with your existing marketing automation. ICP data maps to your segmentation fields.", proofPoint: "Journey stages mapped from actual sales conversations — what buyers ask at each stage.", cta: "See How It Works" } },
    ],
  },
  {
    id: "t2", name: "The Founder-Led B2B", tier: "Tier 2", color: "#2563EB",
    fields: ["Firmographics", "Technographics", "Felt Needs", "Use Cases"],
    meta: "1–10 emp · $0–500K ARR · Pre-seed",
    feltNeeds: ["Build an ICP from scratch without a consultant", "Externalize what's in the founder's head", "Write better content with limited time", "Look credible and prepared to investors", "Onboard the first marketing hire"],
    ibps: [
      { id: "founder", name: "The Founder", role: "Primary Buyer · Only User", color: "#3B82F6", fields: ["Demographics", "Psychographics", "Felt Needs", "Use Cases", "Buyer Language"], feltNeeds: ["ICP out of their head and into a system", "AI tools that know the buyer from day one", "Investor-ready ICP documentation", "Onboard contractors with a link, not a call"], messaging: { painHook: "Your ICP is in your head. Every time you brief a contractor, pitch an investor, or start an AI session, you're translating from memory.", valueProp: "Evergreen's AI walks you through building a structured ICP from what you already know. Then it learns from every sales conversation.", keyBenefit: "Go from zero to a structured ICP in 30 minutes. Brief contractors in a link instead of a call. AI tools know your buyer from day one.", objectionPreempt: "No templates to fill out. No frameworks to learn. Just a conversation with Helena, our AI strategist.", proofPoint: "From zero to a structured ICP in one conversation. Learns from every sales call you feed it.", cta: "Build Your ICP Free" } },
      { id: "firsthire", name: "First Marketing Hire", role: "End User · Inherits System", color: "#60A5FA", fields: ["Demographics", "Psychographics", "Felt Needs", "Use Cases", "Buyer Language"], feltNeeds: ["Understand the buyer from day one", "Not start from zero on buyer research", "Current buyer context in their AI tools", "Know what messaging has worked so far"], messaging: { painHook: "You just joined a company that knows its buyer — but that knowledge lives in the founder's head and scattered Slack messages.", valueProp: "Evergreen gives you a structured, current ICP from your first day. Connected to your AI tools. Updated as new calls happen.", keyBenefit: "Hit the ground running with buyer intelligence that would take months to build yourself.", objectionPreempt: "Everything the founder has learned is already in the system. You're not starting from zero.", proofPoint: "Structured ICP with buyer language, felt needs, and use cases — ready for you on day one.", cta: "Build Your ICP Free" } },
    ],
  },
  {
    id: "t3", name: "The Growth-Stage B2B", tier: "Tier 3", color: "#1D4ED8",
    fields: ["Firmographics", "Technographics", "Felt Needs", "Use Cases"],
    meta: "50–200+ emp · Series A–C · Multiple teams",
    feltNeeds: ["Align sales and marketing on the buyer", "Maintain multiple ICPs across a growing org", "Consistent AI output across every team member", "Board-ready ICP documentation", "Governed workflow with version history"],
    ibps: [
      { id: "cmo", name: "CMO", role: "Executive Sponsor · Budget Owner", color: "#4338CA", fields: ["Demographics", "Psychographics", "Felt Needs", "Use Cases", "Buyer Language"], feltNeeds: ["Confidence the org is aligned on the buyer", "AI consistency across the team", "Data-backed ICP for board conversations", "Reduce time-to-productivity for new hires"], messaging: { painHook: "You have 15 marketers with 15 versions of the buyer. Your AI output is inconsistent because context is inconsistent.", valueProp: "One living ICP the entire org trusts. Built from real data. Distributed to every team member's AI tools. Governed with approval workflows.", keyBenefit: "Org-wide alignment without quarterly offsites. Consistent AI output across every team member. Board-ready ICP documentation.", objectionPreempt: "This isn't another martech tool for your team to adopt. It works behind the scenes, feeding context into tools they already use.", proofPoint: "Built from real signal across sales, marketing, and product. Not a workshop output — a living system.", cta: "Request a Demo" } },
      { id: "vpm", name: "VP of Marketing", role: "Primary Champion · Drives Adoption", color: "#6366F1", fields: ["Demographics", "Psychographics", "Felt Needs", "Use Cases", "Buyer Language"], feltNeeds: ["A system for ICP maintenance, not another project", "Consistent buyer context for the entire team", "Sales insights flowing to marketing automatically", "Make the case to the CMO"], messaging: { painHook: "You've rebuilt the ICP 3 times. Each time it's stale within 8 weeks. The insights from sales calls never make it to marketing.", valueProp: "Evergreen creates a system for ICP maintenance — not another project. Signal flows in, updates are surfaced, distributed automatically.", keyBenefit: "ICP that maintains itself. Team-wide consistency. Sales insights flowing to marketing automatically. Less time in alignment meetings.", objectionPreempt: "Setup is days, not months. Integrates with your existing CRM and call recording tools.", proofPoint: "Signal synthesis from Gong, Salesforce, marketing automation, and ad platforms. Governed with version history.", cta: "Request a Demo" } },
      { id: "vps", name: "VP of Sales", role: "Key Stakeholder · Data Source", color: "#818CF8", fields: ["Demographics", "Psychographics", "Felt Needs", "Use Cases", "Buyer Language"], feltNeeds: ["Marketing's ICP to match what sales actually hears", "Content that sounds like how buyers talk", "A shared buyer understanding that ends debates", "Frontline insights to actually influence strategy"], messaging: { painHook: "Marketing says your buyer is a VP of Engineering. You close Head of Ops every week. You're not aligned.", valueProp: "Your reps' calls feed the system automatically. When the ICP changes, marketing's targeting and content change with it.", keyBenefit: "Better leads. Content that matches how buyers talk. Alignment by data, not by meeting.", objectionPreempt: "Zero extra work for your reps. Gong/Fireflies recordings feed the system automatically. No forms. No logs. No meetings.", proofPoint: "ICP built from what your team hears on calls. Not a workshop output.", cta: "See How Sales Data Feeds the ICP" } },
    ],
  },
];

const MESSAGING_FIELDS = [
  { key: "painHook", label: "Pain Hook", icon: "🔥", color: "#DC2626" },
  { key: "valueProp", label: "Value Prop", icon: "💎", color: BLUE },
  { key: "keyBenefit", label: "Key Benefit", icon: "✦", color: EMERALD },
  { key: "objectionPreempt", label: "Objection Preempt", icon: "🛡", color: AMBER },
  { key: "proofPoint", label: "Proof Point", icon: "✓", color: "#16A34A" },
  { key: "cta", label: "CTA", icon: "→", color: PURPLE },
];

function countAll() {
  let icps = ICPS.length, ibps = 0, msgFields = 0, feltNeeds = 0, profileFields = 0;
  ICPS.forEach(icp => {
    feltNeeds += icp.feltNeeds.length; profileFields += icp.fields.length;
    icp.ibps.forEach(ibp => { ibps++; msgFields += MESSAGING_FIELDS.length; feltNeeds += ibp.feltNeeds.length; profileFields += ibp.fields.length; });
  });
  return { icps, ibps, msgSets: ibps, msgFields, feltNeeds, profileFields, total: profileFields + feltNeeds + msgFields };
}

function RelationalSection() {
  const [selectedICP, setSelectedICP] = useState(null);
  const [selectedIBP, setSelectedIBP] = useState(null);
  const [expandedMsg, setExpandedMsg] = useState(null);
  const [showCount, setShowCount] = useState(false);
  const countRef = useRef(null);
  const r0 = useReveal(0);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setShowCount(true); }, { threshold: 0.3 });
    if (countRef.current) obs.observe(countRef.current);
    return () => obs.disconnect();
  }, []);

  const counts = countAll();
  const activeICP = ICPS.find(i => i.id === selectedICP);
  const activeIBP = activeICP?.ibps.find(i => i.id === selectedIBP);

  return (
    <section id="the-system" style={{ padding: "100px 24px", background: T.card, borderTop: `1px solid ${T.border}`, borderBottom: `1px solid ${T.border}` }}>
      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>

        {/* Header */}
        <div ref={r0.ref} style={{ ...r0.style, textAlign: "center", marginBottom: "48px" }}>
          <Mono style={{ color: BLUE, display: "block", marginBottom: "12px" }}>Why This Can't Live in a Google Doc</Mono>
          <h2 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "clamp(26px, 3.5vw, 38px)", fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1.15, color: T.text, marginBottom: "14px" }}>
            It's not a document. <GradientText>It's a living database.</GradientText>
          </h2>
          <p style={{ fontSize: "16px", color: T.textMuted, lineHeight: 1.65, maxWidth: "600px", margin: "0 auto" }}>
            Every ICP contains buyer personas. Every persona carries its own felt needs, buyer language, and messaging. When something updates at the top, everything downstream stays in sync. Click any node to explore.
          </p>
        </div>

        {/* Layer 1 — ICPs */}
        <div style={{ marginBottom: "4px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
            <div style={{ width: "4px", height: "16px", borderRadius: "2px", background: BLUE }} />
            <Mono style={{ color: BLUE, fontSize: "9px" }}>Layer 1 — Ideal Customer Profiles</Mono>
            <span style={{ fontSize: "10.5px", color: T.textFaint }}>The accounts you sell to</span>
          </div>
          <div className="grid-3" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px" }}>
            {ICPS.map(icp => {
              const active = selectedICP === icp.id;
              const dimmed = selectedICP && !active;
              return (
                <button key={icp.id} onClick={() => { setSelectedICP(active ? null : icp.id); setSelectedIBP(null); setExpandedMsg(null); }}
                  style={{ padding: "18px 16px", borderRadius: "12px", cursor: "pointer", textAlign: "left", fontFamily: "inherit", background: active ? `${icp.color}06` : T.bg, border: `1.5px solid ${active ? icp.color + "45" : T.border}`, opacity: dimmed ? 0.35 : 1, transform: active ? "translateY(-2px)" : "translateY(0)", boxShadow: active ? `0 4px 20px ${icp.color}10` : "0 1px 3px rgba(0,0,0,0.03)", transition: "all 0.3s cubic-bezier(.22,1,.36,1)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                    <Mono style={{ color: icp.color, fontSize: "8px" }}>{icp.tier}</Mono>
                    {active && <span style={{ fontSize: "8px", padding: "1px 6px", borderRadius: "3px", background: `${icp.color}12`, color: icp.color, fontWeight: 600 }}>SELECTED</span>}
                  </div>
                  <div style={{ fontSize: "14.5px", fontWeight: 700, color: T.text, marginBottom: "4px" }}>{icp.name}</div>
                  <div style={{ fontSize: "11px", color: T.textFaint, marginBottom: "10px" }}>{icp.meta}</div>
                  <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
                    {icp.fields.map(f => <span key={f} style={{ fontSize: "9px", padding: "2px 7px", borderRadius: "4px", background: `${icp.color}08`, color: icp.color, fontWeight: 500 }}>{f}</span>)}
                  </div>
                  <div style={{ marginTop: "8px", fontSize: "10px", color: T.textFaint }}>{icp.feltNeeds.length} felt needs · {icp.ibps.length} buyer profiles</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Flow connector 1 */}
        <div style={{ display: "flex", justifyContent: "center", height: "32px" }}>
          {selectedICP ? (
            <svg width="100%" height="32" style={{ overflow: "visible" }}>
              <defs><linearGradient id="f1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={activeICP?.color || BLUE} stopOpacity="0.4" /><stop offset="100%" stopColor={PURPLE} stopOpacity="0.25" /></linearGradient></defs>
              <line x1="50%" y1="0" x2="50%" y2="32" stroke="url(#f1)" strokeWidth="2" />
              <circle r="3" fill={activeICP?.color || BLUE} opacity="0.8"><animateMotion dur="1.5s" repeatCount="indefinite" path="M500,0 L500,32" /></circle>
            </svg>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: "6px", color: T.textFaint, fontSize: "11px" }}>
              <span style={{ animation: "pulse 2s ease infinite" }}>↑</span> Select an ICP above to explore <span style={{ animation: "pulse 2s ease infinite" }}>↑</span>
            </div>
          )}
        </div>

        {/* Layer 2 — IBPs */}
        <div style={{ marginBottom: "4px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
            <div style={{ width: "4px", height: "16px", borderRadius: "2px", background: PURPLE }} />
            <Mono style={{ color: PURPLE, fontSize: "9px" }}>Layer 2 — Ideal Buyer Profiles</Mono>
            <span style={{ fontSize: "10.5px", color: T.textFaint }}>The people inside those accounts</span>
          </div>
          {!selectedICP ? (
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {ICPS.flatMap(icp => icp.ibps.map(ibp => (
                <div key={ibp.id} style={{ padding: "8px 14px", borderRadius: "8px", fontSize: "11.5px", background: T.bg, border: `1px solid ${T.border}`, color: T.textFaint, opacity: 0.5 }}>{ibp.name}</div>
              )))}
            </div>
          ) : (
            <div className="grid-ibp" style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(activeICP.ibps.length, 4)}, 1fr)`, gap: "10px" }}>
              {activeICP.ibps.map(ibp => {
                const active = selectedIBP === ibp.id;
                const dimmed = selectedIBP && !active;
                return (
                  <button key={ibp.id} onClick={() => { setSelectedIBP(active ? null : ibp.id); setExpandedMsg(null); }}
                    style={{ padding: "16px 14px", borderRadius: "12px", cursor: "pointer", textAlign: "left", fontFamily: "inherit", background: active ? `${ibp.color}06` : T.bg, border: `1.5px solid ${active ? ibp.color + "40" : T.border}`, opacity: dimmed ? 0.35 : 1, transform: active ? "translateY(-2px)" : "translateY(0)", boxShadow: active ? `0 4px 16px ${ibp.color}10` : "none", transition: "all 0.3s cubic-bezier(.22,1,.36,1)", animation: "fadeSlide 0.4s ease forwards" }}>
                    <Mono style={{ color: ibp.color, fontSize: "8px", display: "block", marginBottom: "6px" }}>Buyer Profile</Mono>
                    <div style={{ fontSize: "13px", fontWeight: 700, color: T.text, marginBottom: "2px" }}>{ibp.name}</div>
                    <div style={{ fontSize: "10px", color: T.textFaint, marginBottom: "8px" }}>{ibp.role}</div>
                    <div style={{ display: "flex", gap: "3px", flexWrap: "wrap" }}>
                      {ibp.fields.map(f => <span key={f} style={{ fontSize: "8.5px", padding: "2px 6px", borderRadius: "3px", background: `${ibp.color}08`, color: ibp.color, fontWeight: 500 }}>{f}</span>)}
                    </div>
                    <div style={{ marginTop: "6px", fontSize: "9.5px", color: T.textFaint }}>{ibp.feltNeeds.length} felt needs · 6 messaging fields</div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Flow connector 2 */}
        <div style={{ display: "flex", justifyContent: "center", height: "32px" }}>
          {selectedIBP ? (
            <svg width="100%" height="32" style={{ overflow: "visible" }}>
              <defs><linearGradient id="f2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={PURPLE} stopOpacity="0.3" /><stop offset="100%" stopColor={EMERALD} stopOpacity="0.3" /></linearGradient></defs>
              <line x1="50%" y1="0" x2="50%" y2="32" stroke="url(#f2)" strokeWidth="2" />
              <circle r="3" fill={EMERALD} opacity="0.8"><animateMotion dur="1.5s" repeatCount="indefinite" path="M500,0 L500,32" /></circle>
            </svg>
          ) : selectedICP ? (
            <div style={{ display: "flex", alignItems: "center", gap: "6px", color: T.textFaint, fontSize: "11px" }}>
              <span style={{ animation: "pulse 2s ease infinite" }}>↑</span> Select a buyer profile to see their messaging <span style={{ animation: "pulse 2s ease infinite" }}>↑</span>
            </div>
          ) : null}
        </div>

        {/* Layer 3 — Messaging */}
        <div style={{ marginBottom: "40px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
            <div style={{ width: "4px", height: "16px", borderRadius: "2px", background: EMERALD }} />
            <Mono style={{ color: EMERALD, fontSize: "9px" }}>Layer 3 — Per-Persona Messaging</Mono>
            <span style={{ fontSize: "10.5px", color: T.textFaint }}>What each buyer needs to hear</span>
          </div>
          {!selectedIBP ? (
            <div style={{ padding: "20px", borderRadius: "12px", background: T.bg, border: `1px solid ${T.border}`, display: "flex", gap: "8px", flexWrap: "wrap", justifyContent: "center", opacity: 0.4 }}>
              {MESSAGING_FIELDS.map(f => (
                <span key={f.key} style={{ fontSize: "11px", padding: "6px 12px", borderRadius: "6px", background: `${f.color}08`, color: f.color, fontWeight: 600, display: "flex", alignItems: "center", gap: "5px" }}>
                  <span>{f.icon}</span> {f.label}
                </span>
              ))}
            </div>
          ) : (
            <div style={{ padding: "24px", borderRadius: "14px", background: T.bg, border: `1.5px solid ${EMERALD}25`, boxShadow: `0 2px 16px ${EMERALD}06`, animation: "fadeSlide 0.4s ease forwards" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "18px" }}>
                <div style={{ width: "8px", height: "8px", borderRadius: "2px", background: activeIBP.color }} />
                <span style={{ fontSize: "15px", fontWeight: 700, color: T.text }}>{activeIBP.name}</span>
                <span style={{ fontSize: "11px", color: T.textFaint }}>Messaging Architecture</span>
                <div style={{ marginLeft: "auto", fontSize: "10px", color: EMERALD, padding: "3px 10px", borderRadius: "5px", background: `${EMERALD}08`, fontWeight: 600 }}>6 fields · Connected to {activeIBP.feltNeeds.length} felt needs</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                {MESSAGING_FIELDS.map(field => {
                  const expanded = expandedMsg === field.key;
                  const value = activeIBP.messaging[field.key];
                  return (
                    <button key={field.key} onClick={() => setExpandedMsg(expanded ? null : field.key)}
                      style={{ padding: expanded ? "14px 16px" : "10px 16px", borderRadius: "10px", cursor: "pointer", textAlign: "left", fontFamily: "inherit", background: expanded ? `${field.color}05` : T.card, border: `1px solid ${expanded ? field.color + "25" : T.border}`, transition: "all 0.25s ease" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span style={{ fontSize: "12px", width: "20px", textAlign: "center" }}>{field.icon}</span>
                        <Mono style={{ fontSize: "8.5px", color: field.color, minWidth: "120px" }}>{field.label}</Mono>
                        {!expanded && <span style={{ fontSize: "12px", color: T.textFaint, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>{value}</span>}
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={T.textFaint} strokeWidth="2" strokeLinecap="round" style={{ flexShrink: 0, transform: expanded ? "rotate(180deg)" : "rotate(0)", transition: "transform 0.2s" }}><polyline points="6 9 12 15 18 9" /></svg>
                      </div>
                      {expanded && (
                        <div style={{ marginTop: "10px", marginLeft: "28px" }}>
                          <p style={{ fontSize: "13px", color: T.textMid, lineHeight: 1.65, margin: 0 }}>{value}</p>
                          {field.key === "painHook" && (
                            <div style={{ marginTop: "8px", fontSize: "10px", color: T.textFaint, display: "flex", alignItems: "center", gap: "6px" }}>
                              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /></svg>
                              Derived from: {activeIBP.name}'s felt needs ({activeIBP.feltNeeds.length} sources)
                            </div>
                          )}
                          {field.key === "valueProp" && (
                            <div style={{ marginTop: "8px", fontSize: "10px", color: T.textFaint, display: "flex", alignItems: "center", gap: "6px" }}>
                              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /></svg>
                              Connected to: {activeICP.name} ICP → {activeIBP.name} psychographics
                            </div>
                          )}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Complexity Counter */}
        <div ref={countRef} style={{ padding: "32px", borderRadius: "16px", background: `linear-gradient(135deg, ${BLUE}04, ${PURPLE}04)`, border: `1.5px solid ${BLUE}15`, textAlign: "center", marginBottom: "24px" }}>
          <Mono style={{ color: BLUE, fontSize: "9px", display: "block", marginBottom: "16px" }}>Total elements in this system</Mono>
          <div className="counter-row" style={{ display: "flex", justifyContent: "center", gap: "32px", flexWrap: "wrap", marginBottom: "20px" }}>
            {[
              { n: counts.icps, label: "ICPs", color: BLUE },
              { n: counts.ibps, label: "Buyer Profiles", color: PURPLE },
              { n: counts.msgSets, label: "Messaging Sets", color: EMERALD },
              { n: counts.msgFields, label: "Messaging Fields", color: AMBER },
              { n: counts.feltNeeds, label: "Felt Needs", color: "#DC2626" },
            ].map((s, i) => (
              <div key={i} style={{ animation: showCount ? `countUp 0.5s ease ${i * 100}ms forwards` : "none", opacity: showCount ? undefined : 0 }}>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "28px", fontWeight: 700, color: s.color, lineHeight: 1 }}>{s.n}</div>
                <div style={{ fontSize: "10.5px", color: T.textFaint, marginTop: "4px" }}>{s.label}</div>
              </div>
            ))}
          </div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "10px 20px", borderRadius: "10px", background: T.card, border: `1px solid ${T.border}` }}>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "22px", fontWeight: 700 }}><GradientText>{counts.total}+</GradientText></span>
            <span style={{ fontSize: "13px", color: T.textMid }}>interconnected data points that stay in sync</span>
          </div>
        </div>

        {/* Insight */}
        <div style={{ padding: "20px 24px", borderRadius: "12px", background: `${EMERALD}06`, border: `1px solid ${EMERALD}18`, display: "flex", alignItems: "flex-start", gap: "12px" }}>
          <span style={{ fontSize: "18px", flexShrink: 0 }}>💡</span>
          <div>
            <p style={{ fontSize: "14px", color: T.text, lineHeight: 1.65, margin: "0 0 8px", fontWeight: 600 }}>Now imagine updating all of this manually.</p>
            <p style={{ fontSize: "13px", color: T.textMid, lineHeight: 1.65, margin: 0 }}>
              A pain point shifts on a sales call. You'd need to update the ICP's felt needs, then find every buyer profile that inherits from it, update their felt needs, then rewrite the pain hook, the value prop, and the proof point for each one. Across {counts.icps} ICPs and {counts.ibps} buyer profiles, that's {counts.total}+ fields to check. In Profile Base, you approve one suggested update — and the entire system adapts.
            </p>
          </div>
        </div>

      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FEATURES GRID
// ─────────────────────────────────────────────────────────────────────────────
function Features() {
  const r0 = useReveal(0);
  const iconStyle = { width: "36px", height: "36px", padding: "8px", borderRadius: "9px", background: `${BLUE}08`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "14px" };
  const features = [
    { icon: <div style={iconStyle}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={BLUE} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg></div>, title: "Conversational ICP Builder", desc: "Build your ICP through a guided chat — not templates. Works from whatever you have, messy notes included." },
    { icon: <div style={{ ...iconStyle, background: `${PURPLE}08` }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={PURPLE} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg></div>, title: "Persona Simulation", desc: "Test messaging against simulated buyers grounded in real firmographics, psychographics, and buyer language." },
    { icon: <div style={iconStyle}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={BLUE} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" /></svg></div>, title: "MCP Distribution", desc: "One-click connection to Claude, ChatGPT, and your content tools. Your ICP is just there — every session." },
    { icon: <div style={{ ...iconStyle, background: `${PURPLE}08` }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={PURPLE} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" /></svg></div>, title: "Structured Profile System", desc: "Up to 10 ICPs × 5 IBPs each. Firmographics, technographics, felt needs, buyer language — all editable." },
    { icon: <div style={iconStyle}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={BLUE} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg></div>, title: "Content Grading", desc: "Score every deck, doc, and page against your live ICP across five dimensions. See what's on-message and where it drifted." },
    { icon: <div style={{ ...iconStyle, background: `${PURPLE}08` }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={PURPLE} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /><path d="M2 8c0-3.3 2.7-6 6-6" /><path d="M22 8c0-3.3-2.7-6-6-6" /></svg></div>, title: "Market Intelligence Briefs", desc: "Weekly Slack briefs with news and competitive signals filtered through your specific ICP segments." },
  ];
  return (
    <section id="features" style={{ padding: "100px 24px", background: T.bg }}>
      <div style={{ maxWidth: "960px", margin: "0 auto" }}>
        <div ref={r0.ref} style={{ ...r0.style, textAlign: "center", marginBottom: "56px" }}>
          <Mono style={{ color: PURPLE, display: "block", marginBottom: "12px" }}>Features</Mono>
          <h2 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "clamp(26px, 3.5vw, 38px)", fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1.15, color: T.text }}>Everything your ICP needs to stay alive.</h2>
        </div>
        <div className="grid-3" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px" }}>
          {features.map((f, i) => {
            const r = useReveal(i * 80);
            return (
              <div key={i} ref={r.ref} style={{ ...r.style, padding: "28px 24px", borderRadius: "14px", border: `1px solid ${T.border}`, background: T.card, transition: "border-color 0.2s, box-shadow 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = `${BLUE}40`; e.currentTarget.style.boxShadow = `0 4px 20px ${BLUE}0A`; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.boxShadow = "none"; }}>
                {f.icon}
                <h3 style={{ fontSize: "15px", fontWeight: 700, color: T.text, margin: "0 0 8px", letterSpacing: "-0.01em" }}>{f.title}</h3>
                <p style={{ fontSize: "13px", lineHeight: 1.6, color: T.textMuted, margin: 0 }}>{f.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PRICING
// ─────────────────────────────────────────────────────────────────────────────
function Pricing() {
  const [annual, setAnnual] = useState(false);
  const r0 = useReveal(0);

  const plans = [
    {
      name: "Base",
      price: 49,
      tagline: "Build · Maintain · Distribute",
      desc: "The living ICP platform. Build your Ideal Customer Profile, keep it current automatically, and distribute it to every AI tool in your stack.",
      accent: BLUE,
      popular: false,
      cta: "Get Started",
      features: [
        "Conversational ICP Builder",
        "Material ingestion (docs, transcripts, CRM exports)",
        "Up to 10 ICPs × 5 IBPs each",
        "Weekly suggested updates with approval workflow",
        "Buyer language capture",
        "MCP distribution to Claude, ChatGPT, and more",
        "Per-persona messaging architecture",
        "Product catalog",
      ],
    },
    {
      name: "Simulate",
      price: 100,
      tagline: "Everything in Base + Persona Simulation",
      desc: "Test your messaging before you spend your budget. Chat with AI that thinks, talks, and pushes back like your actual buyers.",
      accent: PURPLE,
      popular: true,
      cta: "Get Simulate",
      features: [
        "Everything in Base",
        "Persona simulation mode",
        "Messaging validation against simulated buyers",
        "Objection rehearsal",
        "Cross-persona comparison",
        "Simulation accessible via MCP",
      ],
    },
    {
      name: "Complete",
      price: 150,
      tagline: "Everything in Simulate + Signals",
      desc: "Proactive market intelligence filtered through your ICP. Know when competitors reposition or buyer pain points shift — before your campaigns drift.",
      accent: EMERALD,
      popular: false,
      cta: "Get Complete",
      features: [
        "Everything in Simulate",
        "Weekly market intelligence briefs via Slack",
        "Competitive repositioning alerts",
        "Buyer behavior shift detection",
        "ICP-filtered signal sources",
      ],
    },
  ];

  return (
    <section id="pricing" style={{ padding: "100px 24px", background: T.bg }}>
      <div style={{ maxWidth: "1060px", margin: "0 auto" }}>
        <div ref={r0.ref} style={{ ...r0.style, textAlign: "center", marginBottom: "40px" }}>
          <Mono style={{ color: PURPLE, display: "block", marginBottom: "12px" }}>Pricing</Mono>
          <h2 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "clamp(26px, 3.5vw, 38px)", fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1.15, color: T.text, marginBottom: "12px" }}>
            One ICP platform. Three ways to use it.
          </h2>
          <p style={{ fontSize: "15px", color: T.textMuted, lineHeight: 1.7, marginBottom: "28px", maxWidth: "480px", marginLeft: "auto", marginRight: "auto" }}>
            Start with the living ICP. Add simulation when you're ready to test messaging. Add signals when you want proactive intelligence.
          </p>

          {/* Annual / Monthly toggle */}
          <div style={{ display: "inline-flex", alignItems: "center", gap: "4px", background: T.card, borderRadius: "40px", padding: "4px", border: `1px solid ${T.border}` }}>
            <button onClick={() => setAnnual(false)} style={{
              padding: "8px 20px", borderRadius: "36px", border: "none",
              background: !annual ? T.text : "transparent", color: !annual ? "#fff" : T.textFaint,
              fontSize: "13px", fontWeight: 600, cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s",
            }}>Monthly</button>
            <button onClick={() => setAnnual(true)} style={{
              padding: "8px 20px", borderRadius: "36px", border: "none",
              background: annual ? T.text : "transparent", color: annual ? "#fff" : T.textFaint,
              fontSize: "13px", fontWeight: 600, cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s",
              display: "flex", alignItems: "center", gap: "6px",
            }}>
              Annual
              <span style={{ fontSize: "10px", fontWeight: 700, background: annual ? "rgba(255,255,255,0.2)" : `${EMERALD}15`, color: annual ? "#fff" : EMERALD, padding: "2px 7px", borderRadius: "20px" }}>Save 20%</span>
            </button>
          </div>
        </div>

        {/* Cards */}
        <div className="grid-3" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", alignItems: "start" }}>
          {plans.map((plan, idx) => {
            const displayPrice = annual ? Math.round(plan.price * 0.8) : plan.price;
            const r = useReveal(idx * 100);
            return (
              <div key={plan.name} ref={r.ref} style={{
                ...r.style,
                borderRadius: "16px", overflow: "hidden",
                background: T.card,
                border: plan.popular ? `2px solid ${plan.accent}` : `1px solid ${T.border}`,
                boxShadow: plan.popular ? `0 8px 24px ${plan.accent}12` : "0 1px 3px rgba(0,0,0,0.04)",
                transition: "transform 0.3s ease, box-shadow 0.3s ease",
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = `0 16px 40px ${plan.accent}15`; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = plan.popular ? `0 8px 24px ${plan.accent}12` : "0 1px 3px rgba(0,0,0,0.04)"; }}
              >
                {plan.popular && (
                  <div style={{ background: plan.accent, color: "#fff", textAlign: "center", padding: "6px 0", fontSize: "10px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>Most Popular</div>
                )}
                <div style={{ padding: "28px 24px" }}>
                  <Mono style={{ color: plan.accent, fontSize: "9px", display: "block", marginBottom: "8px" }}>{plan.name}</Mono>

                  <div style={{ display: "flex", alignItems: "baseline", gap: "2px", marginBottom: "4px" }}>
                    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "40px", fontWeight: 700, color: T.text, lineHeight: 1, letterSpacing: "-0.03em" }}>${displayPrice}</span>
                    <span style={{ fontSize: "14px", color: T.textFaint, fontWeight: 500 }}>/mo</span>
                  </div>

                  {annual && (
                    <div style={{ fontSize: "11.5px", color: plan.accent, fontWeight: 600, marginBottom: "4px" }}>
                      ${displayPrice * 12}/year · Save ${(plan.price - displayPrice) * 12}/yr
                    </div>
                  )}

                  <p style={{ fontSize: "12.5px", color: T.textMuted, lineHeight: 1.55, margin: "10px 0 20px", minHeight: "48px" }}>{plan.desc}</p>

                  <button onClick={() => window.open(TYPEFORM_URL, "_blank")} style={{
                    width: "100%", padding: "12px", borderRadius: "10px",
                    border: plan.popular ? "none" : `1.5px solid ${plan.accent}`,
                    background: plan.popular ? plan.accent : "transparent",
                    color: plan.popular ? "#fff" : plan.accent,
                    fontSize: "13.5px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
                    transition: "all 0.2s",
                  }}>{plan.cta}</button>
                </div>

                <div style={{ padding: "16px 24px 24px", borderTop: `1px solid ${T.border}` }}>
                  <div style={{ fontSize: "10px", fontWeight: 700, color: T.textFaint, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: "12px" }}>
                    {idx === 0 ? "What's included" : idx === 1 ? "Everything in Base, plus" : "Everything in Simulate, plus"}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {plan.features.map((f, i) => (
                      <div key={i} style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={plan.accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: "2px" }}>
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        <span style={{ fontSize: "12.5px", color: T.textMid, lineHeight: 1.4 }}>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom note */}
        <p style={{ textAlign: "center", fontSize: "13px", color: T.textFaint, lineHeight: 1.6, maxWidth: "520px", margin: "32px auto 0" }}>
          All plans include unlimited team member access to the ICP. Need enterprise features?{" "}
          <span style={{ color: BLUE, fontWeight: 600, cursor: "pointer" }}>Let's talk.</span>
        </p>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CTA FOOTER
// ─────────────────────────────────────────────────────────────────────────────
function CTAFooter() {
  const [email, setEmail] = useState("");
  const r0 = useReveal(0);
  return (
    <section id="waitlist" style={{ padding: "100px 24px 60px", background: T.card, borderTop: `1px solid ${T.border}` }}>
      <div ref={r0.ref} style={{ ...r0.style, maxWidth: "640px", margin: "0 auto", textAlign: "center" }}>
        <h2 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "clamp(28px, 4vw, 42px)", fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1.12, color: T.text, marginBottom: "16px" }}>
          Your ICP should be a living system,<br /><GradientText>not a static document.</GradientText>
        </h2>
        <p style={{ fontSize: "15px", color: T.textMuted, lineHeight: 1.7, marginBottom: "32px" }}>Stop rebuilding your ICP every 6 months. Start maintaining it automatically.</p>
        <div style={{ display: "flex", gap: "8px", alignItems: "center", background: T.bg, border: `1px solid ${T.border}`, borderRadius: "12px", padding: "6px 6px 6px 20px", boxShadow: "0 4px 24px rgba(0,0,0,0.06)", maxWidth: "440px", margin: "0 auto 16px" }}>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key === "Enter" && handleWaitlist(email)} placeholder="you@company.com" style={{ flex: 1, border: "none", outline: "none", fontSize: "14px", color: T.text, fontFamily: "inherit", background: "transparent" }} />
          <button onClick={() => handleWaitlist(email)} style={{ padding: "12px 24px", borderRadius: "8px", border: "none", background: `linear-gradient(135deg, ${BLUE}, ${PURPLE})`, color: "#fff", fontSize: "13.5px", fontWeight: 600, cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap" }}>Join the Waitlist</button>
        </div>
        <p style={{ fontSize: "11.5px", color: T.textFaint }}>Free during beta · No credit card · Set up in an afternoon</p>
      </div>
      <div className="footer-bar" style={{ maxWidth: "960px", margin: "80px auto 0", paddingTop: "28px", borderTop: `1px solid ${T.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div style={{ width: "22px", height: "22px", borderRadius: "5px", background: `linear-gradient(135deg, ${BLUE}, ${PURPLE})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
          </div>
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "12px", fontWeight: 700 }}><GradientText>Profile Base</GradientText></span>
        </div>
        <span style={{ fontSize: "11.5px", color: T.textFaint }}>© 2026 Profile Base · Built for teams who take their ICP seriously.</span>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// APP — Full Landing Page
// ─────────────────────────────────────────────────────────────────────────────
export default function LandingPage() {
  return (
    <div style={{ fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif", background: T.bg, color: T.text, minHeight: "100vh", overflowX: "hidden" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet" />
      <style>{`
        @keyframes fadeSlide { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse { 0%, 100% { opacity: 0.4; } 50% { opacity: 1; } }
        @keyframes countUp { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }
        * { box-sizing: border-box; margin: 0; }
        html { scroll-behavior: smooth; }
        ::selection { background: ${BLUE}20; }

        /* ── Responsive grid classes ── */
        .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
        .grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
        .grid-pillars { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; align-items: center; }
        .grid-ibp { display: grid; gap: 10px; }
        .pillar-tabs { display: flex; gap: 4px; }
        .counter-row { display: flex; justify-content: center; gap: 32px; flex-wrap: wrap; }
        .footer-bar { display: flex; justify-content: space-between; align-items: center; }
        .pain-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
        .pain-grid-6 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }

        @media (max-width: 768px) {
          .grid-3 { grid-template-columns: 1fr !important; }
          .grid-2 { grid-template-columns: 1fr !important; }
          .grid-pillars { grid-template-columns: 1fr !important; gap: 24px !important; padding: 24px !important; }
          .grid-ibp { grid-template-columns: repeat(2, 1fr) !important; }
          .pain-grid { grid-template-columns: 1fr !important; }
          .pain-grid-6 { grid-template-columns: repeat(2, 1fr) !important; }
          .pillar-tabs { flex-wrap: wrap; gap: 3px !important; }
          .pillar-tabs button { flex: 0 0 calc(33.33% - 2px) !important; font-size: 12px !important; padding: 10px 8px !important; gap: 4px !important; }
          .counter-row { gap: 20px !important; }
          .counter-row > div > div:first-child { font-size: 22px !important; }
          .footer-bar { flex-direction: column; gap: 12px; text-align: center; }
        }

        @media (max-width: 480px) {
          .pillar-tabs button { flex: 0 0 calc(33.33% - 2px) !important; font-size: 11px !important; padding: 9px 6px !important; }
          .pillar-tabs button span { display: none !important; }
          .grid-ibp { grid-template-columns: 1fr !important; }
          .pain-grid-6 { grid-template-columns: 1fr !important; }
          .counter-row { gap: 16px !important; }
        }
      `}</style>

      <Nav />
      <Hero />
      <PainSection />
      <Pillars />
      <RelationalSection />
      <Features />
      <Pricing />
      <CTAFooter />
    </div>
  );
}
