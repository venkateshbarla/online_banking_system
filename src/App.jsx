import { useState, useEffect, useRef } from "react";
import "./App.css";
import ErrorBoundary from "./components/ErrorBoundary";
import ToastContainer from "./components/ToastContainer";
import LoginScreen from "./components/LoginScreen";
import { GlobalSpinner } from "./components/SkeletonLoader";
import Dashboard from "./components/Dashboard";
import AccountsView from "./components/AccountsView";
import TransfersView from "./components/TransfersView";
import TransactionsView from "./components/TransactionsView";

function AppMain() {
  const [account, setAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [loans, setLoans] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  
  const [activeTab, setActiveTab] = useState("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [activeModal, setActiveModal] = useState(null);
  
  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem("nexa_authenticated") === "true";
  });

  // Centralized Toast Notifications System
  const [toasts, setToasts] = useState([]);
  const toastCounterRef = useRef(0);

  const showToast = (message, type = "success") => {
    toastCounterRef.current += 1;
    const id = `toast_${toastCounterRef.current}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      dismissToast(id);
    }, 4500);
  };

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleSignOut = () => {
    sessionStorage.removeItem("nexa_authenticated");
    setIsAuthenticated(false);
    showToast("You have signed out securely.", "info");
  };

  const handleLoginSuccess = (data) => {
    sessionStorage.setItem("nexa_authenticated", "true");
    setIsAuthenticated(true);
    showToast(data.message || "Welcome back to Nexa Digital Banking!");
  };

  // Form states
  const [transferForm, setTransferForm] = useState({ recipient: "", amount: "", note: "", bankName: "" });
  const [quickForm, setQuickForm] = useState({ amount: "", title: "", category: "Bills & Utilities" });
  const [beneficiaryForm, setBeneficiaryForm] = useState({ name: "", account: "", bank: "" });
  const [loanForm, setLoanForm] = useState({ loanType: "Personal Express Loan", amount: "100000", tenureMonths: "24" });

  // Safe API Fetch helper with centralized error toast handling
  const safeFetch = async (url, options = {}) => {
    try {
      const res = await fetch(url, options);
      const contentType = res.headers.get("content-type");
      let data = {};
      if (contentType && contentType.includes("application/json")) {
        data = await res.json();
      } else {
        const text = await res.text();
        try {
          data = JSON.parse(text);
        } catch {
          console.warn(`Non-JSON response from ${url}:`, text.slice(0, 100));
          data = { success: false, message: "Invalid response format from server" };
        }
      }

      if (data && data.success === false) {
        showToast(data.message || "API request failed", "error");
      }
      return data;
    } catch (err) {
      console.error(`Fetch error for ${url}:`, err);
      const errorMsg = err?.message || "Network error communicating with server";
      showToast(errorMsg, "error");
      return { success: false, message: errorMsg };
    }
  };

  // Fetch initial data from backend API
  const fetchAccount = async () => {
    const data = await safeFetch("/api/account");
    if (data && data.success) setAccount(data.data);
  };

  const fetchTransactions = async (query = "") => {
    const url = query ? `/api/transactions?q=${encodeURIComponent(query)}` : "/api/transactions";
    const data = await safeFetch(url);
    if (data && data.success) setTransactions(data.data);
  };

  const fetchBeneficiaries = async () => {
    const data = await safeFetch("/api/beneficiaries");
    if (data && data.success) setBeneficiaries(data.data);
  };

  const fetchLoans = async () => {
    const data = await safeFetch("/api/loans");
    if (data && data.success) setLoans(data.data);
  };

  const fetchAnalytics = async () => {
    const data = await safeFetch("/api/analytics");
    if (data && data.success) setAnalytics(data);
  };

  useEffect(() => {
    const loadAll = async () => {
      setIsLoading(true);
      await Promise.all([
        fetchAccount(),
        fetchTransactions(),
        fetchBeneficiaries(),
        fetchLoans(),
        fetchAnalytics(),
      ]);
      setIsLoading(false);
    };
    loadAll();
  }, []);

  const handleSearchChange = (e) => {
    const q = e.target.value;
    setSearchQuery(q);
    fetchTransactions(q);
  };

  // Backend Transfer Submit
  const handleTransferSubmit = async (e) => {
    e.preventDefault();
    if (!transferForm.recipient || !transferForm.amount) {
      showToast("Please specify recipient and amount", "error");
      return;
    }
    try {
      const res = await fetch("/api/transfers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(transferForm),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        setAccount(data.account);
        fetchTransactions();
        setActiveModal(null);
        setTransferForm({ recipient: "", amount: "", note: "", bankName: "" });
      } else {
        showToast(data.message || "Transfer failed", "error");
      }
    } catch (err) {
      console.error("Transfer error:", err);
      showToast("Server connection error", "error");
    }
  };

  // Quick Action Handler (Add Money, Pay Bill, Receive Money)
  const handleQuickAction = async (action) => {
    if (!quickForm.amount) {
      showToast("Please enter a valid amount", "error");
      return;
    }
    try {
      const res = await fetch("/api/quick-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          amount: quickForm.amount,
          title: quickForm.title,
          category: quickForm.category,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        setAccount(data.account);
        fetchTransactions();
        setActiveModal(null);
        setQuickForm({ amount: "", title: "", category: "Bills & Utilities" });
      } else {
        showToast(data.message || "Action failed", "error");
      }
    } catch (err) {
      console.error("Quick action error:", err);
      showToast("Server error", "error");
    }
  };

  // Add Beneficiary Handler
  const handleAddBeneficiary = async (e) => {
    e.preventDefault();
    if (!beneficiaryForm.name || !beneficiaryForm.account) {
      showToast("Name and Account Number are required", "error");
      return;
    }
    try {
      const res = await fetch("/api/beneficiaries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(beneficiaryForm),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        setBeneficiaries(data.data);
        setActiveModal(null);
        setBeneficiaryForm({ name: "", account: "", bank: "" });
      } else {
        showToast(data.message || "Could not add beneficiary", "error");
      }
    } catch (err) {
      console.error("Beneficiary error:", err);
      showToast("Server connection error", "error");
    }
  };

  // Card Lock Toggle
  const handleToggleCardLock = async () => {
    try {
      const res = await fetch("/api/card/toggle-lock", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        setAccount((prev) => ({
          ...prev,
          card: { ...prev.card, isLocked: data.isLocked },
        }));
      }
    } catch (err) {
      console.error("Card lock error:", err);
      showToast("Error toggling card lock", "error");
    }
  };

  // Loan Application Handler
  const handleApplyLoan = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/loans/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loanForm),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        setLoans(data.data);
        setActiveModal(null);
      } else {
        showToast(data.message || "Loan submission failed", "error");
      }
    } catch (err) {
      console.error("Loan application error:", err);
      showToast("Server error", "error");
    }
  };

  // Security Diagnostic Check
  const handleSecurityCheck = async () => {
    try {
      const res = await fetch("/api/security/check", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        if (account) {
          setAccount({
            ...account,
            security: data.security,
          });
        }
      }
    } catch (err) {
      console.error("Security check error:", err);
      showToast("Security scan failed", "error");
    }
  };

  // Download Bank Statement CSV
  const handleDownloadStatement = () => {
    window.location.href = "/api/statement/download";
    showToast("Downloading your account statement...");
  };

  if (!isAuthenticated) {
    return (
      <>
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        <LoginScreen onLoginSuccess={handleLoginSuccess} onError={(msg) => showToast(msg, "error")} />
      </>
    );
  }

  if (isLoading || !account) {
    return <GlobalSpinner label="Loading your secure Nexa Banking dashboard..." />;
  }

  return (
    <div className="app">
      {/* CENTRALIZED TOAST NOTIFICATIONS */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">N</div>
          <div>
            <h2>Nexa</h2>
            <span>Digital Banking</span>
          </div>
        </div>

        <div className="menu-title">MAIN MENU</div>

        <nav>
          <a
            className={`menu-item ${activeTab === "dashboard" ? "active" : ""}`}
            href="#"
            onClick={(e) => { e.preventDefault(); setActiveTab("dashboard"); }}
          >
            <span>⌂</span>
            Dashboard
          </a>

          <a
            className={`menu-item ${activeTab === "accounts" ? "active" : ""}`}
            href="#"
            onClick={(e) => { e.preventDefault(); setActiveTab("accounts"); }}
          >
            <span>💳</span>
            My Accounts
          </a>

          <a
            className={`menu-item ${activeTab === "transfers" ? "active" : ""}`}
            href="#"
            onClick={(e) => { e.preventDefault(); setActiveTab("transfers"); }}
          >
            <span>↗</span>
            Transfers
          </a>

          <a
            className={`menu-item ${activeTab === "transactions" ? "active" : ""}`}
            href="#"
            onClick={(e) => { e.preventDefault(); setActiveTab("transactions"); }}
          >
            <span>↔</span>
            Transactions
          </a>

          <a
            className={`menu-item ${activeTab === "payments" ? "active" : ""}`}
            href="#"
            onClick={(e) => { e.preventDefault(); setActiveTab("payments"); }}
          >
            <span>💰</span>
            Payments
          </a>

          <a
            className={`menu-item ${activeTab === "analytics" ? "active" : ""}`}
            href="#"
            onClick={(e) => { e.preventDefault(); setActiveTab("analytics"); }}
          >
            <span>📈</span>
            Analytics
          </a>

          <a
            className={`menu-item ${activeTab === "loans" ? "active" : ""}`}
            href="#"
            onClick={(e) => { e.preventDefault(); setActiveTab("loans"); }}
          >
            <span>🏦</span>
            Loans
          </a>
        </nav>

        <div className="menu-title second-title">ACCOUNT</div>

        <nav>
          <a
            className={`menu-item ${activeTab === "settings" ? "active" : ""}`}
            href="#"
            onClick={(e) => { e.preventDefault(); setActiveTab("settings"); }}
          >
            <span>⚙</span>
            Settings
          </a>

          <a
            className={`menu-item ${activeTab === "help" ? "active" : ""}`}
            href="#"
            onClick={(e) => { e.preventDefault(); setActiveTab("help"); }}
          >
            <span>?</span>
            Help Center
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon">✦</div>
            <h4>Go Premium</h4>
            <p>Unlock more banking benefits and zero transfer fees.</p>
            <button onClick={() => showToast("You are already on Nexa Premium Plan!")}>Active Tier</button>
          </div>

          <button className="logout" onClick={handleSignOut}>
            ↪ &nbsp; Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="main">
        {/* TOPBAR */}
        <header className="topbar">
          <div className="mobile-brand">
            <div className="brand-logo">N</div>
            <strong>Nexa</strong>
          </div>

          <div className="search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search transactions, payments..."
              value={searchQuery}
              onChange={handleSearchChange}
            />
          </div>

          <div className="top-actions">
            <button
              className="icon-button"
              onClick={() => showToast(`Security alert status: 0 active threats detected.`)}
              title="Notifications"
            >
              🔔
              <i></i>
            </button>

            <div className="user" onClick={() => setActiveModal("card-manage")}>
              <div className="user-avatar">{account.user.avatar}</div>
              <div className="user-info">
                <strong>{account.user.name}</strong>
                <small>{account.user.membership}</small>
              </div>
              <span>⌄</span>
            </div>
          </div>
        </header>

        {/* CONTENT VIEW */}
        <div className="content">
          {/* GREETING */}
          <section className="greeting">
            <div>
              <span>Tuesday, August 11, 2026</span>
              <h1>Good day, {account.user.name.split(" ")[0]} 👋</h1>
              <p>Here's what's happening with your money today.</p>
            </div>

            <button className="statement-btn" onClick={handleDownloadStatement}>
              ↓ &nbsp; Download Statement
            </button>
          </section>

          {/* DASHBOARD VIEW */}
          {activeTab === "dashboard" && (
            <>
              <Dashboard
                account={account}
                transactions={transactions}
                searchQuery={searchQuery}
                onSearchChange={handleSearchChange}
                onOpenModal={setActiveModal}
                onToggleCardLock={handleToggleCardLock}
                onDownloadStatement={handleDownloadStatement}
                onRefreshData={() => fetchTransactions(searchQuery)}
                isRefreshing={isLoading}
              />

              {/* QUICK ACTIONS */}
              <section className="section">
                <div className="section-heading">
                  <div>
                    <h2>Quick Actions</h2>
                    <p>Manage your money faster</p>
                  </div>
                </div>

                <div className="quick-grid">
                  <button onClick={() => setActiveModal("transfer")}>
                    <div className="quick-icon blue">↗</div>
                    <span>Send Money</span>
                    <small>Transfer funds</small>
                  </button>

                  <button onClick={() => setActiveModal("receive-money")}>
                    <div className="quick-icon green">↙</div>
                    <span>Receive Money</span>
                    <small>Request payment</small>
                  </button>

                  <button onClick={() => setActiveModal("pay-bill")}>
                    <div className="quick-icon orange">▣</div>
                    <span>Pay Bills</span>
                    <small>Pay instantly</small>
                  </button>

                  <button onClick={() => setActiveModal("add-money")}>
                    <div className="quick-icon purple">＋</div>
                    <span>Add Money</span>
                    <small>Fund account</small>
                  </button>

                  <button onClick={() => setActiveModal("card-manage")}>
                    <div className="quick-icon pink">▭</div>
                    <span>Manage Card</span>
                    <small>{account.card.isLocked ? "Unlock Card" : "Card controls"}</small>
                  </button>
                </div>
              </section>

              {/* MIDDLE GRID */}
              <section className="middle-grid">
                {/* SPENDING */}
                <div className="panel">
                  <div className="panel-header">
                    <div>
                      <h2>Spending Overview</h2>
                      <p>Your monthly spending activity</p>
                    </div>

                    <select>
                      <option>August 2026</option>
                      <option>July 2026</option>
                      <option>June 2026</option>
                    </select>
                  </div>

                  <div className="chart">
                    <div className="chart-amount">
                      <small>Total Spent</small>
                      <strong>
                        ₹
                        {analytics
                          ? analytics.totalSpent.toLocaleString("en-IN")
                          : account.stats.expenses.toLocaleString("en-IN")}
                      </strong>
                    </div>

                    <div className="bars">
                      {analytics?.weeklyActivity.map((bar, idx) => (
                        <div className="bar-item" key={idx}>
                          <div
                            className={`bar ${bar.day === "Wed" ? "active-bar" : ""}`}
                            style={{ height: bar.percent }}
                            title={`${bar.day}: ${bar.amount}`}
                          ></div>
                          <span>{bar.day}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="category-list">
                    <div>
                      <span className="category-dot blue-dot"></span>
                      <span>Shopping</span>
                      <strong>₹9,420</strong>
                    </div>

                    <div>
                      <span className="category-dot green-dot"></span>
                      <span>Food</span>
                      <strong>₹8,450</strong>
                    </div>

                    <div>
                      <span className="category-dot orange-dot"></span>
                      <span>Bills</span>
                      <strong>₹6,150</strong>
                    </div>

                    <div>
                      <span className="category-dot purple-dot"></span>
                      <span>Others</span>
                      <strong>₹8,660</strong>
                    </div>
                  </div>
                </div>

                {/* BENEFICIARIES & QUICK TRANSFER */}
                <div className="panel">
                  <div className="panel-header">
                    <div>
                      <h2>Quick Transfer</h2>
                      <p>Send money to your contacts</p>
                    </div>

                    <button className="add-btn" onClick={() => setActiveModal("add-beneficiary")}>
                      + Add
                    </button>
                  </div>

                  <div className="beneficiaries">
                    {beneficiaries.map((person) => (
                      <div
                        className="beneficiary"
                        key={person.id}
                        onClick={() => {
                          setTransferForm((prev) => ({ ...prev, recipient: person.name, bankName: person.bank }));
                          setActiveModal("transfer");
                        }}
                        style={{ cursor: "pointer" }}
                      >
                        <div className={`beneficiary-avatar ${person.color}`}>
                          {person.name.charAt(0)}
                        </div>
                        <strong>{person.name.split(" ")[0]}</strong>
                      </div>
                    ))}

                    <div className="beneficiary" onClick={() => setActiveModal("add-beneficiary")} style={{ cursor: "pointer" }}>
                      <div className="beneficiary-avatar more">+</div>
                      <strong>More</strong>
                    </div>
                  </div>

                  <form className="transfer-form" onSubmit={handleTransferSubmit}>
                    <label>Recipient</label>
                    <div className="recipient-input">
                      <span>👤</span>
                      <input
                        placeholder="Enter account / UPI ID"
                        value={transferForm.recipient}
                        onChange={(e) => setTransferForm({ ...transferForm, recipient: e.target.value })}
                        required
                      />
                    </div>

                    <label>Amount (₹)</label>
                    <div className="amount-input">
                      <span>₹</span>
                      <input
                        type="number"
                        placeholder="0.00"
                        value={transferForm.amount}
                        onChange={(e) => setTransferForm({ ...transferForm, amount: e.target.value })}
                        required
                      />
                    </div>

                    <button type="submit" className="transfer-btn">
                      Continue Transfer →
                    </button>
                  </form>
                </div>
              </section>

              {/* RECENT TRANSACTIONS SUMMARY */}
              <section className="panel transactions-panel">
                <div className="panel-header">
                  <div>
                    <h2>Recent Transactions ({transactions.length})</h2>
                    <p>Live transaction stream synced with backend</p>
                  </div>

                  <button className="view-all" onClick={() => setActiveTab("transactions")}>
                    View All →
                  </button>
                </div>

                <div className="transactions">
                  {transactions.slice(0, 5).map((t) => (
                    <div className="transaction" key={t.id}>
                      <div className="transaction-left">
                        <div className="transaction-icon">{t.icon}</div>
                        <div>
                          <strong>{t.title}</strong>
                          <span>
                            {t.category} • {t.date} {t.reference ? `(${t.reference})` : ""}
                          </span>
                        </div>
                      </div>

                      <div className="transaction-right">
                        <strong className={t.type}>{t.formattedAmount}</strong>
                        <span className="completed">● {t.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {/* MY ACCOUNTS TAB VIEW */}
          {activeTab === "accounts" && (
            <AccountsView
              account={account}
              onToggleCardLock={handleToggleCardLock}
              onOpenModal={setActiveModal}
              showToast={showToast}
            />
          )}

          {/* TRANSFERS TAB VIEW */}
          {activeTab === "transfers" && (
            <TransfersView
              beneficiaries={beneficiaries}
              transferForm={transferForm}
              setTransferForm={setTransferForm}
              handleTransferSubmit={handleTransferSubmit}
              onOpenModal={setActiveModal}
              showToast={showToast}
            />
          )}

          {/* TRANSACTIONS TAB VIEW */}
          {activeTab === "transactions" && (
            <TransactionsView
              transactions={transactions}
              searchQuery={searchQuery}
              onSearchChange={handleSearchChange}
              onRefreshData={() => fetchTransactions(searchQuery)}
              isRefreshing={isLoading}
              onDownloadStatement={handleDownloadStatement}
            />
          )}

          {/* PAYMENTS TAB VIEW */}
          {activeTab === "payments" && (
            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2>Bill Payments & Direct Debits</h2>
                  <p>Manage utilities, subscriptions, and fast payments</p>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", marginTop: "16px" }}>
                <div style={{ border: "1px solid #e2e8f0", padding: "16px", borderRadius: "12px", background: "white" }}>
                  <div style={{ fontSize: "24px", marginBottom: "8px" }}>⚡</div>
                  <h4 style={{ margin: "0 0 4px" }}>Electricity Bill</h4>
                  <p style={{ margin: "0 0 12px", fontSize: "12px", color: "#64748b" }}>TSNPDCL / BESCOM</p>
                  <button className="btn-primary" style={{ width: "100%" }} onClick={() => { setQuickForm({ amount: "2450", title: "Electricity Bill Payment", category: "Utilities" }); setActiveModal("pay-bill"); }}>
                    Pay ₹2,450
                  </button>
                </div>

                <div style={{ border: "1px solid #e2e8f0", padding: "16px", borderRadius: "12px", background: "white" }}>
                  <div style={{ fontSize: "24px", marginBottom: "8px" }}>🌐</div>
                  <h4 style={{ margin: "0 0 4px" }}>Broadband Fiber</h4>
                  <p style={{ margin: "0 0 12px", fontSize: "12px", color: "#64748b" }}>Airtel Xstream 200 Mbps</p>
                  <button className="btn-primary" style={{ width: "100%" }} onClick={() => { setQuickForm({ amount: "1179", title: "Broadband Internet", category: "Utilities" }); setActiveModal("pay-bill"); }}>
                    Pay ₹1,179
                  </button>
                </div>

                <div style={{ border: "1px solid #e2e8f0", padding: "16px", borderRadius: "12px", background: "white" }}>
                  <div style={{ fontSize: "24px", marginBottom: "8px" }}>💧</div>
                  <h4 style={{ margin: "0 0 4px" }}>Water Board</h4>
                  <p style={{ margin: "0 0 12px", fontSize: "12px", color: "#64748b" }}>Municipal Corporation</p>
                  <button className="btn-primary" style={{ width: "100%" }} onClick={() => { setQuickForm({ amount: "420", title: "Water Supply Bill", category: "Utilities" }); setActiveModal("pay-bill"); }}>
                    Pay ₹420
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* ANALYTICS TAB VIEW */}
          {activeTab === "analytics" && analytics && (
            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2>Financial Analytics & Intelligence</h2>
                  <p>In-depth spending breakdown and monthly comparison</p>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginTop: "16px" }}>
                <div style={{ border: "1px solid #e2e8f0", padding: "20px", borderRadius: "12px" }}>
                  <h3>Monthly Comparison</h3>
                  <div style={{ marginTop: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px", fontSize: "13px" }}>
                        <span>August 2026</span>
                        <strong>₹{analytics.monthlyComparison.august.toLocaleString("en-IN")}</strong>
                      </div>
                      <div style={{ height: "8px", background: "#3b82f6", borderRadius: "4px", width: "85%" }}></div>
                    </div>
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px", fontSize: "13px" }}>
                        <span>July 2026</span>
                        <strong>₹{analytics.monthlyComparison.july.toLocaleString("en-IN")}</strong>
                      </div>
                      <div style={{ height: "8px", background: "#94a3b8", borderRadius: "4px", width: "75%" }}></div>
                    </div>
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px", fontSize: "13px" }}>
                        <span>June 2026</span>
                        <strong>₹{analytics.monthlyComparison.june.toLocaleString("en-IN")}</strong>
                      </div>
                      <div style={{ height: "8px", background: "#cbd5e1", borderRadius: "4px", width: "90%" }}></div>
                    </div>
                  </div>
                </div>

                <div style={{ border: "1px solid #e2e8f0", padding: "20px", borderRadius: "12px" }}>
                  <h3>Category Insights</h3>
                  <div style={{ marginTop: "16px", display: "flex", flexDirection: "column", gap: "10px" }}>
                    {Object.entries(analytics.spendingByCategory).map(([cat, amt]) => (
                      <div key={cat} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px border #f1f5f9" }}>
                        <span style={{ fontWeight: 600 }}>{cat}</span>
                        <span>₹{amt.toLocaleString("en-IN")}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* LOANS TAB VIEW */}
          {activeTab === "loans" && (
            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2>Loans & Credit Offers</h2>
                  <p>Pre-approved personal and home loan options</p>
                </div>
                <button className="btn-primary" onClick={() => setActiveModal("apply-loan")}>
                  + Apply for New Loan
                </button>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px", marginTop: "16px" }}>
                {loans.map((loan) => (
                  <div key={loan.id} style={{ border: "1px solid #e2e8f0", padding: "20px", borderRadius: "14px", background: "white" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: "11px", fontWeight: "700", color: "#64748b" }}>{loan.id}</span>
                      <span className="status-badge active">{loan.status}</span>
                    </div>
                    <h3 style={{ margin: "10px 0 6px", fontSize: "16px" }}>{loan.type}</h3>
                    <div style={{ fontSize: "22px", fontWeight: "800", color: "#0f172a", marginBottom: "12px" }}>
                      ₹{loan.approvedAmount.toLocaleString("en-IN")}
                    </div>
                    <div style={{ fontSize: "12px", color: "#475569", display: "flex", flexDirection: "column", gap: "6px" }}>
                      <div>Rate: <strong>{loan.interestRate}</strong></div>
                      <div>Tenure: <strong>{loan.tenure}</strong></div>
                      <div>Estimated EMI: <strong>{loan.emi}</strong></div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SETTINGS VIEW */}
          {activeTab === "settings" && (
            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2>Account Settings & Preferences</h2>
                  <p>Manage security, profile details, and banking controls</p>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginTop: "16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px", border: "1px solid #e2e8f0", borderRadius: "10px" }}>
                  <div>
                    <strong>Full Account Number</strong>
                    <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#64748b" }}>{account.user.fullAccountNumber}</p>
                  </div>
                  <button className="btn-secondary" onClick={() => showToast("Account number copied to clipboard")}>Copy</button>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px", border: "1px solid #e2e8f0", borderRadius: "10px" }}>
                  <div>
                    <strong>Virtual Card Lock</strong>
                    <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#64748b" }}>Currently {account.card.isLocked ? "LOCKED" : "ACTIVE"}</p>
                  </div>
                  <button className="btn-primary" onClick={handleToggleCardLock}>
                    {account.card.isLocked ? "Unlock Card" : "Lock Card"}
                  </button>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px", border: "1px solid #e2e8f0", borderRadius: "10px" }}>
                  <div>
                    <strong>Two-Factor Authentication (2FA)</strong>
                    <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#64748b" }}>Enabled via Nexa Authenticator</p>
                  </div>
                  <span className="status-badge active">Enabled</span>
                </div>
              </div>
            </section>
          )}

          {/* HELP CENTER VIEW */}
          {activeTab === "help" && (
            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2>Nexa Help & Support Center</h2>
                  <p>24/7 dedicated digital banking customer support</p>
                </div>
              </div>
              <div style={{ marginTop: "16px", lineHeight: "1.6", color: "#334155" }}>
                <p><strong>Hotline:</strong> 1800-NEXA-BANK (1800-6392-2265)</p>
                <p><strong>Email Support:</strong> support@nexabank.com</p>
                <p><strong>Branch Location:</strong> {account.user.branch} (IFSC: {account.user.ifscCode})</p>
              </div>
            </section>
          )}

          {/* SECURITY SECTION */}
          <section className="security">
            <div className="security-left">
              <div className="security-icon">🛡</div>
              <div>
                <h3>Your account is protected by Nexa AI Shield</h3>
                <p>Last security check completed {account.security.lastChecked}. Status: {account.security.status}.</p>
              </div>
            </div>

            <button onClick={handleSecurityCheck}>Security Diagnostic →</button>
          </section>

          {/* FOOTER */}
          <footer>
            <div>
              <strong>Nexa</strong>
              <span>© 2026 Nexa Digital Banking System</span>
            </div>

            <div className="footer-links">
              <span onClick={() => setActiveTab("settings")}>Privacy</span>
              <span onClick={() => setActiveTab("settings")}>Terms</span>
              <span onClick={handleSecurityCheck}>Security</span>
              <span onClick={() => setActiveTab("help")}>Help</span>
            </div>
          </footer>
        </div>
      </main>

      {/* MODALS */}

      {/* 1. SEND MONEY TRANSFER MODAL */}
      {activeModal === "transfer" && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Send Money / Fund Transfer</h3>
              <button className="modal-close" onClick={() => setActiveModal(null)}>✕</button>
            </div>
            <form onSubmit={handleTransferSubmit}>
              <div className="form-group">
                <label>Recipient Name or Account / UPI ID</label>
                <input
                  type="text"
                  placeholder="e.g. Rahul Sharma or rahul@upi"
                  value={transferForm.recipient}
                  onChange={(e) => setTransferForm({ ...transferForm, recipient: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Bank / Financial Institution</label>
                <input
                  type="text"
                  placeholder="e.g. Nexa Bank, HDFC, SBI"
                  value={transferForm.bankName}
                  onChange={(e) => setTransferForm({ ...transferForm, bankName: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Amount (₹)</label>
                <input
                  type="number"
                  placeholder="e.g. 5000"
                  value={transferForm.amount}
                  onChange={(e) => setTransferForm({ ...transferForm, amount: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Payment Note (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Dinner share, Rent payment"
                  value={transferForm.note}
                  onChange={(e) => setTransferForm({ ...transferForm, note: e.target.value })}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setActiveModal(null)}>Cancel</button>
                <button type="submit" className="btn-primary">Confirm & Send Transfer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. ADD MONEY MODAL */}
      {activeModal === "add-money" && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Money to Nexa Balance</h3>
              <button className="modal-close" onClick={() => setActiveModal(null)}>✕</button>
            </div>
            <div className="form-group">
              <label>Amount to Deposit (₹)</label>
              <input
                type="number"
                placeholder="e.g. 10000"
                value={quickForm.amount}
                onChange={(e) => setQuickForm({ ...quickForm, amount: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Source Account / Payment Gateway</label>
              <input
                type="text"
                placeholder="Connected Bank or Debit Card"
                value={quickForm.title}
                onChange={(e) => setQuickForm({ ...quickForm, title: e.target.value })}
              />
            </div>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setActiveModal(null)}>Cancel</button>
              <button className="btn-primary" onClick={() => handleQuickAction("add-money")}>Add Funds Now</button>
            </div>
          </div>
        </div>
      )}

      {/* 3. PAY BILL MODAL */}
      {activeModal === "pay-bill" && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Pay Bills & Utilities</h3>
              <button className="modal-close" onClick={() => setActiveModal(null)}>✕</button>
            </div>
            <div className="form-group">
              <label>Biller Title / Description</label>
              <input
                type="text"
                placeholder="e.g. Electricity Bill, Mobile Recharge"
                value={quickForm.title}
                onChange={(e) => setQuickForm({ ...quickForm, title: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Bill Amount (₹)</label>
              <input
                type="number"
                placeholder="e.g. 1500"
                value={quickForm.amount}
                onChange={(e) => setQuickForm({ ...quickForm, amount: e.target.value })}
              />
            </div>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setActiveModal(null)}>Cancel</button>
              <button className="btn-primary" onClick={() => handleQuickAction("pay-bill")}>Pay Bill Now</button>
            </div>
          </div>
        </div>
      )}

      {/* 4. RECEIVE MONEY REQUEST MODAL */}
      {activeModal === "receive-money" && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Request / Receive Payment</h3>
              <button className="modal-close" onClick={() => setActiveModal(null)}>✕</button>
            </div>
            <div className="form-group">
              <label>Payer Name or UPI ID</label>
              <input
                type="text"
                placeholder="e.g. Priya or client@upi"
                value={quickForm.title}
                onChange={(e) => setQuickForm({ ...quickForm, title: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Requested Amount (₹)</label>
              <input
                type="number"
                placeholder="e.g. 2500"
                value={quickForm.amount}
                onChange={(e) => setQuickForm({ ...quickForm, amount: e.target.value })}
              />
            </div>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setActiveModal(null)}>Cancel</button>
              <button className="btn-primary" onClick={() => handleQuickAction("receive-money")}>Send Request & Credit</button>
            </div>
          </div>
        </div>
      )}

      {/* 5. ADD BENEFICIARY MODAL */}
      {activeModal === "add-beneficiary" && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add New Beneficiary Contact</h3>
              <button className="modal-close" onClick={() => setActiveModal(null)}>✕</button>
            </div>
            <form onSubmit={handleAddBeneficiary}>
              <div className="form-group">
                <label>Contact Name</label>
                <input
                  type="text"
                  placeholder="Full Name"
                  value={beneficiaryForm.name}
                  onChange={(e) => setBeneficiaryForm({ ...beneficiaryForm, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Account Number or UPI ID</label>
                <input
                  type="text"
                  placeholder="10-16 digit account or UPI ID"
                  value={beneficiaryForm.account}
                  onChange={(e) => setBeneficiaryForm({ ...beneficiaryForm, account: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Bank Name</label>
                <input
                  type="text"
                  placeholder="e.g. HDFC, ICICI, SBI"
                  value={beneficiaryForm.bank}
                  onChange={(e) => setBeneficiaryForm({ ...beneficiaryForm, bank: e.target.value })}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setActiveModal(null)}>Cancel</button>
                <button type="submit" className="btn-primary">Save Beneficiary</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. MANAGE CARD MODAL */}
      {activeModal === "card-manage" && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Nexa Virtual Card Controls</h3>
              <button className="modal-close" onClick={() => setActiveModal(null)}>✕</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px", background: "#f8fafc", borderRadius: "8px" }}>
                <div>
                  <strong>Card Status</strong>
                  <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#64748b" }}>
                    {account.card.isLocked ? "Card is currently locked" : "Card is active for online transactions"}
                  </p>
                </div>
                <button
                  className={account.card.isLocked ? "btn-primary" : "btn-secondary"}
                  onClick={handleToggleCardLock}
                >
                  {account.card.isLocked ? "Unlock Card" : "Lock Card"}
                </button>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                <span>Daily Online Limit</span>
                <strong>₹{account.card.dailyLimit.toLocaleString("en-IN")}</strong>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                <span>Card Holder Name</span>
                <strong>{account.card.holder}</strong>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                <span>Card Number</span>
                <strong>{account.card.number}</strong>
              </div>

              <div className="modal-actions">
                <button className="btn-primary" onClick={() => setActiveModal(null)}>Done</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. APPLY LOAN MODAL */}
      {activeModal === "apply-loan" && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Apply for Instant Credit Loan</h3>
              <button className="modal-close" onClick={() => setActiveModal(null)}>✕</button>
            </div>
            <form onSubmit={handleApplyLoan}>
              <div className="form-group">
                <label>Loan Type</label>
                <select
                  value={loanForm.loanType}
                  onChange={(e) => setLoanForm({ ...loanForm, loanType: e.target.value })}
                >
                  <option>Personal Express Loan</option>
                  <option>Home Renovation Loan</option>
                  <option>Education / Student Loan</option>
                  <option>Business Expansion Loan</option>
                </select>
              </div>

              <div className="form-group">
                <label>Required Loan Amount (₹)</label>
                <input
                  type="number"
                  placeholder="Min ₹10,000"
                  value={loanForm.amount}
                  onChange={(e) => setLoanForm({ ...loanForm, amount: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Repayment Tenure</label>
                <select
                  value={loanForm.tenureMonths}
                  onChange={(e) => setLoanForm({ ...loanForm, tenureMonths: e.target.value })}
                >
                  <option value="12">12 Months (1 Year)</option>
                  <option value="24">24 Months (2 Years)</option>
                  <option value="36">36 Months (3 Years)</option>
                  <option value="60">60 Months (5 Years)</option>
                </select>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setActiveModal(null)}>Cancel</button>
                <button type="submit" className="btn-primary">Submit Application</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppMain />
    </ErrorBoundary>
  );
}
