import { useState } from "react";

export function TransfersView({
  beneficiaries = [],
  transferForm,
  setTransferForm,
  handleTransferSubmit,
  onOpenModal,
  showToast
}) {
  const [transferMode, setTransferMode] = useState("IMPS");

  return (
    <div className="transfers-view-container" style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      <div>
        <h2 style={{ fontSize: "20px", fontWeight: 800, color: "#0f172a", margin: 0 }}>
          Money Transfers & Beneficiaries Hub
        </h2>
        <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#64748b" }}>
          Transfer money seamlessly via IMPS, NEFT, RTGS, or UPI with instant confirmation
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
        {/* TRANSFER FORM PANEL */}
        <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "16px", padding: "24px" }}>
          <h3 style={{ margin: "0 0 16px", fontSize: "16px", fontWeight: 700, color: "#0f172a" }}>
            New Wire / Local Transfer
          </h3>

          <form onSubmit={handleTransferSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#475569", marginBottom: "6px" }}>
                Transfer Method
              </label>
              <div style={{ display: "flex", gap: "8px" }}>
                {["IMPS", "NEFT", "RTGS", "UPI"].map((modeKey) => {
                  const active = transferMode === modeKey;
                  return (
                    <button
                      type="button"
                      key={modeKey}
                      onClick={() => setTransferMode(modeKey)}
                      style={{
                        flex: 1,
                        padding: "8px 4px",
                        borderRadius: "8px",
                        border: active ? "1px solid #2563eb" : "1px solid #cbd5e1",
                        background: active ? "#eff6ff" : "#f8fafc",
                        color: active ? "#1d4ed8" : "#475569",
                        fontWeight: 700,
                        fontSize: "11px",
                        cursor: "pointer",
                      }}
                    >
                      {modeKey}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#475569", marginBottom: "6px" }}>
                Recipient Name / Account / VPA
              </label>
              <input
                type="text"
                placeholder="e.g. Rahul Sharma or rahul@upi"
                value={transferForm.recipient}
                onChange={(e) => setTransferForm({ ...transferForm, recipient: e.target.value })}
                required
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: "10px",
                  border: "1px solid #cbd5e1",
                  fontSize: "13px",
                  outline: "none",
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#475569", marginBottom: "6px" }}>
                Transfer Amount (₹)
              </label>
              <input
                type="number"
                placeholder="0.00"
                value={transferForm.amount}
                onChange={(e) => setTransferForm({ ...transferForm, amount: e.target.value })}
                required
                min="1"
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: "10px",
                  border: "1px solid #cbd5e1",
                  fontSize: "14px",
                  fontWeight: 700,
                  outline: "none",
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#475569", marginBottom: "6px" }}>
                Destination Bank (Optional)
              </label>
              <select
                value={transferForm.bankName || ""}
                onChange={(e) => setTransferForm({ ...transferForm, bankName: e.target.value })}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: "10px",
                  border: "1px solid #cbd5e1",
                  fontSize: "13px",
                  background: "#ffffff",
                }}
              >
                <option value="">Nexa Bank (Internal Transfer)</option>
                <option value="HDFC Bank">HDFC Bank</option>
                <option value="ICICI Bank">ICICI Bank</option>
                <option value="State Bank of India">State Bank of India</option>
                <option value="Axis Bank">Axis Bank</option>
              </select>
            </div>

            <button
              type="submit"
              style={{
                width: "100%",
                padding: "12px",
                background: "#2563eb",
                color: "#ffffff",
                border: "none",
                borderRadius: "10px",
                fontWeight: 700,
                fontSize: "14px",
                cursor: "pointer",
                marginTop: "8px",
              }}
            >
              Submit Transfer via {transferMode} →
            </button>
          </form>
        </div>

        {/* BENEFICIARIES DIRECTORY */}
        <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "16px", padding: "24px", display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <div>
              <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "#0f172a" }}>
                Saved Beneficiaries
              </h3>
              <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#64748b" }}>Quick one-tap transfers</p>
            </div>
            <button
              onClick={() => onOpenModal && onOpenModal("add-beneficiary")}
              style={{ background: "#eff6ff", border: "1px solid #bfdbfe", color: "#1d4ed8", padding: "6px 12px", borderRadius: "8px", fontSize: "12px", fontWeight: 600, cursor: "pointer" }}
            >
              + Add Payee
            </button>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px", flex: 1, overflowY: "auto" }}>
            {beneficiaries.map((person) => (
              <div
                key={person.id}
                onClick={() => {
                  setTransferForm((prev) => ({ ...prev, recipient: person.name, bankName: person.bank }));
                  showToast(`Selected ${person.name} for transfer.`);
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px",
                  borderRadius: "10px",
                  border: "1px solid #f1f5f9",
                  background: "#f8fafc",
                  cursor: "pointer",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#2563eb", color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "14px" }}>
                    {person.name.charAt(0)}
                  </div>
                  <div>
                    <strong style={{ fontSize: "13px", color: "#0f172a", display: "block" }}>{person.name}</strong>
                    <span style={{ fontSize: "11px", color: "#64748b" }}>{person.bank} • Acc: {person.account || "•••• 4820"}</span>
                  </div>
                </div>

                <button style={{ background: "#2563eb", color: "#ffffff", border: "none", padding: "6px 12px", borderRadius: "6px", fontSize: "11px", fontWeight: 600, cursor: "pointer" }}>
                  Pay →
                </button>
              </div>
            ))}
          </div>

          <div style={{ marginTop: "16px", padding: "12px", background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "10px" }}>
            <span style={{ fontSize: "11px", color: "#166534", fontWeight: 700, display: "block" }}>
              💡 Zero Transfer Fee Active
            </span>
            <p style={{ margin: "2px 0 0", fontSize: "11px", color: "#15803d" }}>
              Your Nexa account enjoys unlimited free IMPS and UPI transfers daily.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TransfersView;
