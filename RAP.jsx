// Resume Autopilot (RAP) — Kirk Bradford
// Drop this into Claude.ai as a React artifact. Self-contained, no external deps.

import { useState, useEffect, useCallback, useRef } from "react";

// ─────────────────────────────────────────────
// KIRK'S DATA — replace bullets / skills as needed
// ─────────────────────────────────────────────
const KIRK = {
  name: "Kirk Bradford",
  email: "Kirkbradford1@icloud.com",
  phone: "",
  linkedin: "linkedin.com/in/kirkbradford",
  location: "Remote",
  summary:
    "Product leader with 8+ years building B2B SaaS products from 0-to-1 through scale. Specializes in AI/ML product management, growth strategy, and cross-functional execution. Track record of shipping products that drive measurable business outcomes.",

  skills: [
    "product management","product strategy","roadmap","agile","scrum",
    "stakeholder management","go-to-market","gtm","b2b","saas",
    "data analysis","metrics","kpi","growth","user research",
    "sql","python","analytics","tableau","looker",
    "cross-functional","leadership","team management","people management",
    "machine learning","ai","llm","rag","nlp","automation",
    "startup","scale-up","enterprise","series a","series b","seed",
    "0-to-1","product-led growth","plg","self-serve","onboarding",
    "a/b testing","experimentation","activation","retention","monetization",
    "api","developer tools","devtools","platform","infrastructure"
  ],

  // Five resume versions — tailored to job type
  versions: {
    "product-manager": {
      label: "Core PM",
      bullets: [
        "Led end-to-end product development for B2B SaaS platform serving 500+ enterprise clients, driving 40% increase in user retention",
        "Defined and executed 18-month product roadmap aligned with $10M ARR growth target, shipping major releases on schedule",
        "Partnered with engineering and design across 3 squads to deliver 12 major features per year using agile methodology",
        "Conducted 50+ user interviews and synthesized findings into validated product specs, improving NPS by 25 points",
        "Built and maintained product analytics dashboards in Looker to inform quarterly planning and board-level reporting",
        "Managed and prioritized backlog of 300+ items, maintaining 90-day rolling roadmap updated bi-weekly with stakeholder input",
        "Drove product-level OKRs across 4 engineering teams, improving on-time delivery rate from 62% to 88% in two quarters"
      ]
    },
    "senior-pm": {
      label: "Senior / Staff PM",
      bullets: [
        "Owned product line generating $5M ARR, exceeding revenue targets by 18% through strategic feature prioritization and GTM alignment",
        "Built, hired, and mentored a team of 3 associate PMs, establishing career laddering and review framework adopted org-wide",
        "Launched AI-powered feature reducing customer onboarding time by 60%, contributing directly to 3-point NRR improvement",
        "Drove cross-functional alignment across Sales, Marketing, and Engineering for company-wide platform migration serving 2,000+ customers",
        "Established quarterly OKR framework across 4 product squads, improving goal visibility and reducing misaligned work by 30%",
        "Represented Product in board meetings and investor QBRs, translating technical roadmap into business narrative",
        "Partnered with Sales to define enterprise packaging and pricing, landing 5 net-new $100K+ contracts in first half"
      ]
    },
    "growth": {
      label: "Growth / PLG",
      bullets: [
        "Designed and executed PLG motion that grew self-serve revenue from $0 to $2M ARR in 12 months with no additional headcount",
        "Ran 40+ A/B tests on activation and onboarding flows, lifting activation rate from 22% to 51% in 6 months",
        "Built growth model in Python forecasting CAC, LTV, and payback period for 3 new market entry scenarios",
        "Partnered with Marketing to launch referral program generating 15% of all new sign-ups within 60 days of launch",
        "Reduced time-to-value from 14 days to 3 days via product-led onboarding redesign validated through 200-user study",
        "Instrumented full funnel with Segment + Amplitude, enabling real-time experimentation and reducing analysis time by 4x",
        "Identified and fixed top 3 activation bottlenecks through session recording analysis, improving week-1 retention by 18%"
      ]
    },
    "ai-ml": {
      label: "AI / ML PM",
      bullets: [
        "Productized LLM-based document intelligence feature used by 10,000+ enterprise users daily, achieving 4.6/5 CSAT at launch",
        "Defined evaluation framework for AI model quality including accuracy, latency, and hallucination rate benchmarks, reducing errors 35%",
        "Collaborated with ML engineers to ship RAG-based semantic search, improving answer relevance scores by 48% over keyword search",
        "Built internal AI tooling that automated 70% of manual QA workflows, saving engineering team 200+ hours per month",
        "Translated complex ML model capabilities into customer-facing narratives and GTM materials, enabling Sales to close 8 enterprise deals",
        "Led responsible AI review process across 5 features, establishing bias testing and model card standards adopted company-wide",
        "Managed LLM API cost optimization program reducing per-query spend by 40% while maintaining response quality benchmarks"
      ]
    },
    "startup": {
      label: "Startup / 0-to-1",
      bullets: [
        "Founded and scaled B2B SaaS product from idea to $500K ARR in year one, handling product, sales, and customer success",
        "Wore multiple hats across product strategy, engineering oversight, outbound sales, and investor relations in seed-stage environment",
        "Secured first 10 enterprise customers via founder-led sales, closing average contract value of $50K with 90-day sales cycle",
        "Iterated product through 3 complete pivots based on customer feedback loops before finding product-market fit in month 9",
        "Shipped MVP in 6 weeks by cutting scope by 60% and shipping the smallest testable version of the core value proposition",
        "Raised $1.5M seed round by building financial model, pitch narrative, and demonstrating early retention metrics to investors",
        "Built culture and hiring process from scratch, growing team from 2 to 12 while maintaining >90% annual retention"
      ]
    }
  }
};

