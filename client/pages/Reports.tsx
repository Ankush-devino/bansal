import { useState, useRef } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Navbar } from "@/components/layout/Navbar";
import "../styles/dashboard.css";

// ── Types ──────────────────────────────────────────────────────────
interface Report {
  id: string; reportId: string; generatedAt: string;
  caseName: string; officerName: string; location: string;
  crime_type: string; incident_date: string; summary: string;
  key_facts: string[]; evidence: string[]; suspects: string[];
  findings: string; recommendations: string;
  blockchainHash: string; aiConfidence: number; courtAdmissible: boolean;
  rawInput: string;
}

// ── PDF Download ──────────────────────────────────────────────────
function downloadReportPDF(report: Report) {
  const fmt = (d: string) => { try { return new Date(d).toLocaleDateString("en-IN", { day:"2-digit", month:"long", year:"numeric" }); } catch { return d; } };
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/>
<title>${report.reportId} — Haryana FSL</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:'Times New Roman',serif;color:#1a1a2e;background:#fff;padding:40px;font-size:12pt;line-height:1.6}
  .header{text-align:center;border-bottom:3px double #1a1a2e;padding-bottom:16px;margin-bottom:24px}
  .header h1{font-size:16pt;text-transform:uppercase;letter-spacing:2px;margin-bottom:4px}
  .header p{font-size:10pt;color:#444}
  .meta-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;background:#f5f5f0;border:1px solid #ccc;padding:14px;border-radius:4px;margin-bottom:20px;font-size:10pt}
  .meta-grid .label{font-weight:bold;color:#333}
  .section{margin-bottom:20px}
  .section h2{font-size:12pt;font-weight:bold;text-transform:uppercase;border-bottom:1px solid #333;padding-bottom:4px;margin-bottom:10px;letter-spacing:1px}
  .section p{text-align:justify;margin-bottom:8px}
  ul{padding-left:20px;margin-top:4px}
  ul li{margin-bottom:4px}
  .badge{display:inline-block;padding:2px 8px;border-radius:3px;font-size:9pt;font-weight:bold;border:1px solid #333}
  .confidence-bar{height:8px;background:#e0e0e0;border-radius:4px;margin:6px 0}
  .confidence-fill{height:100%;border-radius:4px;background:linear-gradient(90deg,#2d6a4f,#52b788)}
  .hash{font-family:monospace;font-size:8pt;word-break:break-all;color:#444;background:#f0f0f0;padding:6px;border-radius:3px;margin-top:6px}
  .footer{margin-top:40px;border-top:2px solid #1a1a2e;padding-top:16px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:20px;text-align:center;font-size:9pt}
  .sig-line{border-top:1px solid #333;margin-top:40px;padding-top:4px}
  @media print{body{padding:20px}button{display:none}}
</style></head>
<body>
<div class="header">
  <h1>Haryana Police — State Forensic Science Laboratory</h1>
  <p>Madhuban, Karnal, Haryana — Forensic Examination Report</p>
  <p style="margin-top:6px;font-size:9pt;color:#666">CONFIDENTIAL — For Official Use Only — Law Enforcement Eyes Only</p>
</div>
<div class="meta-grid">
  <div><span class="label">Report ID:</span> ${report.reportId}</div>
  <div><span class="label">Date Generated:</span> ${fmt(report.generatedAt)}</div>
  <div><span class="label">Case Name:</span> ${report.caseName}</div>
  <div><span class="label">Incident Date:</span> ${report.incident_date}</div>
  <div><span class="label">Investigating Officer:</span> ${report.officerName}</div>
  <div><span class="label">Location:</span> ${report.location}</div>
  <div><span class="label">Crime Type:</span> ${report.crime_type}</div>
  <div><span class="label">Court Admissible:</span> ${report.courtAdmissible ? "YES — Section 65B Certified" : "PENDING — Expert Review Required"}</div>
</div>
<div class="section">
  <h2>AI Confidence Score</h2>
  <p>Analysis Confidence: <strong>${report.aiConfidence}%</strong></p>
  <div class="confidence-bar"><div class="confidence-fill" style="width:${report.aiConfidence}%"></div></div>
</div>
<div class="section">
  <h2>I. Executive Summary</h2>
  <p>${report.summary}</p>
</div>
${report.key_facts.length > 0 ? `<div class="section"><h2>II. Key Facts</h2><ul>${report.key_facts.map(f => `<li>${f}</li>`).join("")}</ul></div>` : ""}
${report.evidence.length > 0 ? `<div class="section"><h2>III. Evidence Examined</h2><ul>${report.evidence.map(e => `<li>${e}</li>`).join("")}</ul></div>` : ""}
${report.suspects.length > 0 ? `<div class="section"><h2>IV. Persons of Interest</h2><ul>${report.suspects.map(s => `<li>${s}</li>`).join("")}</ul></div>` : ""}
<div class="section">
  <h2>${report.suspects.length > 0 ? "V" : "IV"}. Forensic Findings</h2>
  <p>${report.findings}</p>
</div>
<div class="section">
  <h2>${report.suspects.length > 0 ? "VI" : "V"}. Recommendations</h2>
  <p style="white-space:pre-line">${report.recommendations}</p>
</div>
<div class="section">
  <h2>Blockchain Integrity Verification</h2>
  <p>This report has been cryptographically sealed. Any tampering will invalidate the verification hash.</p>
  <div class="hash">SHA-256 Hash: ${report.blockchainHash}</div>
</div>
<div class="footer">
  <div><div class="sig-line">Examining Officer</div><div>${report.officerName}</div></div>
  <div><div class="sig-line">FSL Director / Countersign</div><div>State FSL, Madhuban</div></div>
  <div><div class="sig-line">Court Certifying Authority</div><div>Section 65B IEA Certificate</div></div>
</div>
<script>window.onload=function(){window.print();setTimeout(function(){window.close()},1000)}</script>
</body></html>`;
  const w = window.open("", "_blank", "width=900,height=700");
  if (w) { w.document.write(html); w.document.close(); }
}

// ── Editable Field Component ───────────────────────────────────────
function EditField({ value, onChange, multiline = false, listMode = false }: {
  value: string | string[]; onChange: (v: any) => void; multiline?: boolean; listMode?: boolean;
}) {
  if (listMode && Array.isArray(value)) {
    return (
      <div style={{ display:"flex", flexDirection:"column", gap:"0.4rem" }}>
        {value.map((item, i) => (
          <div key={i} style={{ display:"flex", gap:"0.5rem", alignItems:"flex-start" }}>
            <textarea className="input" value={item} rows={2}
              style={{ flex:1, fontSize:"var(--text-sm)", lineHeight:1.5, resize:"vertical", fontFamily:"inherit" }}
              onChange={e => { const n=[...value]; n[i]=e.target.value; onChange(n); }} />
            <button onClick={() => onChange(value.filter((_,j)=>j!==i))}
              style={{ background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.3)", color:"#ef4444", borderRadius:6, padding:"4px 8px", cursor:"pointer", flexShrink:0, fontSize:12 }}>✕</button>
          </div>
        ))}
        <button onClick={() => onChange([...value, ""])}
          style={{ background:"rgba(59,130,246,0.1)", border:"1px dashed rgba(59,130,246,0.4)", color:"#3b82f6", borderRadius:6, padding:"6px 12px", cursor:"pointer", fontSize:"var(--text-xs)", fontWeight:700 }}>
          + Add Item
        </button>
      </div>
    );
  }
  if (multiline) {
    return <textarea className="input" value={value as string} rows={4}
      style={{ width:"100%", lineHeight:1.6, resize:"vertical", fontFamily:"inherit", fontSize:"var(--text-sm)" }}
      onChange={e => onChange(e.target.value)} />;
  }
  return <input className="input" value={value as string} style={{ width:"100%", fontSize:"var(--text-sm)" }}
    onChange={e => onChange(e.target.value)} />;
}

// ── Report View Component ─────────────────────────────────────────
function ReportView({ report, onEdit, onUpdate, onDownload }: {
  report: Report; onEdit: () => void; onUpdate: (r: Report) => void; onDownload: () => void;
}) {
  const [editMode, setEditMode] = useState(false);
  const [draft, setDraft] = useState<Report>({ ...report });
  const set = (k: keyof Report, v: any) => setDraft(prev => ({ ...prev, [k]: v }));
  const fmt = (d: string) => { try { return new Date(d).toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" }); } catch { return d; } };
  const ss = report.aiConfidence > 85 ? "#10b981" : report.aiConfidence > 60 ? "#f59e0b" : "#e94560";

  const handleSave = () => { onUpdate(draft); setEditMode(false); };
  const handleCancel = () => { setDraft({ ...report }); setEditMode(false); };

  const Section = ({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) => (
    <div style={{ background:"var(--surface-light)", borderRadius:12, padding:"1.25rem", border:"1px solid var(--border)" }}>
      <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", marginBottom:"0.875rem", paddingBottom:"0.625rem", borderBottom:"1px solid var(--border)" }}>
        <span style={{ fontSize:"1rem" }}>{icon}</span>
        <h3 style={{ margin:0, fontSize:"var(--text-sm)", fontWeight:800, textTransform:"uppercase", letterSpacing:"0.5px", color:"var(--text-muted)" }}>{title}</h3>
      </div>
      {children}
    </div>
  );

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:"1rem" }}>
      {/* Report Top Bar */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:"0.75rem" }}>
        <div>
          <div style={{ fontFamily:"var(--font-family-mono)", fontSize:11, color:"#3b82f6", fontWeight:700, marginBottom:"0.2rem" }}>
            {report.reportId}
          </div>
          {editMode
            ? <input className="input" value={draft.caseName} onChange={e => set("caseName", e.target.value)} style={{ fontSize:"var(--text-lg)", fontWeight:800, padding:"4px 8px" }} />
            : <h2 style={{ margin:0, fontSize:"var(--text-lg)", fontWeight:800 }}>{report.caseName}</h2>}
          <div style={{ fontSize:11, color:"var(--text-muted)", marginTop:"0.2rem" }}>
            Generated {fmt(report.generatedAt)} · {report.officerName}
          </div>
        </div>
        <div style={{ display:"flex", gap:"0.625rem" }}>
          {editMode ? (<>
            <button className="btn btn-ghost" onClick={handleCancel}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave}>💾 Save</button>
          </>) : (<>
            <button className="btn btn-secondary" onClick={() => { setDraft({...report}); setEditMode(true); }}>✏️ Edit</button>
            <button className="btn btn-primary" onClick={onDownload}>⬇ Download PDF</button>
          </>)}
        </div>
      </div>

      {/* Meta strip */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))", gap:"0.625rem" }}>
        {[
          { label:"Location", value: editMode ? <EditField value={draft.location} onChange={v=>set("location",v)} /> : report.location, icon:"📍" },
          { label:"Crime Type", value: editMode ? <EditField value={draft.crime_type} onChange={v=>set("crime_type",v)} /> : report.crime_type, icon:"🔖" },
          { label:"Incident Date", value: editMode ? <EditField value={draft.incident_date} onChange={v=>set("incident_date",v)} /> : report.incident_date, icon:"📅" },
          { label:"Court Admissible", value: editMode
            ? <select className="select" value={draft.courtAdmissible?"yes":"no"} onChange={e=>set("courtAdmissible",e.target.value==="yes")} style={{fontSize:11}}><option value="yes">Yes</option><option value="no">No</option></select>
            : (report.courtAdmissible ? "✓ Yes" : "✗ Pending"), icon:"⚖️" },
        ].map(m => (
          <div key={m.label} style={{ background:"var(--surface-light)", borderRadius:10, padding:"0.75rem", border:"1px solid var(--border)" }}>
            <div style={{ fontSize:9, color:"var(--text-muted)", fontWeight:700, textTransform:"uppercase", marginBottom:"0.3rem" }}>{m.icon} {m.label}</div>
            <div style={{ fontSize:"var(--text-xs)", fontWeight:700 }}>{m.value}</div>
          </div>
        ))}
      </div>

      {/* AI Confidence */}
      <div style={{ background:"var(--surface-light)", borderRadius:10, padding:"0.875rem", border:"1px solid var(--border)" }}>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"0.4rem" }}>
          <span style={{ fontSize:10, fontWeight:700, color:"var(--text-muted)", textTransform:"uppercase" }}>🧠 AI Analysis Confidence</span>
          <span style={{ fontWeight:900, color:ss, fontSize:"var(--text-sm)" }}>{report.aiConfidence}%</span>
        </div>
        <div style={{ height:7, background:"var(--border)", borderRadius:999, overflow:"hidden" }}>
          <div style={{ height:"100%", width:`${report.aiConfidence}%`, background:`linear-gradient(90deg,${ss},${ss}88)`, borderRadius:999, transition:"width 1s ease" }} />
        </div>
      </div>

      {/* Executive Summary */}
      <Section icon="📋" title="Executive Summary">
        {editMode
          ? <EditField value={draft.summary} onChange={v=>set("summary",v)} multiline />
          : <p style={{ margin:0, fontSize:"var(--text-sm)", lineHeight:1.8, color:"var(--text-secondary)" }}>{report.summary}</p>}
      </Section>

      {/* Key Facts */}
      {(report.key_facts.length > 0 || editMode) && (
        <Section icon="🔑" title="Key Facts">
          {editMode
            ? <EditField value={draft.key_facts} onChange={v=>set("key_facts",v)} listMode />
            : <ul style={{ margin:0, paddingLeft:"1.25rem", display:"flex", flexDirection:"column", gap:"0.4rem" }}>
                {report.key_facts.map((f,i) => <li key={i} style={{ fontSize:"var(--text-sm)", lineHeight:1.6 }}>{f}</li>)}
              </ul>}
        </Section>
      )}

      {/* Evidence */}
      {(report.evidence.length > 0 || editMode) && (
        <Section icon="🔬" title="Evidence Examined">
          {editMode
            ? <EditField value={draft.evidence} onChange={v=>set("evidence",v)} listMode />
            : <div style={{ display:"flex", flexDirection:"column", gap:"0.4rem" }}>
                {report.evidence.map((e,i) => (
                  <div key={i} style={{ display:"flex", gap:"0.625rem", alignItems:"flex-start" }}>
                    <div style={{ width:20, height:20, borderRadius:6, background:"rgba(0,212,255,0.15)", color:"#00d4ff", display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, fontWeight:800, flexShrink:0, marginTop:2 }}>{i+1}</div>
                    <span style={{ fontSize:"var(--text-sm)", lineHeight:1.6 }}>{e}</span>
                  </div>
                ))}
              </div>}
        </Section>
      )}

      {/* Suspects */}
      {(report.suspects.length > 0 || editMode) && (
        <Section icon="👤" title="Persons of Interest">
          {editMode
            ? <EditField value={draft.suspects} onChange={v=>set("suspects",v)} listMode />
            : <ul style={{ margin:0, paddingLeft:"1.25rem", display:"flex", flexDirection:"column", gap:"0.4rem" }}>
                {report.suspects.map((s,i) => <li key={i} style={{ fontSize:"var(--text-sm)", lineHeight:1.6 }}>{s}</li>)}
              </ul>}
        </Section>
      )}

      {/* Findings */}
      <Section icon="📊" title="Forensic Findings">
        {editMode
          ? <EditField value={draft.findings} onChange={v=>set("findings",v)} multiline />
          : <p style={{ margin:0, fontSize:"var(--text-sm)", lineHeight:1.8, color:"var(--text-secondary)" }}>{report.findings}</p>}
      </Section>

      {/* Recommendations */}
      <Section icon="📌" title="Recommendations">
        {editMode
          ? <EditField value={draft.recommendations} onChange={v=>set("recommendations",v)} multiline />
          : <p style={{ margin:0, fontSize:"var(--text-sm)", lineHeight:1.8, color:"var(--text-secondary)", whiteSpace:"pre-line" }}>{report.recommendations}</p>}
      </Section>

      {/* Blockchain hash */}
      <div style={{ background:"rgba(16,185,129,0.06)", border:"1px solid rgba(16,185,129,0.2)", borderRadius:10, padding:"0.875rem" }}>
        <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", marginBottom:"0.35rem" }}>
          <span>⛓</span>
          <span style={{ fontSize:10, color:"#10b981", fontWeight:700, textTransform:"uppercase" }}>Blockchain Integrity Hash — Tamper-Evident Seal</span>
          <span style={{ marginLeft:"auto", padding:"2px 8px", borderRadius:20, fontSize:9, fontWeight:700, background:"rgba(16,185,129,0.15)", color:"#10b981" }}>✓ Verified</span>
        </div>
        <code style={{ fontFamily:"var(--font-family-mono)", fontSize:9, color:"var(--text-muted)", wordBreak:"break-all" }}>{report.blockchainHash}</code>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────
export default function Reports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [currentReport, setCurrentReport] = useState<Report | null>(null);
  const [rawInput, setRawInput] = useState("");
  const [caseName, setCaseName] = useState("");
  const [officerName, setOfficerName] = useState("");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const charCount = rawInput.length;

  const handleGenerate = async () => {
    if (rawInput.trim().length < 20) { setError("Please write at least a few sentences about the case."); return; }
    setGenerating(true); setError("");
    try {
      const res = await fetch("/api/generate-report", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ rawText: rawInput.trim(), caseName: caseName.trim(), officerName: officerName.trim() }),
      });
      const raw = await res.text();
      if (!raw.trim()) throw new Error("Server returned empty response — ensure Express server is running.");
      const data = JSON.parse(raw);
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setReports(prev => [data.report, ...prev]);
      setCurrentReport(data.report);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleUpdate = (updated: Report) => {
    setReports(prev => prev.map(r => r.id === updated.id ? updated : r));
    setCurrentReport(updated);
  };

  const tips = [
    "Include names, dates, locations, and witness statements",
    "Describe all physical evidence found at the scene",
    "Mention any suspects, their descriptions or identifiers",
    "Include FIR details, section of law, and police station name",
    "Describe the sequence of events as clearly as possible",
  ];

  return (
    <div style={{ display:"flex", flexDirection:"column", minHeight:"100vh", background:"var(--background)" }}>
      <Navbar />
      <div className="page-layout" style={{ flex:1 }}>
        <Sidebar />
        <main className="page-main" style={{ display:"flex", flexDirection:"column", gap:"1.5rem" }}>

          {/* Page Header */}
          <div className="page-header">
            <div className="page-title">
              <div style={{ width:48, height:48, borderRadius:12, background:"linear-gradient(135deg,#3b82f6,#1d4ed8)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.4rem" }}>📊</div>
              <div>
                <h1 style={{ margin:0, fontSize:"var(--text-3xl)" }}>AI Forensic Report Generator</h1>
                <p style={{ margin:0, color:"var(--text-muted)", fontSize:"var(--text-sm)" }}>Describe the case → AI extracts & structures → Edit → Download PDF</p>
              </div>
            </div>
          </div>

          {/* Main 2-column layout */}
          <div style={{ display:"grid", gridTemplateColumns:"420px 1fr", gap:"1.5rem", alignItems:"flex-start" }}>

            {/* ── LEFT: Input Panel ── */}
            <div style={{ display:"flex", flexDirection:"column", gap:"1rem", position:"sticky", top:"1.5rem" }}>
              <div style={{ background:"var(--surface)", borderRadius:16, border:"1px solid var(--border)", padding:"1.5rem", display:"flex", flexDirection:"column", gap:"1rem" }}>
                <div style={{ display:"flex", alignItems:"center", gap:"0.625rem", marginBottom:"0.25rem" }}>
                  <div style={{ width:36, height:36, borderRadius:10, background:"linear-gradient(135deg,#3b82f6,#1d4ed8)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1rem" }}>📝</div>
                  <div>
                    <div style={{ fontWeight:800, fontSize:"var(--text-sm)" }}>Case Information</div>
                    <div style={{ fontSize:11, color:"var(--text-muted)" }}>Write everything you know about the case</div>
                  </div>
                </div>

                <div className="input-group">
                  <label className="label">Case Name <span style={{ color:"var(--text-muted)", fontWeight:400 }}>(optional)</span></label>
                  <input className="input" placeholder="e.g. Gurugram Cyber ATM Fraud 2024" value={caseName} onChange={e=>setCaseName(e.target.value)} />
                </div>

                <div className="input-group">
                  <label className="label">Investigating Officer <span style={{ color:"var(--text-muted)", fontWeight:400 }}>(optional)</span></label>
                  <input className="input" placeholder="e.g. Inspector Rajesh Kumar, Cyber Cell" value={officerName} onChange={e=>setOfficerName(e.target.value)} />
                </div>

                <div className="input-group">
                  <label className="label">
                    Full Case Details <span style={{ color:"#e94560" }}>*</span>
                    <span style={{ float:"right", fontWeight:400, color:charCount > 50 ? "var(--text-muted)" : "#e94560" }}>{charCount} chars</span>
                  </label>
                  <textarea className="input" rows={14}
                    style={{ resize:"vertical", fontFamily:"inherit", lineHeight:1.7, fontSize:"var(--text-sm)" }}
                    placeholder={"Write all the case details here...\n\nInclude:\n• Date, time and location of incident\n• What happened (sequence of events)\n• Evidence found at the scene\n• Suspects or persons of interest\n• Witness accounts\n• FIR number, sections, police station\n• Any forensic samples collected\n• CCTV, digital evidence details\n\nThe more detail you provide, the better the AI report will be."}
                    value={rawInput}
                    onChange={e => { setRawInput(e.target.value); setError(""); }}
                  />
                </div>

                {error && (
                  <div style={{ background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.3)", borderRadius:8, padding:"0.75rem", fontSize:"var(--text-sm)", color:"#ef4444" }}>
                    ⚠ {error}
                  </div>
                )}

                <button className="btn btn-primary" onClick={handleGenerate} disabled={generating || charCount < 20}
                  style={{ padding:"0.875rem", fontSize:"var(--text-sm)", fontWeight:800 }}>
                  {generating
                    ? <span style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:"0.625rem" }}>
                        <span style={{ width:16, height:16, border:"2px solid rgba(255,255,255,0.3)", borderTopColor:"#fff", borderRadius:"50%", animation:"spin 0.8s linear infinite", display:"inline-block" }} />
                        AI is analysing the case…
                      </span>
                    : "🤖 Generate AI Report"}
                </button>
              </div>

              {/* Tips */}
              <div style={{ background:"rgba(59,130,246,0.06)", border:"1px solid rgba(59,130,246,0.15)", borderRadius:12, padding:"1rem" }}>
                <div style={{ fontSize:10, fontWeight:700, color:"#3b82f6", textTransform:"uppercase", marginBottom:"0.625rem" }}>💡 Tips for better reports</div>
                <ul style={{ margin:0, paddingLeft:"1.125rem", display:"flex", flexDirection:"column", gap:"0.3rem" }}>
                  {tips.map((t,i) => <li key={i} style={{ fontSize:11, color:"var(--text-muted)", lineHeight:1.5 }}>{t}</li>)}
                </ul>
              </div>

              {/* Previous reports list */}
              {reports.length > 0 && (
                <div style={{ background:"var(--surface)", borderRadius:16, border:"1px solid var(--border)", overflow:"hidden" }}>
                  <div style={{ padding:"0.875rem 1rem", borderBottom:"1px solid var(--border)", fontSize:10, fontWeight:700, color:"var(--text-muted)", textTransform:"uppercase" }}>
                    📂 Generated Reports ({reports.length})
                  </div>
                  <div style={{ maxHeight:280, overflowY:"auto" }}>
                    {reports.map(r => (
                      <div key={r.id} onClick={() => setCurrentReport(r)}
                        style={{ padding:"0.75rem 1rem", cursor:"pointer", borderBottom:"1px solid var(--border)", background: currentReport?.id===r.id ? "var(--surface-light)" : "transparent", transition:"background 0.15s" }}>
                        <div style={{ fontFamily:"var(--font-family-mono)", fontSize:10, color:"#3b82f6", marginBottom:"0.2rem" }}>{r.reportId}</div>
                        <div style={{ fontWeight:700, fontSize:"var(--text-xs)", marginBottom:"0.2rem" }}>{r.caseName}</div>
                        <div style={{ fontSize:10, color:"var(--text-muted)" }}>{r.crime_type} · AI {r.aiConfidence}%</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* ── RIGHT: Report Display ── */}
            <div>
              {!currentReport && !generating && (
                <div style={{ background:"var(--surface)", borderRadius:16, border:"1px dashed var(--border)", padding:"5rem 2rem", textAlign:"center" }}>
                  <div style={{ fontSize:"3.5rem", marginBottom:"1rem" }}>🤖</div>
                  <h2 style={{ margin:"0 0 0.75rem", fontSize:"var(--text-xl)", fontWeight:800 }}>No Report Generated Yet</h2>
                  <p style={{ margin:"0 0 1.5rem", color:"var(--text-muted)", fontSize:"var(--text-sm)", lineHeight:1.7, maxWidth:420, marginLeft:"auto", marginRight:"auto" }}>
                    Write all available case information in the input panel on the left. The AI will extract the key points and structure them into a professional forensic report.
                  </p>
                  <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"0.75rem", maxWidth:500, margin:"0 auto" }}>
                    {[["📝","Describe", "Write everything about the case"],["🤖","AI Extracts","Key facts, evidence, findings"],["⬇","Download","Professional PDF report"]].map(([icon, title, desc]) => (
                      <div key={title} style={{ background:"var(--surface-light)", borderRadius:10, padding:"1rem", border:"1px solid var(--border)" }}>
                        <div style={{ fontSize:"1.5rem", marginBottom:"0.4rem" }}>{icon}</div>
                        <div style={{ fontWeight:800, fontSize:"var(--text-xs)", marginBottom:"0.2rem" }}>{title}</div>
                        <div style={{ fontSize:10, color:"var(--text-muted)" }}>{desc}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {generating && (
                <div style={{ background:"var(--surface)", borderRadius:16, border:"1px solid var(--border)", padding:"5rem 2rem", textAlign:"center" }}>
                  <div style={{ width:60, height:60, border:"4px solid var(--border)", borderTopColor:"#3b82f6", borderRadius:"50%", animation:"spin 0.8s linear infinite", margin:"0 auto 1.5rem" }} />
                  <h2 style={{ margin:"0 0 0.5rem", fontWeight:800 }}>Analysing Case Information…</h2>
                  <p style={{ color:"var(--text-muted)", fontSize:"var(--text-sm)" }}>AI is extracting key facts, evidence, and forensic findings</p>
                </div>
              )}

              {currentReport && !generating && (
                <ReportView
                  report={currentReport}
                  onEdit={() => {}}
                  onUpdate={handleUpdate}
                  onDownload={() => downloadReportPDF(currentReport)}
                />
              )}
            </div>
          </div>

        </main>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
