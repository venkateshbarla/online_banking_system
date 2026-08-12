import { useState } from "react";

export function Dashboard({
  account,
  transactions,
  searchQuery,
  onSearchChange,
  onOpenModal,
  onToggleCardLock,
  onDownloadStatement,
  onRefreshData,
  isRefreshing
}) {
  const [showBalance, setShowBalance] = useState(true);

  if (!account) return null;

  const formattedBalance = account.balance.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const formattedIncome = account.stats.income.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
  });

  const formattedExpenses = account.stats.expenses.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
  });

  return (
    <div className="dashboard-container">
      {/* HERO FINANCIAL SECTION */}
      <section className="hero-grid">
        {/* PRIMARY ACCOUNT BALANCE CARD */}
        <div className="account-balance-card">
          <div className="card-top-bar">
            <div>
              <span className="account-badge">Primary Savings Account</span>
              <p className="account-number-sub">Acc No: •••• {account.user.accountNumber}</p>
            </div>
            <button
              className="privacy-toggle-btn"
              onClick={() => setShowBalance(!showBalance)}
              title={showBalance ? "Hide Balance" : "Show Balance"}
            >
              {showBalance ? "👁️ Hide" : "🙈 Show"}
            </button>
          </div>

          <div className="balance-display-box">
            <span className="currency-symbol">{account.currency}</span>
            <span className="balance-amount">
              {showBalance ? formattedBalance : "••••••••••"}
            </span>
          </div>

          <div className="account-meta-row">
            <div>
              <small>IFSC Code</small>
              <strong>{account.user.ifscCode}</strong>
            </div>
            <div>
              <small>Home Branch</small>
              <strong>{account.user.branch}</strong>
            </div>
            <div>
              <small>Status</small>
              <strong className="status-online">● Active</strong>
            </div>
          </div>

          <div className="card-actions-row">
            <button className="btn-action primary" onClick={() => onOpenModal("transfer")}>
              ↗ Transfer Money
            </button>
            <button className="btn-action secondary" onClick={() => onOpenModal("quick-action")}>
              ➕ Quick Deposit / Pay
            </button>
            <button className="btn-action outline" onClick={onDownloadStatement}>
              ↓ Statement
            </button>
          </div>
        </div>

        {/* BANK DEBIT CARD PREVIEW */}
        <div className={`bank-card-visual ${account.card.isLocked ? "locked" : ""}`}>
          <div className="card-visual-top">
            <span className="card-chip">💳</span>
            <span className="card-type-label">{account.card.type}</span>
          </div>

          <div className="card-visual-number">
            {account.card.number}
          </div>

          <div className="card-visual-bottom">
            <div>
              <small>CARD HOLDER</small>
              <strong>{account.card.holder}</strong>
            </div>
            <div>
              <small>EXPIRES</small>
              <strong>{account.card.expires}</strong>
            </div>
          </div>

          <div className="card-controls-overlay">
            <button
              className={`card-lock-btn ${account.card.isLocked ? "locked" : ""}`}
              onClick={onToggleCardLock}
            >
              {account.card.isLocked ? "🔒 Card Locked (Click to Unlock)" : "🔓 Lock Card"}
            </button>
          </div>
        </div>
      </section>

      {/* METRIC STATS ROW */}
      <section className="stats-row-grid">
        <div className="stat-card income">
          <div className="stat-icon-wrap">📈</div>
          <div>
            <span className="stat-label">Total Monthly Income</span>
            <h3 className="stat-value">{account.currency}{formattedIncome}</h3>
            <span className="stat-trend positive">+12% vs last month</span>
          </div>
        </div>

        <div className="stat-card expenses">
          <div className="stat-icon-wrap">📉</div>
          <div>
            <span className="stat-label">Total Monthly Expenses</span>
            <h3 className="stat-value">{account.currency}{formattedExpenses}</h3>
            <span className="stat-trend negative">32% of monthly budget</span>
          </div>
        </div>

        <div className="stat-card security">
          <div className="stat-icon-wrap">🛡️</div>
          <div>
            <span className="stat-label">Account Security</span>
            <h3 className="stat-value">{account.security.status}</h3>
            <span className="stat-trend neutral">Last verified: {account.security.lastChecked}</span>
          </div>
        </div>
      </section>

      {/* RECENT TRANSACTIONS HISTORY TABLE */}
      <section className="transactions-section">
        <div className="section-header-bar">
          <div>
            <h2>Recent Transaction History</h2>
            <p>Real-time record of income and expenses</p>
          </div>

          <div className="header-controls">
            <div className="search-box-inline">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search by title, category, or TXN ID..."
                value={searchQuery}
                onChange={onSearchChange}
              />
            </div>
            <button
              className="refresh-btn"
              onClick={onRefreshData}
              disabled={isRefreshing}
              title="Refresh Transactions"
            >
              {isRefreshing ? "⏳ Loading..." : "🔄 Refresh"}
            </button>
          </div>
        </div>

        <div className="table-responsive">
          {transactions.length === 0 ? (
            <div className="empty-transactions-box">
              <span className="empty-icon">🔍</span>
              <h4>No Transactions Found</h4>
              <p>Try searching with a different term or clear the filter.</p>
            </div>
          ) : (
            <table className="transactions-table">
              <thead>
                <tr>
                  <th>Transaction</th>
                  <th>Category</th>
                  <th>Reference ID</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th className="text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => {
                  const isIncome = tx.type === "income";
                  return (
                    <tr key={tx.id}>
                      <td className="tx-cell-title">
                        <div className="tx-icon">{tx.icon || "💳"}</div>
                        <div>
                          <strong>{tx.title}</strong>
                        </div>
                      </td>
                      <td>
                        <span className="category-tag">{tx.category}</span>
                      </td>
                      <td className="font-mono text-muted">{tx.reference}</td>
                      <td className="text-muted">{tx.date}</td>
                      <td>
                        <span className={`status-pill ${tx.status.toLowerCase()}`}>
                          {tx.status}
                        </span>
                      </td>
                      <td className={`tx-amount text-right ${isIncome ? "income" : "expense"}`}>
                        {tx.formattedAmount}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