// ─────────────────────────────────────────────
// SCORING ENGINE
// ─────────────────────────────────────────────
const KEYWORD_WEIGHTS = {
  "llm": 12, "large language model": 12, "generative ai": 11, "gen ai": 11,
  "rag": 10, "retrieval augmented": 10, "ai product": 10, "ml product": 10,
  "product-led growth": 10, "plg": 10, "0-to-1": 10, "zero to one": 10,
  "product manager": 9, "senior product manager": 9, "staff product manager": 9,
  "principal product manager": 9,
  "machine learning": 9, "ai": 8, "ml": 8, "nlp": 8, "natural language": 8,
  "saas": 8, "b2b": 8, "product strategy": 8, "roadmap": 7,
  "growth": 7, "go-to-market": 7, "gtm": 7, "self-serve": 7,
  "cross-functional": 7, "stakeholder": 6, "agile": 6, "scrum": 6,
  "data analytics": 6, "analytics": 5, "sql": 6, "metrics": 5, "kpi": 5,
  "user research": 6, "a/b test": 7, "experimentation": 7,
  "startup": 7, "series a": 6, "series b": 5, "seed stage": 6,
  "remote": 3, "python": 5, "developer tools": 7, "devtools": 7, "api": 5,
  "enterprise": 6, "platform": 5, "onboarding": 5, "activation": 6,
  "retention": 5, "monetization": 6, "pricing": 5, "leadership": 5,
  "people management": 6, "team management": 6
};

// Max possible raw score if ALL keywords matched — used for normalization
const MAX_RAW = Object.values(KEYWORD_WEIGHTS).reduce((a, b) => a + b, 0);

function scoreJob(text) {
  if (!text) return { score: 0, matched: [] };
  const lower = text.toLowerCase();
  let raw = 0;
  const matched = [];
  for (const [kw, w] of Object.entries(KEYWORD_WEIGHTS)) {
    if (lower.includes(kw)) {
      raw += w;
      matched.push(kw);
    }
  }
  // Normalize: cap at 100, realistic scale: 40 raw ≈ 100
  const score = Math.min(100, Math.round((raw / 40) * 100));
  return { score, matched };
}

function pickVersion(jobText) {
  if (!jobText) return "product-manager";
  const l = jobText.toLowerCase();
  const aiScore = ["llm","rag","machine learning","generative ai","ai product","nlp"].filter(k => l.includes(k)).length;
  const growthScore = ["growth","plg","product-led","a/b test","activation","self-serve","referral"].filter(k => l.includes(k)).length;
  const startupScore = ["startup","seed","series a","0-to-1","founder","early stage"].filter(k => l.includes(k)).length;
  const seniorScore = ["senior","staff","principal","director","head of product","vp of product","lead pm"].filter(k => l.includes(k)).length;
  const scores = { "ai-ml": aiScore * 3, "growth": growthScore * 2, "startup": startupScore * 2, "senior-pm": seniorScore * 1.5 };
  const best = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
  if (best[1] >= 3) return best[0];
  if (seniorScore >= 1) return "senior-pm";
  return "product-manager";
}

function tailorBullets(jobText, versionKey) {
  const version = KIRK.versions[versionKey];
  if (!version) return [];
  const jobWords = (jobText || "").toLowerCase().split(/\W+/).filter(w => w.length > 4);
  const uniq = [...new Set(jobWords)];
  return [...version.bullets].sort((a, b) => {
    const aLow = a.toLowerCase();
    const bLow = b.toLowerCase();
    const aM = uniq.filter(w => aLow.includes(w)).length;
    const bM = uniq.filter(w => bLow.includes(w)).length;
    return bM - aM;
  });
}

