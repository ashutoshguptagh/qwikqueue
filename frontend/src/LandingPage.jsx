import "./LandingPage.css";

const features = [
  {
    title: "Instant Digital Tokens",
    desc: "Pick a service, drop your name, and get a token number in under two seconds. No accounts, no app installs, no friction.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 2 4.5 13.5H11l-1 8.5 8.5-11.5H12l1-8.5Z" />
      </svg>
    ),
  },
  {
    title: "Live Serving Board",
    desc: "A real-time board shows exactly which token is being served right now, so customers always know where they stand.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="4" width="20" height="13" rx="2.5" />
        <path d="M7 13.5v-3M12 13.5v-6M17 13.5v-4M8 21h8" />
      </svg>
    ),
  },
  {
    title: "Multi-Admin Control",
    desc: "Every admin shares one live dashboard. Call next, complete or skip tokens from any device, all in sync.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="9" cy="8" r="3.2" />
        <path d="M2.8 20a6.2 6.2 0 0 1 12.4 0" />
        <path d="M16.5 5.2a3.2 3.2 0 0 1 0 6.1M18 20a6.2 6.2 0 0 0-2-4.6" />
      </svg>
    ),
  },
];

const steps = [
  { n: "01", title: "Join the queue", desc: "Choose your service and enter a name. Your token is generated instantly." },
  { n: "02", title: "Track it live", desc: "Watch the serving board update in real time from your phone." },
  { n: "03", title: "Walk in & get served", desc: "Show up right when your number is called. Zero idle waiting." },
];

export default function LandingPage({ onNavigate = () => {} }) {
  return (
    <div className="qq-landing">
      <div className="qq-bg" aria-hidden="true">
        <span className="qq-blob qq-blob-1" />
        <span className="qq-blob qq-blob-2" />
        <span className="qq-blob qq-blob-3" />
        <div className="qq-grid-lines" />
      </div>

      <section className="qq-hero">
        <div className="qq-hero-copy">
          <span className="qq-badge">
            <span className="qq-pulse" />
            Smart Queue Management
          </span>

          <h1 className="qq-title">
            Skip the wait.
            <br />
            <span className="qq-gradient-text">Manage queues</span> in real time.
          </h1>

          <p className="qq-subtitle">
            QwikQueue lets customers grab a digital token in seconds, track live serving
            status, and gives your team one shared dashboard to run every queue effortlessly.
          </p>

          <div className="qq-cta">
            <button type="button" className="qq-btn qq-btn-primary" onClick={() => onNavigate("customer")}>
              Get a Token
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h13M13 6l6 6-6 6" />
              </svg>
            </button>
            {/* <button type="button" className="qq-btn qq-btn-ghost" onClick={() => onNavigate("admin")}>
              Admin Dashboard
            </button> */}
          </div>

          <ul className="qq-stats">
            <li><strong>No</strong><span>accounts required</span></li>
            <li><strong>Live</strong><span>real-time updates</span></li>
            <li><strong>∞</strong><span>admins per queue</span></li>
          </ul>
        </div>

        <div className="qq-hero-visual">
          <div className="qq-card-main">
            <div className="qq-card-top">
              <span className="qq-card-label">Your token</span>
              <span className="qq-live">
                <span className="qq-pulse qq-pulse-sm" /> Live
              </span>
            </div>

            <div className="qq-token">A-32</div>
            <p className="qq-card-service">General Consultation · Counter 2</p>

            <div className="qq-progress">
              <span style={{ width: "68%" }} />
            </div>

            <div className="qq-card-row">
              <div><span className="qq-mini-label">Now serving</span><strong>A-28</strong></div>
              <div><span className="qq-mini-label">Est. wait</span><strong>6 min</strong></div>
              <div><span className="qq-mini-label">Ahead</span><strong>4</strong></div>
            </div>
          </div>

          <div className="qq-float qq-float-a">
            <span className="qq-dot" /> Token confirmed
          </div>
          <div className="qq-float qq-float-b">
            <span className="qq-dot qq-dot-cyan" /> A-28 now serving
          </div>
        </div>
      </section>

      <section className="qq-features">
        <div className="qq-section-head">
          <span className="qq-eyebrow">Why QwikQueue</span>
          <h2>Everything you need to <span className="qq-gradient-text">kill the wait</span></h2>
          <p>One lightweight system that keeps customers informed and your team in control.</p>
        </div>

        <div className="qq-features-grid">
          {features.map((f) => (
            <article className="qq-feature" key={f.title}>
              <div className="qq-feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="qq-steps">
        <div className="qq-section-head">
          <span className="qq-eyebrow">How it works</span>
          <h2>Three steps. <span className="qq-gradient-text">Zero waiting rooms.</span></h2>
        </div>

        <div className="qq-steps-grid">
          {steps.map((s) => (
            <div className="qq-step" key={s.n}>
              <span className="qq-step-n">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="qq-band">
        <div className="qq-band-inner">
          <h2>Ready to make waiting a thing of the past?</h2>
          <p>Grab a token in seconds — or open the dashboard and start serving.</p>
          <div className="qq-cta">
            <button type="button" className="qq-btn qq-btn-primary" onClick={() => onNavigate("customer")}>
              Get a Token
            </button>
            {/* <button type="button" className="qq-btn qq-btn-ghost" onClick={() => onNavigate("admin")}>
              Admin Dashboard
            </button> */}
          </div>
        </div>
      </section>

      <footer className="qq-footer">QwikQueue — queue management, minus the chaos.</footer>
    </div>
  );
}