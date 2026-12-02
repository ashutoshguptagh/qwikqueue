import { useEffect, useState } from "react";
import { apiFetch, clearToken, getToken, setToken } from "./api";
import LandingPage from "./LandingPage";

function Spinner({ large = false }) {
  return <span className={`spinner ${large ? "lg" : ""}`} aria-hidden="true" />;
}

function CustomerPortal({ showToast }) {
  const [services, setServices] = useState([]);
  const [serviceId, setServiceId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [generatedToken, setGeneratedToken] = useState(null);
  const [tokenError, setTokenError] = useState("");
  const [generating, setGenerating] = useState(false);

  const [lookupNumber, setLookupNumber] = useState("");
  const [lookupResult, setLookupResult] = useState(null);
  const [lookupError, setLookupError] = useState("");
  const [checking, setChecking] = useState(false);

  const [servingToken, setServingToken] = useState(null);
  const [refreshingServing, setRefreshingServing] = useState(false);

  async function fetchServingToken(manual = false) {
    if (manual) setRefreshingServing(true);
    try {
      const data = await apiFetch("/api/tokens/serving");
      setServingToken(data.currently_serving || null);
      if (manual) showToast("Live serving status updated", "success");
    } catch {
      setServingToken(null);
      if (manual) showToast("Could not refresh serving status", "error");
    } finally {
      if (manual) setRefreshingServing(false);
    }
  }

  useEffect(() => {
    apiFetch("/api/services")
      .then((data) => {
        const list = data.services || [];
        setServices(list);
        if (list.length > 0) setServiceId(list[0].id);
      })
      .catch(() => setServices([]));

    fetchServingToken();
    const interval = setInterval(() => fetchServingToken(false), 10000);
    return () => clearInterval(interval);
  }, []);

  async function handleGenerate(e) {
    e.preventDefault();
    setTokenError("");
    setGeneratedToken(null);
    setGenerating(true);
    try {
      const data = await apiFetch("/api/tokens", {
        method: "POST",
        body: JSON.stringify({ customer_name: customerName.trim(), service_id: serviceId }),
      });
      setGeneratedToken(data.token);
      setCustomerName("");
      showToast(`Token ${data.token.token_number} generated!`, "success");
    } catch (err) {
      setTokenError(err.message);
      showToast(err.message, "error");
    } finally {
      setGenerating(false);
    }
  }

  async function handleCheckStatus(e) {
    e.preventDefault();
    setLookupError("");
    setLookupResult(null);
    setChecking(true);
    try {
      const data = await apiFetch(
        `/api/tokens/status/${encodeURIComponent(lookupNumber.trim())}`
      );
      setLookupResult(data.token);
      showToast(`Status loaded for ${data.token.token_number}`, "success");
    } catch (err) {
      setLookupError(err.message);
      showToast(err.message, "error");
    } finally {
      setChecking(false);
    }
  }

  return (
    <>
      <section className="card serving-hero">
        <div className="card-header">
          <span className="serving-badge">
            <span className="pulse-dot" /> Live Queue
          </span>
          <button
            type="button"
            className="btn small ghost"
            onClick={() => fetchServingToken(true)}
            disabled={refreshingServing}
          >
            {refreshingServing ? <Spinner /> : "Refresh"}
          </button>
        </div>

        <h1>Now Serving</h1>
        <p className="subtitle" style={{ marginBottom: "0.5rem" }}>
          Watch this board for your turn at the counter.
        </p>

        <div className="serving-token-display">
          {servingToken ? (
            <>
              <div>
                <div style={{ fontSize: "0.8rem", color: "#c7d2fe", fontWeight: 600 }}>
                  CURRENT TOKEN
                </div>
                <div className="token-number-lg">{servingToken.token_number}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontWeight: 700, fontSize: "1.05rem" }}>
                  {servingToken.service_name}
                </div>
                <div style={{ fontSize: "0.88rem", color: "#c7d2fe" }}>
                  {servingToken.organization_name}
                </div>
              </div>
            </>
          ) : (
            <div style={{ color: "#e0e7ff", fontWeight: 500 }}>
              No token is currently being served.
            </div>
          )}
        </div>
      </section>

      <section className="card">
        <h2>Book Appointment &amp; Get Token</h2>
        <p className="subtitle">No account required. Select a service and enter your name.</p>

        <form onSubmit={handleGenerate}>
          <label htmlFor="service-select">
            Service<span className="required-star">*</span>
          </label>
          <select
            id="service-select"
            value={serviceId}
            onChange={(e) => setServiceId(e.target.value)}
            required
          >
            {services.length === 0 ? (
              <option value="">No active services available</option>
            ) : (
              services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.organization_name})
                </option>
              ))
            )}
          </select>

          <label htmlFor="customer-name">
            Your Name<span className="required-star">*</span>
          </label>
          <input
            id="customer-name"
            type="text"
            placeholder="e.g. Alice"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            required
          />

          <button type="submit" className="btn primary" disabled={!serviceId || generating}>
            {generating ? (
              <>
                <Spinner /> Generating Token...
              </>
            ) : (
              "Generate Token"
            )}
          </button>
        </form>

        {generatedToken && (
          <div className="result-box">
            <strong>Token Generated!</strong>
            <div>
              Token Number: <span className="token-pill">{generatedToken.token_number}</span>
            </div>
            <div>Service: {generatedToken.service_name}</div>
            <div>
              Status: <strong>{generatedToken.status}</strong>
            </div>
          </div>
        )}
        {tokenError && <div className="result-box error">{tokenError}</div>}
      </section>

      <section className="card">
        <h2>Check Token Status</h2>
        <p className="subtitle">Already have a token? Enter your token number below.</p>
        <form className="inline-form" onSubmit={handleCheckStatus}>
          <input
            type="text"
            placeholder="Enter token (e.g. Q-001)"
            value={lookupNumber}
            onChange={(e) => setLookupNumber(e.target.value)}
            required
          />
          <button type="submit" className="btn secondary" disabled={checking}>
            {checking ? (
              <>
                <Spinner /> Checking...
              </>
            ) : (
              "Check Status"
            )}
          </button>
        </form>

        {lookupResult && (
          <div className="result-box">
            <span className="token-pill">{lookupResult.token_number}</span>
            <strong>{lookupResult.customer_name}</strong> — {lookupResult.service_name} (
            <strong>{lookupResult.status}</strong>)
          </div>
        )}
        {lookupError && <div className="result-box error">{lookupError}</div>}
      </section>
    </>
  );
}