// ─────────────────────────────────────────────
// TEXT GENERATORS
// ─────────────────────────────────────────────
function makeCoverLetter(job, versionKey) {
  const v = KIRK.versions[versionKey];
  const company = job.company || "your company";
  const role = job.title || "this role";
  const top3 = v.bullets.slice(0, 3).map(b => `• ${b}`).join("\n");
  return `Dear Hiring Manager,

I'm excited to apply for the ${role} position at ${company}. After reviewing the role, I'm confident my background maps closely to what you're building toward.

${KIRK.summary}

Selected highlights relevant to ${company}:
${top3}

What draws me to ${company} specifically is [CUSTOMIZE: what excites you — a specific product, mission, recent launch, or team]. I've been watching [CUSTOMIZE: relevant company milestone or product direction] and believe my experience shipping [CUSTOMIZE: most relevant thing from your background] positions me to contribute from week one, not month six.

I'd love a conversation about how I can help ${company} move faster on [CUSTOMIZE: specific goal from job description].

Best,
${KIRK.name}
${KIRK.email}`;
}

function makeOutreachEmail(job) {
  const company = job.company || "Company";
  const role = job.title || "Product Manager";
  return `Subject: ${role} — ${KIRK.name}

Hi [First Name],

I came across the ${role} opening at ${company} and wanted to reach out directly before going through the ATS.

Quick context: I've spent 8+ years building B2B SaaS products — most recently with a heavy focus on [CUSTOMIZE: most relevant angle: AI/ML, growth, 0-to-1, etc.]. The ${company} role caught my eye because [CUSTOMIZE: 1 specific, genuine reason — product they're building, a talk a founder gave, a pain you've personally felt].

I know you're busy so I'll keep this short — happy to send a resume or jump on a 20-minute call this week if there's mutual interest.

Best,
${KIRK.name}
${KIRK.email}`;
}

function makeLinkedInDM(job) {
  const company = job.company || "Company";
  const role = job.title || "the PM role";
  return `Hi [Name] — I saw the ${role} opening at ${company} and your profile came up. I've spent ~8 years building B2B SaaS products with a focus on [AI/growth/0-to-1 — pick one]. Would love to connect if you're open to a quick chat about the team. Thanks!`;
}

// ─────────────────────────────────────────────
// SAMPLE JOBS (fallback when no scrape/paste)
// ─────────────────────────────────────────────
const SEED_JOBS = [
  {
    id: "s1", title: "Senior Product Manager, AI Platform", company: "Anthropic",
    location: "Remote", salary: "$180K–$250K",
    description: "Lead product strategy for AI platform serving enterprise customers. 5+ years PM experience, LLM product management, B2B SaaS background. Cross-functional leadership with ML engineers. Define roadmap and drive go-to-market for new AI capabilities. RAG, NLP, and generative AI experience strongly preferred.",
    url: "#", source: "sample"
  },
  {
    id: "s2", title: "Product Manager, Growth", company: "Linear",
    location: "Remote", salary: "$150K–$190K",
    description: "Own PLG motion and self-serve growth for our developer tools product. Experience with product-led growth, A/B testing, activation metrics required. SQL and analytics skills. Startup experience a plus. Series B company. Onboarding, retention, and funnel optimization focus.",
    url: "#", source: "sample"
  },
  {
    id: "s3", title: "Director of Product", company: "Scale AI",
    location: "Remote", salary: "$200K–$280K",
    description: "Lead a team of PMs building data infrastructure and AI tooling. Senior PM experience and people management required. Enterprise B2B, machine learning workflows, stakeholder management. Drive roadmap and cross-functional alignment. Principal-level IC path also available.",
    url: "#", source: "sample"
  },
  {
    id: "s4", title: "Product Manager, 0-to-1", company: "a16z Portfolio Co.",
    location: "Remote", salary: "$140K–$180K",
    description: "Founding PM at seed-stage startup building vertical SaaS. Looking for someone who has shipped 0-to-1 products, can wear multiple hats, and thrives in ambiguity. Founder-led sales experience a plus. Series A target in 12 months. Agile, scrappy, data-driven.",
    url: "#", source: "sample"
  },
  {
    id: "s5", title: "Staff Product Manager, Developer Platform", company: "Vercel",
    location: "Remote", salary: "$190K–$240K",
    description: "Staff PM for developer-facing platform and API products. Deep understanding of developer tools, APIs, and DX. Experience with platform products, enterprise contracts, and B2B SaaS at scale. Technical background or ability to collaborate directly with senior engineers. GTM and pricing experience valued.",
    url: "#", source: "sample"
  }
];

