import { useState } from "react";

export function AccountsView({ account, onToggleCardLock, onOpenModal, showToast }) {
  const [selectedAccTab, setSelectedAccTab] = useState("all");

  const accountsList = [
    {
      id: "ACC-001",
      name: "Primary Savings Account",
      accNumber: account?.user?.fullAccountNumber || "409128374920",
      ifsc: account?.user?.ifscCode || "NEXA0001092",
      type: "Savings • Tier 1",
      balance: account?.balance || 148250.75,
      currency: "₹",
      status: "Active",
      interest: "4.5% p.a.",
    },
    {
      id: "ACC-002",
      name: "Nexa High-Yield Fixed Deposit",
      accNumber: "FD-883920194821",
      ifsc: account?.user?.ifscCode || "NEXA0001092",
      type: "Term Deposit • 12 M",
      balance: 500000.0,
      currency: "₹",
      status: "Matures Nov 2026",
      interest: "7.2% p.a.",
    },
    {
      id: "ACC-003",
      name: "Smart Wealth Portfolio Account",
      accNumber: "IN-99203810293",
      ifsc: account?.user?.ifscCode || "NEXA0001092",
      type: "Investment Account",
      balance: 85400.0,
      currency: "₹",
      status: "Active",
      interest: "Equity Mutual Funds",
    },
  ];

  return (
    <div className="accounts-view-container" style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* PAGE HEADER */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#0f172a", margin: 0 }}>
            My Accounts & Card Portfolio
          </h2>
          <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#64748b" }}>
            Overview of all your linked bank accounts, fixed deposits, and virtual cards
          </p>
        </div>
        <button
          className="btn-primary"
          style={{ background: "#2563eb", color: "#ffffff", border: "none", padding: "10px 18px", borderRadius: "10px", fontWeight: "600", cursor: "pointer", fontSize: "13px" }}
          onClick={() => showToast("Account creation flow initiated. Contact branch manager for assistance.")}
        >
          + Open New Account
        </button>
      </div>

      {/* ACCOUNT CATEGORY TABS */}
      <div style={{ display: "flex", gap: "8px", borderBottom: "1px solid #e2e8f0", paddingBottom: "12px" }}>
        {["all", "savings", "deposits", "investment"].map((tab) => (
          <button
            key={tab}
            onClick={() => setSelectedAccTab(tab)}
            style={{
              padding: "6px 14px",
              borderRadius: "20px",
              border: selectedAccTab === tab ? "1px solid #2563eb" : "1px solid #e2e8f0",
              background: selectedAccTab === tab ? "#eff6ff" : "#ffffff",
              color: selectedAccTab === tab ? "#1d4ed8" : "#64748b",
              fontWeight: "600",
              fontSize: "12px",
              cursor: "pointer",
              textTransform: "capitalize",
            }}
          >
            {tab === "all" ? "All Linked Accounts (3)" : tab}
          </button>
        ))}
      </div>

      {/* ACCOUNTS LIST GRID */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "18px" }}>
        {accountsList.map((acc) => (
          <div
            key={acc.id}
            style={{
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "16px",
              padding: "20px",
              boxShadow: "0 4px 6px -1px rgba(0,0,0,0.02)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                <span style={{ fontSize: "11px", fontWeight: "700", color: "#2563eb", background: "#eff6ff", padding: "4px 8px", borderRadius: "6px" }}>
                  {acc.type}
                </span>
                <span style={{ fontSize: "11px", color: "#16a34a", fontWeight: "600" }}>
                  ● {acc.status}
                </span>
              </div>

              <h3 style={{ margin: "0 0 4px", fontSize: "16px", fontWeight: "700", color: "#0f172a" }}>
                {acc.name}
              </h3>
              <p style={{ margin: "0 0 16px", fontSize: "12px", color: "#64748b", fontFamily: "monospace" }}>
                Acc No: {acc.accNumber}
              </p>

              <div style={{ background: "#f8fafc", padding: "12px", borderRadius: "10px", marginBottom: "16px" }}>
                <span style={{ fontSize: "11px", color: "#64748b", display: "block" }}>Available Balance</span>
                <div style={{ fontSize: "22px", fontWeight: "800", color: "#0f172a", marginTop: "2px" }}>
                  {acc.currency}{acc.balance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </div>
              </div>
            </div>

            <div style={{ borderTop: "1px solid #f1f5f9", paddingTop: "12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "12px", color: "#64748b" }}>
                Yield / Rate: <strong style={{ color: "#334155" }}>{acc.interest}</strong>
              </span>
              <button
                onClick={() => onOpenModal && onOpenModal("transfer")}
                style={{ background: "#f1f5f9", border: "1px solid #cbd5e1", color: "#0f172a", padding: "6px 12px", borderRadius: "8px", fontSize: "12px", fontWeight: "600", cursor: "pointer" }}
              >
                Manage →
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* CARD MANAGEMENT HUB */}
      <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "16px", padding: "24px", marginTop: "8px" }}>
        <h3 style={{ margin: "0 0 6px", fontSize: "17px", fontWeight: "700", color: "#0f172a" }}>
          Debit Card Controls & Security
        </h3>
        <p style={{ margin: "0 0 20px", fontSize: "13px", color: "#64748b" }}>
          Instantly control your Nexa Platinum Debit Card features
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "16px" }}>
          <div style={{ border: "1px solid #e2e8f0", padding: "16px", borderRadius: "12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <strong style={{ fontSize: "14px", color: "#0f172a" }}>Card Status Lock</strong>
              <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#64748b" }}>
                {account?.card?.isLocked ? "Currently Locked" : "Active & Unlocked"}
              </p>
            </div>
            <button
              onClick={onToggleCardLock}
              style={{
                background: account?.card?.isLocked ? "#dc2626" : "#2563eb",
                color: "#ffffff",
                border: "none",
                padding: "8px 14px",
                borderRadius: "8px",
                fontSize: "12px",
                fontWeight: "600",
                cursor: "pointer",
              }}
            >
              {account?.card?.isLocked ? "Unlock" : "Lock"}
            </button>
          </div>

          <div style={{ border: "1px solid #e2e8f0", padding: "16px", borderRadius: "12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <strong style={{ fontSize: "14px", color: "#0f172a" }}>International Usage</strong>
              <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#64748b" }}>Global transactions allowed</p>
            </div>
            <button
              onClick={() => showToast("International usage setting toggled.")}
              style={{ background: "#16a34a", color: "#ffffff", border: "none", padding: "8px 14px", borderRadius: "8px", fontSize: "12px", fontWeight: "600", cursor: "pointer" }}
            >
              Enabled
            </button>
          </div>

          <div style={{ border: "1px solid #e2e8f0", padding: "16px", borderRadius: "12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <strong style={{ fontSize: "14px", color: "#0f172a" }}>ATM Daily Limit</strong>
              <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#64748b" }}>₹100,000 / day</p>
            </div>
            <button
              onClick={() => showToast("Limit modification request submitted.")}
              style={{ background: "#f1f5f9", border: "1px solid #cbd5e1", color: "#334155", padding: "8px 14px", borderRadius: "8px", fontSize: "12px", fontWeight: "600", cursor: "pointer" }}
            >
              Modify
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AccountsView;