function AdminPortal({ onAuthChange, showToast }) {
  const [isLoggedIn, setIsLoggedIn] = useState(Boolean(getToken()));
  const [authTab, setAuthTab] = useState("login");
  const [authMsg, setAuthMsg] = useState({ text: "", error: false });
  const [authLoading, setAuthLoading] = useState(false);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [regName, setRegName] = useState("");
  const [regOrg, setRegOrg] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");

  const [stats, setStats] = useState(null);
  const [waiting, setWaiting] = useState([]);
  const [services, setServices] = useState([]);
  const [newServiceName, setNewServiceName] = useState("");
  const [newServicePrefix, setNewServicePrefix] = useState("Q");
  const [busyAction, setBusyAction] = useState("");

  async function refreshDashboard() {
    try {
      const [s, w, sv] = await Promise.all([
        apiFetch("/api/dashboard/stats"),
        apiFetch("/api/tokens/waiting"),
        apiFetch("/api/services"),
      ]);
      setStats(s);
      setWaiting(w.waiting_tokens || []);
      setServices(sv.services || []);
    } catch {
      clearToken();
      setIsLoggedIn(false);
      onAuthChange(false);
    }
  }

  useEffect(() => {
    if (isLoggedIn) refreshDashboard();
  }, [isLoggedIn]);

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  async function handleLogin(e) {
    e.preventDefault();
    setAuthMsg({ text: "", error: false });

    if (!EMAIL_REGEX.test(loginEmail.trim())) {
      const msg = "Please enter a valid email address.";
      setAuthMsg({ text: msg, error: true });
      showToast(msg, "error");
      return;
    }
    if (!loginPassword) {
      const msg = "Please enter your password.";
      setAuthMsg({ text: msg, error: true });
      showToast(msg, "error");
      return;
    }

    setAuthLoading(true);
    try {
      const data = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: loginEmail.trim(), password: loginPassword }),
      });
      setToken(data.access_token);
      setIsLoggedIn(true);
      onAuthChange(true);
      showToast("Welcome back! Logged in successfully.", "success");
    } catch (err) {
      setAuthMsg({ text: err.message, error: true });
      showToast(err.message, "error");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setAuthMsg({ text: "", error: false });

    if (regName.trim().length < 2) {
      const msg = "Full name must be at least 2 characters.";
      setAuthMsg({ text: msg, error: true });
      showToast(msg, "error");
      return;
    }
    if (regOrg.trim().length < 2) {
      const msg = "Organization name must be at least 2 characters.";
      setAuthMsg({ text: msg, error: true });
      showToast(msg, "error");
      return;
    }
    if (!EMAIL_REGEX.test(regEmail.trim())) {
      const msg = "Please enter a valid email address.";
      setAuthMsg({ text: msg, error: true });
      showToast(msg, "error");
      return;
    }
    if (regPassword.length < 6) {
      const msg = "Password must be at least 6 characters.";
      setAuthMsg({ text: msg, error: true });
      showToast(msg, "error");
      return;
    }

    setAuthLoading(true);
    try {
      const data = await apiFetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          full_name: regName.trim(),
          organization_name: regOrg.trim(),
          email: regEmail.trim(),
          password: regPassword,
        }),
      });
      if (data.access_token) {
        setToken(data.access_token);
        setIsLoggedIn(true);
        onAuthChange(true);
        showToast("Admin account created & logged in!", "success");
      } else {
        setAuthMsg({
          text: "Registered! Please confirm your email (if enabled) and login.",
          error: false,
        });
        showToast("Registered! Please confirm your email and login.", "success");
      }
    } catch (err) {
      setAuthMsg({ text: err.message, error: true });
      showToast(err.message, "error");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleCallNext() {
    setBusyAction("call-next");
    try {
      const data = await apiFetch("/api/tokens/next", { method: "POST" });
      const t = data.serving_token;
      showToast(`Now serving ${t.token_number}`, "success");
      await refreshDashboard();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setBusyAction("");
    }
  }

  async function handleUpdateToken(tokenId, status) {
    setBusyAction(`${tokenId}-${status}`);
    try {
      await apiFetch(`/api/tokens/${tokenId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      showToast(`Token marked as ${status}`, "success");
      await refreshDashboard();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setBusyAction("");
    }
  }

  async function handleAddService(e) {
    e.preventDefault();
    setBusyAction("add-service");
    try {
      await apiFetch("/api/services", {
        method: "POST",
        body: JSON.stringify({
          name: newServiceName.trim(),
          prefix: newServicePrefix.trim(),
        }),
      });
      setNewServiceName("");
      setNewServicePrefix("Q");
      showToast("Service added", "success");
      await refreshDashboard();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setBusyAction("");
    }
  }

  async function handleRemoveService(id) {
    setBusyAction(`remove-${id}`);
    try {
      await apiFetch(`/api/services/${id}`, { method: "DELETE" });
      showToast("Service removed", "success");
      await refreshDashboard();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setBusyAction("");
    }
  }

  if (!isLoggedIn) {
    return (
      <>
        {authLoading && (
          <div className="loading-overlay">
            <Spinner large />
            <span>{authTab === "login" ? "Signing you in..." : "Creating admin account..."}</span>
          </div>
        )}
        <section className="card">
          <h1>Admin Portal</h1>
          <p className="subtitle">Sign in to manage your organization&apos;s live queue.</p>
          <div className="tabs">
            <button
              type="button"
              className={`tab ${authTab === "login" ? "active" : ""}`}
              onClick={() => setAuthTab("login")}
            >
              Login
            </button>
            <button
              type="button"
              className={`tab ${authTab === "register" ? "active" : ""}`}
              onClick={() => setAuthTab("register")}
            >
              Register
            </button>
          </div>

          {authTab === "login" ? (
            <form onSubmit={handleLogin} noValidate>
              <label>
                Email<span className="required-star">*</span>
              </label>
              <input
                type="email"
                placeholder="admin@company.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
              />
              <label>
                Password<span className="required-star">*</span>
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
              />
              <button type="submit" className="btn primary" disabled={authLoading}>
                {authLoading ? (
                  <>
                    <Spinner /> Signing in...
                  </>
                ) : (
                  "Login"
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} noValidate>
              <label>
                Full Name<span className="required-star">*</span>
              </label>
              <input
                type="text"
                placeholder="Jane Doe"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                required
              />
              <label>
                Organization Name<span className="required-star">*</span>
              </label>
              <input
                type="text"
                placeholder="City Clinic"
                value={regOrg}
                onChange={(e) => setRegOrg(e.target.value)}
                required
              />
              <label>
                Email<span className="required-star">*</span>
              </label>
              <input
                type="email"
                placeholder="admin@company.com"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                required
              />
              <label>
                Password (min 6 chars)<span className="required-star">*</span>
              </label>
              <input
                type="password"
                minLength={6}
                placeholder="••••••••"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                required
              />
              <button type="submit" className="btn primary" disabled={authLoading}>
                {authLoading ? (
                  <>
                    <Spinner /> Registering...
                  </>
                ) : (
                  "Register Admin"
                )}
              </button>
            </form>
          )}

          {authMsg.text && (
            <div className={`result-box ${authMsg.error ? "error" : ""}`}>{authMsg.text}</div>
          )}
        </section>
      </>
    );
  }

  return (
    <div>
      {stats && (
        <section className="stats-grid">
          <div className="stat-card">
            <span className="stat-label">Total Today</span>
            <strong>{stats.total_tokens_today}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Waiting</span>
            <strong>{stats.waiting_tokens}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Currently Serving</span>
            <strong>{stats.currently_serving ? stats.currently_serving.token_number : "—"}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Completed</span>
            <strong>{stats.completed_tokens}</strong>
          </div>
        </section>
      )}

      <section className="card" style={{ marginBottom: "1.5rem" }}>
        <div className="card-header">
          <h2>Queue Controls</h2>
          <button
            className="btn primary"
            onClick={handleCallNext}
            disabled={busyAction === "call-next"}
          >
            {busyAction === "call-next" ? (
              <>
                <Spinner /> Calling...
              </>
            ) : (
              "Call Next Token"
            )}
          </button>
        </div>

        {stats?.currently_serving && (
          <div style={{ marginBottom: "1rem" }}>
            <h3>Currently Serving</h3>
            <ul className="queue-list">
              <li className="queue-item serving-active">
                <span>
                  <span className="token-pill">{stats.currently_serving.token_number}</span>
                  <strong>{stats.currently_serving.customer_name}</strong> (
                  {stats.currently_serving.service_name})
                </span>
                <span className="actions">
                  <button
                    className="btn small secondary"
                    disabled={busyAction === `${stats.currently_serving.id}-completed`}
                    onClick={() => handleUpdateToken(stats.currently_serving.id, "completed")}
                  >
                    {busyAction === `${stats.currently_serving.id}-completed` ? (
                      <Spinner />
                    ) : (
                      "Complete"
                    )}
                  </button>
                  <button
                    className="btn small danger"
                    disabled={busyAction === `${stats.currently_serving.id}-skipped`}
                    onClick={() => handleUpdateToken(stats.currently_serving.id, "skipped")}
                  >
                    {busyAction === `${stats.currently_serving.id}-skipped` ? (
                      <Spinner />
                    ) : (
                      "Skip"
                    )}
                  </button>
                </span>
              </li>
            </ul>
          </div>
        )}

        <h3>Waiting Queue</h3>
        <ul className="queue-list">
          {waiting.length === 0 ? (
            <li className="queue-item">No waiting tokens.</li>
          ) : (
            waiting.map((t) => (
              <li key={t.id} className="queue-item">
                <span>
                  <span className="token-pill">{t.token_number}</span>
                  <strong>{t.customer_name}</strong> ({t.service_name})
                </span>
                <span className="actions">
                  <button
                    className="btn small secondary"
                    disabled={busyAction === `${t.id}-completed`}
                    onClick={() => handleUpdateToken(t.id, "completed")}
                  >
                    {busyAction === `${t.id}-completed` ? <Spinner /> : "Complete"}
                  </button>
                  <button
                    className="btn small danger"
                    disabled={busyAction === `${t.id}-skipped`}
                    onClick={() => handleUpdateToken(t.id, "skipped")}
                  >
                    {busyAction === `${t.id}-skipped` ? <Spinner /> : "Skip"}
                  </button>
                </span>
              </li>
            ))
          )}
        </ul>
      </section>

      <section className="card">
        <h2>Manage Services</h2>
        <form className="inline-form" onSubmit={handleAddService}>
          <input
            type="text"
            placeholder="Service name (e.g. Billing)"
            value={newServiceName}
            onChange={(e) => setNewServiceName(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Prefix (e.g. B)"
            maxLength={5}
            value={newServicePrefix}
            onChange={(e) => setNewServicePrefix(e.target.value)}
            required
          />
          <button
            type="submit"
            className="btn secondary"
            disabled={busyAction === "add-service"}
          >
            {busyAction === "add-service" ? <Spinner /> : "Add Service"}
          </button>
        </form>
        <ul className="queue-list" style={{ marginTop: "1rem" }}>
          {services.map((s) => (
            <li key={s.id} className="queue-item">
              <span>
                <strong>{s.name}</strong> (Prefix: {s.prefix})
              </span>
              <button
                className="btn small danger"
                disabled={busyAction === `remove-${s.id}`}
                onClick={() => handleRemoveService(s.id)}
              >
                {busyAction === `remove-${s.id}` ? <Spinner /> : "Remove"}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function getInitialPage() {
  const path = window.location.pathname.replace(/\/+$/, "");
  if (path === "/qq-admin") return "admin";
  if (path === "/customer") return "customer";
  return "home";
}

function BackendHealthPopup() {
  const [status, setStatus] = useState("checking"); // "checking" | "online" | "offline"

  async function checkHealth() {
    setStatus("checking");
    try {
      await apiFetch("/");
      setStatus("online");
    } catch {
      setStatus("offline");
    }
  }

  useEffect(() => {
    checkHealth();
    const id = setInterval(checkHealth, 30000);
    return () => clearInterval(id);
  }, []);

  const label =
    status === "online"
      ? "Backend Online"
      : status === "offline"
      ? "Backend Offline"
      : "Checking Backend...";

  return (
    <button
      type="button"
      className={`health-popup ${status}`}
      onClick={checkHealth}
      title="Click to re-check backend health"
    >
      <span className="health-dot" />
      <span>{label}</span>
    </button>
  );
}

export default function App() {
  const [page, setPage] = useState(getInitialPage);
  const [adminLoggedIn, setAdminLoggedIn] = useState(Boolean(getToken()));
  const [toasts, setToasts] = useState([]);

  function navigateTo(target) {
    setPage(target);
    const nextPath =
      target === "admin" ? "/qq-admin" : target === "customer" ? "/customer" : "/";
    if (window.location.pathname !== nextPath) {
      window.history.pushState(null, "", nextPath);
    }
  }

  useEffect(() => {
    function handlePopState() {
      setPage(getInitialPage());
    }
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  function showToast(message, type = "success") {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }

  async function handleLogout() {
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } catch {}
    clearToken();
    setAdminLoggedIn(false);
    navigateTo("home");
    showToast("Logged out", "success");
  }

  return (
    <>
      <header className="topbar">
        <div className="brand" style={{ cursor: "pointer" }} onClick={() => navigateTo("home")}>
          QwikQueue
        </div>
        <nav>
          <button
            className={`nav-btn ${page === "home" ? "active" : ""}`}
            onClick={() => navigateTo("home")}
          >
            Home
          </button>
          <button
            className={`nav-btn ${page === "customer" ? "active" : ""}`}
            onClick={() => navigateTo("customer")}
          >
            Get token
          </button>
          {adminLoggedIn && (
            <button className="btn small danger" onClick={handleLogout}>
              Logout
            </button>
          )}
        </nav>
      </header>

      {page === "home" ? (
        <LandingPage onNavigate={navigateTo} />
      ) : (
        <main className="container">
          {page === "customer" && <CustomerPortal showToast={showToast} />}
          {page === "admin" && (
            <AdminPortal onAuthChange={setAdminLoggedIn} showToast={showToast} />
          )}
        </main>
      )}

      <div className="toast-container" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            {t.message}
          </div>
        ))}
      </div>

      <BackendHealthPopup />
    </>
  );
}
