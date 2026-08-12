import { useState } from "react";

export function TransactionsView({
  transactions = [],
  searchQuery,
  onSearchChange,
  onRefreshData,
  isRefreshing,
  onDownloadStatement
}) {
  const [filterCategory, setFilterCategory] = useState("all");

  const filteredTxs = transactions.filter((tx) => {
    const matchesCategory =
      filterCategory === "all" ||
      (filterCategory === "income" && tx.type === "income") ||
      (filterCategory === "expense" && tx.type === "expense") ||
      (filterCategory === "shopping" && tx.category?.toLowerCase() === "shopping") ||
      (filterCategory === "utilities" && tx.category?.toLowerCase() === "utilities");

    return matchesCategory;
  });

  const totalCredits = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const totalDebits = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  return (
    <div className="transactions-view-container" style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* PAGE HEADER */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#0f172a", margin: 0 }}>
            Passbook & Transaction History
          </h2>
          <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#64748b" }}>
            Real-time ledger of all incoming credits, debits, and bill payments
          </p>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <button
            onClick={onRefreshData}
            disabled={isRefreshing}
            style={{ background: "#f1f5f9", border: "1px solid #cbd5e1", color: "#334155", padding: "8px 14px", borderRadius: "10px", fontSize: "12px", fontWeight: "600", cursor: "pointer" }}
          >
            {isRefreshing ? "⏳ Syncing..." : "🔄 Refresh Feed"}
          </button>
          <button
            onClick={onDownloadStatement}
            style={{ background: "#2563eb", color: "#ffffff", border: "none", padding: "8px 16px", borderRadius: "10px", fontSize: "12px", fontWeight: "600", cursor: "pointer" }}
          >
            ↓ Export CSV / PDF
          </button>
        </div>
      </div>

      {/* TRANSACTION METRICS CARDS */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px" }}>
        <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "14px", padding: "16px" }}>
          <span style={{ fontSize: "11px", fontWeight: "700", color: "#166534", textTransform: "uppercase" }}>Total Income (Credits)</span>
          <div style={{ fontSize: "20px", fontWeight: "800", color: "#15803d", marginTop: "4px" }}>
            +₹{totalCredits.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </div>
        </div>

        <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "14px", padding: "16px" }}>
          <span style={{ fontSize: "11px", fontWeight: "700", color: "#991b1b", textTransform: "uppercase" }}>Total Expenses (Debits)</span>
          <div style={{ fontSize: "20px", fontWeight: "800", color: "#dc2626", marginTop: "4px" }}>
            -₹{totalDebits.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </div>
        </div>

        <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: "14px", padding: "16px" }}>
          <span style={{ fontSize: "11px", fontWeight: "700", color: "#1e40af", textTransform: "uppercase" }}>Total Records Found</span>
          <div style={{ fontSize: "20px", fontWeight: "800", color: "#1d4ed8", marginTop: "4px" }}>
            {filteredTxs.length} Transactions
          </div>
        </div>
      </div>

      {/* FILTER & SEARCH BAR */}
      <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "16px", padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        {/* CATEGORY CHIPS */}
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          {[
            { id: "all", label: "All" },
            { id: "income", label: "Credits (+)" },
            { id: "expense", label: "Debits (-)" },
            { id: "shopping", label: "Shopping" },
            { id: "utilities", label: "Utilities" },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilterCategory(cat.id)}
              style={{
                padding: "6px 12px",
                borderRadius: "20px",
                border: "1px solid " + (filterCategory === cat.id ? "#2563eb" : "#e2e8f0"),
                background: filterCategory === cat.id ? "#2563eb" : "#f8fafc",
                color: filterCategory === cat.id ? "#ffffff" : "#475569",
                fontWeight: "600",
                fontSize: "12px",
                cursor: "pointer",
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* SEARCH BOX */}
        <div style={{ display: "flex", alignItems: "center", background: "#f8fafc", border: "1px solid #cbd5e1", padding: "6px 12px", borderRadius: "10px", width: "260px" }}>
          <span style={{ marginRight: "8px", color: "#94a3b8" }}>⌕</span>
          <input
            type="text"
            placeholder="Search TXN ID or name..."
            value={searchQuery}
            onChange={onSearchChange}
            style={{ border: "none", background: "transparent", outline: "none", fontSize: "13px", width: "100%" }}
          />
        </div>
      </div>

      {/* TRANSACTIONS TABLE */}
      <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "16px", padding: "20px", overflowX: "auto" }}>
        {filteredTxs.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px" }}>
            <span style={{ fontSize: "32px", display: "block", marginBottom: "8px" }}>🔍</span>
            <h4 style={{ margin: 0, color: "#334155" }}>No matching transactions found</h4>
            <p style={{ color: "#94a3b8", fontSize: "12px", margin: "4px 0 0" }}>Try clearing search or selecting "All" category</p>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "13px" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid #e2e8f0", color: "#64748b", fontSize: "11px", textTransform: "uppercase" }}>
                <th style={{ padding: "12px 16px" }}>Transaction Info</th>
                <th style={{ padding: "12px 16px" }}>Category</th>
                <th style={{ padding: "12px 16px" }}>Reference</th>
                <th style={{ padding: "12px 16px" }}>Date & Time</th>
                <th style={{ padding: "12px 16px" }}>Status</th>
                <th style={{ padding: "12px 16px", textAlign: "right" }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {filteredTxs.map((t) => {
                const isIncome = t.type === "income";
                return (
                  <tr key={t.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: "10px" }}>
                      <span style={{ fontSize: "20px" }}>{t.icon || "💳"}</span>
                      <div>
                        <strong style={{ display: "block", color: "#0f172a" }}>{t.title}</strong>
                      </div>
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <span style={{ background: "#f1f5f9", padding: "4px 8px", borderRadius: "6px", fontSize: "11px", fontWeight: "600", color: "#475569" }}>
                        {t.category}
                      </span>
                    </td>
                    <td style={{ padding: "14px 16px", fontFamily: "monospace", color: "#64748b", fontSize: "12px" }}>
                      {t.reference || "NEXA-REF-9920"}
                    </td>
                    <td style={{ padding: "14px 16px", color: "#64748b" }}>
                      {t.date}
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <span style={{ background: "#dcfce7", color: "#15803d", padding: "4px 8px", borderRadius: "12px", fontSize: "11px", fontWeight: "600" }}>
                        ● {t.status}
                      </span>
                    </td>
                    <td style={{ padding: "14px 16px", textAlign: "right", fontWeight: "700", fontSize: "14px", color: isIncome ? "#16a34a" : "#0f172a" }}>
                      {t.formattedAmount}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default TransactionsView;