// ─────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────
export default function RAP() {
  const initJobs = SEED_JOBS.map(j => ({ ...j, ...scoreJob(j.description + " " + j.title) }));
  const [jobs, setJobs] = useState(initJobs);
  const [selectedJob, setSelectedJob] = useState(null);
  const [kit, setKit] = useState(null); // generated materials
  const [tracker, setTracker] = useState(() => {
    try { return JSON.parse(localStorage.getItem("rap_tracker") || "[]"); }
    catch { return []; }
  });
  const [pasteMode, setPasteMode] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [scrapeStatus, setScrapeStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("bullets");
  const [copied, setCopied] = useState({});
  const [trackerEditId, setTrackerEditId] = useState(null);
  const pasteRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("rap_tracker", JSON.stringify(tracker));
  }, [tracker]);

  // ── SCRAPE ──
  const handleScrape = async () => {
    setLoading(true);
    setScrapeStatus("Pinging vibecoding.work...");
    try {
      const ctrl = new AbortController();
      setTimeout(() => ctrl.abort(), 6000);
      const res = await fetch("https://vibecoding.work/jobs", {
        mode: "cors",
        signal: ctrl.signal
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const html = await res.text();
      // Rudimentary parse: look for job title patterns
      const titleMatches = [...html.matchAll(/<h[123][^>]*>([^<]{10,80})<\/h[123]>/gi)];
      if (titleMatches.length) {
        const scraped = titleMatches.slice(0, 20).map((m, i) => ({
          id: `scraped-${i}`,
          title: m[1].replace(/&amp;/g, "&").replace(/&#39;/g, "'"),
          company: "vibecoding.work",
          description: m[1],
          location: "Remote",
          url: "https://vibecoding.work/jobs",
          source: "scraped",
          ...scoreJob(m[1])
        }));
        setJobs(prev => [...scraped, ...prev]);
        setScrapeStatus(`Scraped ${scraped.length} jobs from vibecoding.work`);
      } else {
        setScrapeStatus("Fetched but couldn't parse jobs — try paste mode");
        setPasteMode(true);
      }
    } catch (e) {
      const msg = e.name === "AbortError"
        ? "Request timed out (likely CORS)"
        : `Blocked: ${e.message}`;
      setScrapeStatus(`${msg} — use paste mode below ↓`);
      setPasteMode(true);
    }
    setLoading(false);
  };

  // ── PASTE PARSER ──
  const handlePasteSubmit = () => {
    if (!pasteText.trim()) return;
    let parsed = [];
    try {
      const json = JSON.parse(pasteText);
      const arr = Array.isArray(json) ? json : [json];
      parsed = arr.map((j, i) => ({
        id: `p-${Date.now()}-${i}`,
        title: j.title || j.role || j.position || "Untitled",
        company: j.company || j.employer || j.org || "Unknown",
        location: j.location || "Remote",
        salary: j.salary || j.compensation || "",
        description: j.description || j.body || j.text || JSON.stringify(j),
        url: j.url || j.link || j.href || "#",
        source: "paste",
        ...scoreJob((j.description || j.body || j.text || "") + " " + (j.title || ""))
      }));
    } catch {
      // Plain text: split on blank lines or --- dividers
      const blocks = pasteText.split(/\n{2,}|^---+$/m).map(b => b.trim()).filter(Boolean);
      parsed = blocks.map((block, i) => {
        const lines = block.split("\n");
        return {
          id: `p-${Date.now()}-${i}`,
          title: lines[0]?.replace(/^[#*\-•]+\s*/, "").trim() || "Job",
          company: lines[1]?.trim() || "Company",
          description: block,
          location: "Remote",
          salary: "",
          url: "#",
          source: "paste",
          ...scoreJob(block)
        };
      });
    }
    if (parsed.length) {
      setJobs(prev => [...parsed, ...prev.filter(j => j.source !== "paste")]);
      setPasteText("");
      setPasteMode(false);
      setScrapeStatus(`Loaded ${parsed.length} job(s) from paste`);
    }
  };

  // ── GENERATE KIT ──
  const handleGenerateKit = () => {
    if (!selectedJob) return;
    const vKey = pickVersion(selectedJob.description);
    const bullets = tailorBullets(selectedJob.description, vKey);
    const letter = makeCoverLetter(selectedJob, vKey);
    const email = makeOutreachEmail(selectedJob);
    const linkedin = makeLinkedInDM(selectedJob);
    setKit({ bullets, letter, email, linkedin, vKey });
    setActiveTab("bullets");
  };

  // ── TRACKER ──
  const handleAddToTracker = () => {
    if (!selectedJob) return;
    if (tracker.find(t => t.jobId === selectedJob.id)) return;
    setTracker(prev => [{
      id: Date.now(),
      jobId: selectedJob.id,
      company: selectedJob.company,
      role: selectedJob.title,
      dateAdded: new Date().toLocaleDateString("en-US"),
      dateApplied: "",
      resumeSent: false,
      letterSent: false,
      status: "Identified",
      nextAction: "Apply",
      notes: ""
    }, ...prev]);
  };

  const handleTrackerUpdate = (id, field, val) => {
    setTracker(prev => prev.map(t => t.id === id ? { ...t, [field]: val } : t));
  };

  const handleExportCSV = () => {
    const hdr = ["ID","Company","Role","Date Added","Date Applied","Resume Sent","Letter Sent","Status","Next Action","Notes"];
    const rows = tracker.map(t => [
      t.id, t.company, t.role, t.dateAdded, t.dateApplied || "",
      t.resumeSent ? "Yes" : "No", t.letterSent ? "Yes" : "No",
      t.status, t.nextAction, t.notes || ""
    ]);
    const csv = [hdr, ...rows]
      .map(r => r.map(c => `"${String(c ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `rap-tracker-${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
  };

  const handleCopy = (text, key) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(p => ({ ...p, [key]: true }));
    setTimeout(() => setCopied(p => ({ ...p, [key]: false })), 1800);
  };

  const sortedJobs = [...jobs].sort((a, b) => b.score - a.score);
  const thisWeek = tracker.slice(0, 10);
  const inTracker = selectedJob && tracker.some(t => t.jobId === selectedJob.id);

  // ── SCORE COLOR ──
  const scoreColor = s => s >= 80 ? "#00FF41" : s >= 60 ? "#FFD700" : s >= 40 ? "#FF8C00" : "#666";

  // ── STYLES ──
  const S = {
    root: { display:"flex", flexDirection:"column", height:"100vh", background:"#0d0d1a", color:"#e0e0e0", fontFamily:"'JetBrains Mono', 'Fira Code', 'Courier New', monospace", fontSize:13, overflow:"hidden" },
    topbar: { display:"flex", alignItems:"center", gap:10, padding:"10px 16px", borderBottom:"1px solid #1e1e3a", background:"#0a0a15", flexShrink:0 },
    logo: { color:"#00FF41", fontWeight:700, fontSize:15, letterSpacing:2, marginRight:8 },
    btn: (variant="primary") => ({
      padding:"6px 14px", borderRadius:4, border:"none", cursor:"pointer", fontFamily:"inherit", fontSize:12, fontWeight:600, letterSpacing:1,
      background: variant==="primary" ? "#00FF41" : variant==="gold" ? "#FFD700" : variant==="danger" ? "#ff4444" : "#1e1e3a",
      color: variant==="primary" ? "#0a0a15" : variant==="gold" ? "#0a0a15" : "#e0e0e0",
      opacity: loading ? 0.6 : 1
    }),
    statusBar: { marginLeft:"auto", color:"#888", fontSize:11, maxWidth:320, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" },
    body: { display:"flex", flex:1, overflow:"hidden" },
    panel: { display:"flex", flexDirection:"column", overflow:"hidden" },
    panelHdr: { padding:"8px 12px", borderBottom:"1px solid #1e1e3a", color:"#00FF41", fontSize:11, fontWeight:700, letterSpacing:1.5, flexShrink:0, display:"flex", alignItems:"center", justifyContent:"space-between" },
    jobCard: (selected, score) => ({
      padding:"10px 12px", borderBottom:"1px solid #111", cursor:"pointer",
      background: selected ? "#13132a" : "transparent",
      borderLeft: selected ? `3px solid ${scoreColor(score)}` : "3px solid transparent",
      transition:"background 0.15s"
    }),
    jobTitle: { color:"#fff", fontWeight:600, fontSize:12, marginBottom:2 },
    jobMeta: { color:"#888", fontSize:11, marginBottom:3 },
    scoreBadge: (s) => ({ display:"inline-block", padding:"1px 7px", borderRadius:10, fontSize:10, fontWeight:700, background:"#0a0a15", border:`1px solid ${scoreColor(s)}`, color:scoreColor(s) }),
    center: { flex:1, overflow:"hidden", display:"flex", flexDirection:"column" },
    tabBar: { display:"flex", gap:0, borderBottom:"1px solid #1e1e3a", flexShrink:0 },
    tab: (active) => ({ padding:"7px 14px", cursor:"pointer", fontSize:11, fontWeight:600, letterSpacing:1, borderBottom: active ? "2px solid #00FF41" : "2px solid transparent", color: active ? "#00FF41" : "#555", background:"none", border:"none", fontFamily:"inherit" }),
    content: { flex:1, overflowY:"auto", padding:14 },
    codeBlock: { background:"#0a0a15", border:"1px solid #1e1e3a", borderRadius:4, padding:12, fontSize:12, lineHeight:1.6, whiteSpace:"pre-wrap", wordBreak:"break-word", position:"relative" },
    copyBtn: (copied) => ({ position:"absolute", top:8, right:8, padding:"3px 10px", fontSize:10, cursor:"pointer", background: copied ? "#00FF41" : "#1e1e3a", color: copied ? "#0a0a15" : "#888", border:"none", borderRadius:3, fontFamily:"inherit", fontWeight:600 }),
    bullet: { padding:"6px 0", borderBottom:"1px solid #111", color:"#ccc", fontSize:12, lineHeight:1.6, display:"flex", gap:8, alignItems:"flex-start" },
    dot: { color:"#00FF41", flexShrink:0, marginTop:2 },
    trackerRow: (status) => ({
      padding:"8px 10px", borderBottom:"1px solid #0f0f1f",
      borderLeft:`3px solid ${status==="Applied"?"#00FF41":status==="Interview"?"#FFD700":status==="Offer"?"#ff69b4":status==="Rejected"?"#ff4444":"#333"}`,
      fontSize:11
    }),
    input: { background:"#0a0a15", border:"1px solid #1e1e3a", borderRadius:3, color:"#e0e0e0", padding:"3px 6px", fontSize:11, fontFamily:"inherit", width:"100%" },
    select: { background:"#0a0a15", border:"1px solid #1e1e3a", borderRadius:3, color:"#e0e0e0", padding:"3px 4px", fontSize:10, fontFamily:"inherit" },
    textarea: { background:"#0a0a15", border:"1px solid #2e2e5a", borderRadius:4, color:"#e0e0e0", padding:10, fontSize:12, fontFamily:"inherit", width:"100%", resize:"vertical", minHeight:160, boxSizing:"border-box" },
    emptyState: { color:"#444", textAlign:"center", paddingTop:40, fontSize:12 },
    matchPill: { display:"inline-block", padding:"1px 6px", margin:"1px 2px", borderRadius:10, fontSize:9, background:"#0a2010", border:"1px solid #00FF41", color:"#00FF41" },
  };

  // ── RENDER ──
  return (
    <div style={S.root}>
      {/* TOP BAR */}
      <div style={S.topbar}>
        <span style={S.logo}>RAP</span>
        <span style={{ color:"#444", fontSize:11, marginRight:4 }}>resume autopilot</span>
        <button style={S.btn("default")} onClick={handleScrape} disabled={loading}>
          {loading ? "SCRAPING..." : "SCRAPE"}
        </button>
        <button style={S.btn("default")} onClick={() => { setPasteMode(p => !p); setTimeout(() => pasteRef.current?.focus(), 100); }}>
          PASTE JOBS
        </button>
        <button
          style={S.btn(selectedJob ? "primary" : "default")}
          onClick={handleGenerateKit}
          disabled={!selectedJob}
        >
          GENERATE KIT
        </button>
        {selectedJob && (
          <button
            style={S.btn(inTracker ? "default" : "gold")}
            onClick={handleAddToTracker}
            disabled={inTracker}
          >
            {inTracker ? "IN TRACKER" : "+ TRACK"}
          </button>
        )}
        <button style={{ ...S.btn("default"), marginLeft:"auto" }} onClick={handleExportCSV} disabled={!tracker.length}>
          EXPORT CSV
        </button>
        {scrapeStatus && <span style={S.statusBar}>{scrapeStatus}</span>}
      </div>

      {/* PASTE MODE DRAWER */}
      {pasteMode && (
        <div style={{ padding:"12px 16px", borderBottom:"1px solid #1e1e3a", background:"#0a0a15", flexShrink:0 }}>
          <div style={{ color:"#FFD700", fontSize:11, fontWeight:700, marginBottom:6 }}>
            PASTE JOBS — JSON array or plain text blocks (separate with blank lines)
          </div>
          <textarea
            ref={pasteRef}
            style={S.textarea}
            value={pasteText}
            onChange={e => setPasteText(e.target.value)}
            placeholder={`Paste job listings here. Options:\n\n1. JSON: [{"title":"PM","company":"Acme","description":"..."},…]\n\n2. Plain text — separate jobs with blank lines:\nSenior PM\nAcme Corp\nLead product strategy for B2B SaaS platform...\n\n---\nProduct Manager, Growth\nLinear\nOwn PLG motion...`}
          />
          <div style={{ display:"flex", gap:8, marginTop:8 }}>
            <button style={S.btn("primary")} onClick={handlePasteSubmit}>LOAD JOBS</button>
            <button style={S.btn("default")} onClick={() => setPasteMode(false)}>CANCEL</button>
          </div>
        </div>
      )}

      {/* MAIN BODY */}
      <div style={S.body}>

        {/* LEFT — JOB LIST */}
        <div style={{ ...S.panel, width:240, borderRight:"1px solid #1e1e3a" }}>
          <div style={S.panelHdr}>
            <span>JOBS ({jobs.length})</span>
            <span style={{ color:"#444", fontWeight:400 }}>sorted by fit</span>
          </div>
          <div style={{ overflowY:"auto", flex:1 }}>
            {sortedJobs.map(job => (
              <div key={job.id} style={S.jobCard(selectedJob?.id === job.id, job.score)} onClick={() => setSelectedJob(job)}>
                <div style={S.jobTitle}>{job.title}</div>
                <div style={S.jobMeta}>{job.company} · {job.location}</div>
                <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                  <span style={S.scoreBadge(job.score)}>{job.score}/100</span>
                  {job.salary && <span style={{ color:"#666", fontSize:10 }}>{job.salary}</span>}
                </div>
              </div>
            ))}
            {!jobs.length && <div style={S.emptyState}>No jobs loaded.<br/>Hit SCRAPE or PASTE JOBS.</div>}
          </div>
        </div>

        {/* CENTER — JOB DETAIL + GENERATED KIT */}
        <div style={{ ...S.panel, flex:1, borderRight:"1px solid #1e1e3a" }}>
          {selectedJob ? (
            <>
              {/* Job header */}
              <div style={{ padding:"10px 14px", borderBottom:"1px solid #1e1e3a", flexShrink:0 }}>
                <div style={{ color:"#fff", fontWeight:700, fontSize:14 }}>{selectedJob.title}</div>
                <div style={{ color:"#888", fontSize:11, marginBottom:4 }}>
                  {selectedJob.company} · {selectedJob.location}
                  {selectedJob.salary && ` · ${selectedJob.salary}`}
                </div>
                <div style={{ display:"flex", flexWrap:"wrap", gap:2, marginBottom:4 }}>
                  {(selectedJob.matched || []).map(kw => (
                    <span key={kw} style={S.matchPill}>{kw}</span>
                  ))}
                </div>
                <div style={{ color:"#555", fontSize:11, lineHeight:1.5, maxHeight:60, overflow:"hidden" }}>
                  {selectedJob.description}
                </div>
              </div>

              {/* Kit area */}
              {kit ? (
                <>
                  <div style={S.tabBar}>
                    {[["bullets","RESUME BULLETS"],["letter","COVER LETTER"],["email","OUTREACH EMAIL"],["linkedin","LINKEDIN DM"]].map(([k,label]) => (
                      <button key={k} style={S.tab(activeTab===k)} onClick={() => setActiveTab(k)}>{label}</button>
                    ))}
                  </div>
                  <div style={S.content}>
                    {activeTab === "bullets" && (
                      <div>
                        <div style={{ color:"#555", fontSize:11, marginBottom:8 }}>
                          Version: <span style={{ color:"#FFD700" }}>{KIRK.versions[kit.vKey]?.label}</span>
                          {" "}· Bullets re-ranked by job relevance
                        </div>
                        {kit.bullets.map((b, i) => (
                          <div key={i} style={S.bullet}>
                            <span style={S.dot}>▸</span>
                            <span>{b}</span>
                          </div>
                        ))}
                        <div style={{ marginTop:12 }}>
                          <button style={S.btn("primary")} onClick={() => handleCopy(kit.bullets.map(b => `• ${b}`).join("\n"), "bullets")}>
                            {copied.bullets ? "COPIED!" : "COPY ALL BULLETS"}
                          </button>
                        </div>
                      </div>
                    )}
                    {activeTab === "letter" && (
                      <div style={{ position:"relative" }}>
                        <div style={S.codeBlock}>
                          <button style={S.copyBtn(copied.letter)} onClick={() => handleCopy(kit.letter, "letter")}>
                            {copied.letter ? "COPIED!" : "COPY"}
                          </button>
                          {kit.letter}
                        </div>
                        <div style={{ marginTop:8, color:"#555", fontSize:11 }}>
                          [CUSTOMIZE] markers = fill in before sending
                        </div>
                      </div>
                    )}
                    {activeTab === "email" && (
                      <div style={{ position:"relative" }}>
                        <div style={S.codeBlock}>
                          <button style={S.copyBtn(copied.email)} onClick={() => handleCopy(kit.email, "email")}>
                            {copied.email ? "COPIED!" : "COPY"}
                          </button>
                          {kit.email}
                        </div>
                      </div>
                    )}
                    {activeTab === "linkedin" && (
                      <div style={{ position:"relative" }}>
                        <div style={{ color:"#555", fontSize:11, marginBottom:8 }}>Under 300 chars for InMail</div>
                        <div style={S.codeBlock}>
                          <button style={S.copyBtn(copied.linkedin)} onClick={() => handleCopy(kit.linkedin, "linkedin")}>
                            {copied.linkedin ? "COPIED!" : "COPY"}
                          </button>
                          {kit.linkedin}
                        </div>
                        <div style={{ marginTop:4, color:"#555", fontSize:10 }}>{kit.linkedin.length} chars</div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div style={S.emptyState}>
                  <div style={{ color:"#00FF41", marginBottom:8 }}>▸ Job selected</div>
                  <div>Hit <span style={{ color:"#00FF41" }}>GENERATE KIT</span> to tailor<br/>resume bullets + cover letter</div>
                </div>
              )}
            </>
          ) : (
            <div style={S.emptyState}>
              <div style={{ color:"#00FF41", fontSize:24, marginBottom:8 }}>RAP</div>
              <div>Select a job from the left to begin</div>
            </div>
          )}
        </div>

        {/* RIGHT — TRACKER */}
        <div style={{ ...S.panel, width:280 }}>
          <div style={S.panelHdr}>
            <span>TRACKER ({tracker.length})</span>
            <span style={{ color:"#444", fontWeight:400 }}>this session</span>
          </div>
          <div style={{ overflowY:"auto", flex:1 }}>
            {thisWeek.length === 0 && (
              <div style={S.emptyState}>No applications tracked yet.<br/>Select a job + hit <span style={{ color:"#FFD700" }}>+ TRACK</span></div>
            )}
            {thisWeek.map(t => (
              <div key={t.id} style={S.trackerRow(t.status)}>
                <div style={{ color:"#fff", fontWeight:600, fontSize:11, marginBottom:1 }}>{t.role}</div>
                <div style={{ color:"#888", fontSize:10, marginBottom:4 }}>{t.company} · {t.dateAdded}</div>
                <div style={{ display:"flex", gap:4, marginBottom:4, flexWrap:"wrap" }}>
                  <select
                    style={S.select}
                    value={t.status}
                    onChange={e => handleTrackerUpdate(t.id, "status", e.target.value)}
                  >
                    {["Identified","Applied","Recruiter Screen","Interview","Final Round","Offer","Rejected","Withdrawn"].map(s => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div style={{ display:"flex", gap:6, fontSize:10, color:"#666", marginBottom:4 }}>
                  <label style={{ display:"flex", gap:3, cursor:"pointer" }}>
                    <input type="checkbox" checked={t.resumeSent} onChange={e => handleTrackerUpdate(t.id, "resumeSent", e.target.checked)} style={{ accentColor:"#00FF41" }} />
                    Resume
                  </label>
                  <label style={{ display:"flex", gap:3, cursor:"pointer" }}>
                    <input type="checkbox" checked={t.letterSent} onChange={e => handleTrackerUpdate(t.id, "letterSent", e.target.checked)} style={{ accentColor:"#00FF41" }} />
                    Letter
                  </label>
                </div>
                {trackerEditId === t.id ? (
                  <div>
                    <input
                      style={{ ...S.input, marginBottom:3 }}
                      placeholder="Next action..."
                      value={t.nextAction}
                      onChange={e => handleTrackerUpdate(t.id, "nextAction", e.target.value)}
                    />
                    <input
                      style={S.input}
                      placeholder="Notes..."
                      value={t.notes || ""}
                      onChange={e => handleTrackerUpdate(t.id, "notes", e.target.value)}
                    />
                    <button style={{ ...S.btn("default"), marginTop:4, fontSize:10, padding:"2px 8px" }} onClick={() => setTrackerEditId(null)}>DONE</button>
                  </div>
                ) : (
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <span style={{ color:"#555", fontSize:10 }}>{t.nextAction}</span>
                    <button style={{ ...S.btn("default"), fontSize:10, padding:"1px 7px" }} onClick={() => setTrackerEditId(t.id)}>EDIT</button>
                  </div>
                )}
              </div>
            ))}
          </div>
          {tracker.length > 0 && (
            <div style={{ padding:"8px 10px", borderTop:"1px solid #1e1e3a", flexShrink:0 }}>
              <div style={{ display:"flex", gap:8, fontSize:10, color:"#666", marginBottom:6 }}>
                <span>Applied: <span style={{ color:"#00FF41" }}>{tracker.filter(t=>t.status==="Applied"||t.status==="Interview"||t.status==="Final Round"||t.status==="Offer").length}</span></span>
                <span>Active: <span style={{ color:"#FFD700" }}>{tracker.filter(t=>["Interview","Final Round","Recruiter Screen"].includes(t.status)).length}</span></span>
                <span>Offers: <span style={{ color:"#ff69b4" }}>{tracker.filter(t=>t.status==="Offer").length}</span></span>
              </div>
              <button style={{ ...S.btn("primary"), width:"100%", fontSize:11 }} onClick={handleExportCSV}>
                EXPORT TRACKER CSV
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
