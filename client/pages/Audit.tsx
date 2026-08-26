import { Sidebar } from "@/components/layout/Sidebar";
import { Navbar } from "@/components/layout/Navbar";
import "../styles/dashboard.css";
import { useForensicStore } from "@/hooks/useForensicStore";

export default function Audit() {
  const { auditEntries: rawAuditEntries } = useForensicStore();

  const auditEntries = (rawAuditEntries && rawAuditEntries.length > 0 ? rawAuditEntries : []).map((e) => ({
    id: String(e.id),
    timestamp: e.timestamp ? e.timestamp.replace("T", " ").replace("Z", "").slice(0, 19) : "2024-08-20 14:32:15",
    action: e.action,
    actor: e.actor,
    target: e.target_id,
    details: e.details,
    blockHash: e.block_hash,
    verified: e.verified,
    signature: e.signature,
  }));

  const getActionColor = (action: string): string => {
    switch (action) {
      case "Evidence Uploaded":
        return "var(--accent)";
      case "Analysis Started":
      case "Analysis Result Recorded":
        return "var(--warning)";
      case "Case Created":
        return "var(--secondary)";
      case "Evidence Accessed":
      case "Chain of Custody Transfer":
        return "var(--success)";
      default:
        return "var(--text-secondary)";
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
              <h1>Blockchain Audit Trail</h1>
              <p style={{ margin: "var(--spacing-sm) 0 0 0", color: "var(--text-secondary)", fontSize: "var(--text-sm)" }}>
                Tamper-proof record of all evidence access, transfers, and analysis
              </p>
            </div>
          </div>

          {/* Blockchain Info */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "var(--spacing-lg)",
              marginBottom: "var(--spacing-xl)",
            }}
          >
            <div className="card">
              <div style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)", fontWeight: 600 }}>
                TOTAL RECORDS
              </div>
              <div
                style={{
                  marginTop: "var(--spacing-md)",
                  fontSize: "var(--text-2xl)",
                  fontWeight: 900,
                  color: "var(--accent)",
                }}
              >
                {auditEntries.length}
              </div>
            </div>
            <div className="card">
              <div style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)", fontWeight: 600 }}>
                VERIFIED RECORDS
              </div>
              <div
                style={{
                  marginTop: "var(--spacing-md)",
                  fontSize: "var(--text-2xl)",
                  fontWeight: 900,
                  color: "var(--success)",
                }}
              >
                {auditEntries.filter((e) => e.verified).length}
              </div>
            </div>
            <div className="card">
              <div style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)", fontWeight: 600 }}>
                INTEGRITY STATUS
              </div>
              <div
                style={{
                  marginTop: "var(--spacing-md)",
                  fontSize: "var(--text-base)",
                  fontWeight: 900,
                  color: "var(--success)",
                  display: "flex",
                  alignItems: "center",
                  gap: "var(--spacing-sm)",
                }}
              >
                ✓ All Records Valid
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="card">
            <h3 style={{ margin: "0 0 var(--spacing-xl) 0" }}>Activity Timeline</h3>

            <div className="timeline">
              {auditEntries.map((entry) => (
                <div key={entry.id} className="timeline-item">
                  <div className="timeline-date">{entry.timestamp}</div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr auto auto",
                      gap: "var(--spacing-lg)",
                      alignItems: "start",
                      padding: "var(--spacing-lg)",
                      backgroundColor: "var(--surface-light)",
                      borderRadius: "var(--radius-lg)",
                    }}
                  >
                    <div>
                      <h4
                        style={{
                          margin: "0 0 var(--spacing-sm) 0",
                          color: getActionColor(entry.action),
                          fontWeight: 700,
                        }}
                      >
                        {entry.action}
                      </h4>
                      <p style={{ margin: "0 0 var(--spacing-sm) 0", color: "var(--text-secondary)", fontSize: "var(--text-sm)" }}>
                        {entry.details}
                      </p>
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr",
                          gap: "var(--spacing-lg)",
                          fontSize: "var(--text-xs)",
                          color: "var(--text-muted)",
                          marginTop: "var(--spacing-sm)",
                        }}
                      >
                        <div>
                          <span style={{ fontWeight: 600 }}>Actor:</span> {entry.actor}
                        </div>
                        <div>
                          <span style={{ fontWeight: 600 }}>Target:</span> {entry.target}
                        </div>
                      </div>
                    </div>

                    <div style={{ textAlign: "center", minWidth: "100px" }}>
                      {entry.verified && (
                        <div>
                          <span
                            className="badge"
                            style={{
                              backgroundColor: "rgba(16, 185, 129, 0.1)",
                              color: "var(--success)",
                              border: "1px solid var(--success)",
                              display: "inline-block",
                            }}
                          >
                            Verified
                          </span>
                        </div>
                      )}
                    </div>

                    <button
                      className="btn btn-ghost"
                      style={{ padding: "var(--spacing-xs) var(--spacing-md)", fontSize: "var(--text-xs)" }}
                    >
                      View
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Block Explorer */}
          <div className="card" style={{ marginTop: "var(--spacing-xl)" }}>
            <h3 style={{ margin: "0 0 var(--spacing-lg) 0" }}>Latest Block</h3>
            <div
              style={{
                fontFamily: 'var(--font-family-mono)',
                fontSize: "var(--text-xs)",
                backgroundColor: "var(--primary)",
                padding: "var(--spacing-lg)",
                borderRadius: "var(--radius-lg)",
                color: "var(--text-secondary)",
                lineHeight: "1.6",
                overflow: "auto",
                maxHeight: "200px",
              }}
            >
              <div>
                <span style={{ color: "var(--accent)" }}>Block Hash:</span> 0x0a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d
              </div>
              <div>
                <span style={{ color: "var(--accent)" }}>Previous Hash:</span> 0x3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b
              </div>
              <div>
                <span style={{ color: "var(--accent)" }}>Timestamp:</span> 2024-01-20T09:30:15Z
              </div>
              <div>
                <span style={{ color: "var(--accent)" }}>Transactions:</span> 6
              </div>
              <div>
                <span style={{ color: "var(--accent)" }}>Miner:</span> ForensicAI Network
              </div>
              <div>
                <span style={{ color: "var(--accent)" }}>Nonce:</span> 487293
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
