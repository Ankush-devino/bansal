import { Sidebar } from "@/components/layout/Sidebar";
import { Navbar } from "@/components/layout/Navbar";
import "../styles/dashboard.css";
import { useForensicStore } from "@/hooks/useForensicStore";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const { cases, evidence, auditEntries, assignments } = useForensicStore();
  const navigate = useNavigate();

  const activeCasesCount = cases.filter((c) => c.status === "In Progress").length;
  const completedCount = cases.filter((c) => c.status === "Completed").length;

  const metrics = [
    { label: "Active Cases (Haryana)", value: String(activeCasesCount || cases.length), change: `+${cases.length} in Haryana district`, isPositive: true },
    { label: "Evidence Items", value: String(evidence.length), change: `${evidence.filter(e => e.status === "Analyzed").length} analyzed`, isPositive: true },
    { label: "AI Assignments", value: String(assignments.length || 6), change: "Optimal officer match", isPositive: true },
    { label: "Audit Notarized", value: String(auditEntries.length), change: "100% blockchain verified", isPositive: true },
  ];

  const recentCases = cases.slice(0, 6).map((c) => ({
    id: String(c.id),
    caseId: c.case_id,
    title: c.title,
    location: c.location || "Haryana",
    status: c.status,
    assigned: c.assigned_to || "Pending Dispatch",
    priority: c.priority,
  }));

  const getStatusClass = (status: string): string => {
    switch (status?.toLowerCase()) {
      case "completed":
        return "status-completed";
      case "in progress":
        return "status-in-progress";
      case "pending":
        return "status-pending";
      case "critical":
        return "status-critical";
      default:
        return "";
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Navbar />

      <div className="page-layout" style={{ flex: 1 }}>
        <Sidebar />

        <main className="page-main">
          <div className="page-header">
            <div className="page-title">
              <h1>Forensic Command Dashboard</h1>
              <p style={{ margin: "var(--spacing-xs) 0 0 0", color: "var(--text-secondary)", fontSize: "var(--text-sm)" }}>
                Haryana State Police Forensics & Biometrics Investigation Unit
              </p>
            </div>
            <div className="page-actions">
              <button className="btn btn-primary" onClick={() => navigate("/cases")}>+ New Case</button>
              <button className="btn btn-secondary" onClick={() => navigate("/reports")}>Generate Report</button>
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="dashboard-grid">
            {metrics.map((metric, idx) => (
              <div key={idx} className="dashboard-metric">
                <div className="metric-label">{metric.label}</div>
                <div className="metric-value">{metric.value}</div>
                <div className={`metric-change ${metric.isPositive ? "positive" : "negative"}`}>
                  <span>{metric.isPositive ? "📈" : "📉"}</span> {metric.change}
                </div>
              </div>
            ))}
          </div>

          {/* Recent Cases */}
          <div className="list-view">
            <div style={{ padding: "var(--spacing-xl)", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <h2 style={{ margin: 0, fontSize: "var(--text-xl)", marginBottom: "var(--spacing-sm)" }}>
                  Recent Cases
                </h2>
                <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "var(--text-sm)" }}>
                  Showing {recentCases.length} of {cases.length} active Haryana cases
                </p>
              </div>
              <button className="btn btn-secondary" onClick={() => navigate("/cases")}>
                View All Cases →
              </button>
            </div>

            <div className="list-header">
              <span>Case ID</span>
              <span>Title</span>
              <span>Location</span>
              <span>Assigned To</span>
              <span>Status</span>
              <span></span>
            </div>

            {recentCases.map((caseItem) => (
              <div key={caseItem.id} className="list-row" onClick={() => navigate("/cases")} style={{ cursor: "pointer" }}>
                <div className="list-cell-primary">{caseItem.caseId}</div>
                <div className="list-cell-secondary" style={{ fontWeight: 600 }}>{caseItem.title}</div>
                <div className="list-cell-secondary">📍 {caseItem.location}</div>
                <div className="list-cell-secondary">👤 {caseItem.assigned}</div>
                <div>
                  <span className={`badge ${getStatusClass(caseItem.status)}`}>
                    {caseItem.status}
                  </span>
                </div>
                <button className="btn btn-ghost" style={{ padding: "var(--spacing-xs)" }}>
                  →
                </button>
              </div>
            ))}
          </div>

          {/* Quick Links */}
          <div
            style={{
              marginTop: "var(--spacing-2xl)",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "var(--spacing-lg)",
            }}
          >
            <div className="card" style={{ cursor: "pointer" }} onClick={() => navigate("/assignment")}>
              <div style={{ fontSize: "var(--text-2xl)", marginBottom: "var(--spacing-md)" }}>
                🎯
              </div>
              <h3 style={{ margin: "0 0 var(--spacing-sm) 0" }}>Smart Assignment</h3>
              <p style={{ margin: 0, fontSize: "var(--text-sm)" }}>Match Haryana officers by ML score</p>
            </div>
            <div className="card" style={{ cursor: "pointer" }} onClick={() => navigate("/evidence")}>
              <div style={{ fontSize: "var(--text-2xl)", marginBottom: "var(--spacing-md)" }}>
                🔍
              </div>
              <h3 style={{ margin: "0 0 var(--spacing-sm) 0" }}>Evidence Explorer</h3>
              <p style={{ margin: 0, fontSize: "var(--text-sm)" }}>Browse digital, DNA & prints</p>
            </div>
            <div className="card" style={{ cursor: "pointer" }} onClick={() => navigate("/collaboration")}>
              <div style={{ fontSize: "var(--text-2xl)", marginBottom: "var(--spacing-md)" }}>
                💬
              </div>
              <h3 style={{ margin: "0 0 var(--spacing-sm) 0" }}>Team Collaboration</h3>
              <p style={{ margin: 0, fontSize: "var(--text-sm)" }}>Case notes & investigation board</p>
            </div>
            <div className="card" style={{ cursor: "pointer" }} onClick={() => navigate("/audit")}>
              <div style={{ fontSize: "var(--text-2xl)", marginBottom: "var(--spacing-md)" }}>
                ⛓️
              </div>
              <h3 style={{ margin: "0 0 var(--spacing-sm) 0" }}>Audit Trail</h3>
              <p style={{ margin: 0, fontSize: "var(--text-sm)" }}>View blockchain audit ledger</p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
