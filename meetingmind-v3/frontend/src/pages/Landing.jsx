import { useNavigate } from 'react-router-dom';
import './Landing.css';

const features = [
  { icon: '⚡', title: 'Instant Extraction', desc: 'Paste any transcript and get tasks, decisions, and insights in seconds.' },
  { icon: '✅', title: 'Smart Task Detection', desc: 'AI finds every action item and assigns it to the right person automatically.' },
  { icon: '📊', title: 'Sentiment Analysis', desc: 'Understand the mood and energy of every meeting at a glance.' },
  { icon: '🎙️', title: 'Audio & Video', desc: 'Upload recordings or record live — AI transcribes and analyzes instantly.' },
  { icon: '🗄️', title: 'MongoDB Storage', desc: 'Every meeting saved securely. Access your full history anytime.' },
  { icon: '📄', title: 'Export Anywhere', desc: 'Export as Markdown, JSON, or copy to clipboard with one click.' },
];

const steps = [
  { num: '01', title: 'Paste or Record', desc: 'Add your meeting transcript, upload audio, or record live.' },
  { num: '02', title: 'AI Analyzes', desc: 'Groq AI reads your meeting and extracts all the important information.' },
  { num: '03', title: 'Get Intelligence', desc: 'See tasks, decisions, follow-ups, sentiment, and key topics instantly.' },
];

export default function Landing() {
  const nav = useNavigate();
  return (
    <div className="landing">

      {/* NAV */}
      <nav className="land-nav">
        <div className="land-logo">🧠 <span>Meeting<b>Mind</b></span></div>
        <div className="land-nav-links">
          <button className="land-btn-ghost" onClick={() => nav('/login')}>Sign In</button>
          <button className="land-btn-primary" onClick={() => nav('/signup')}>Get Started Free</button>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero">
        <div className="hero-badge">✨ Powered by Groq AI + MongoDB</div>
        <h1 className="hero-title">
          Turn Meeting Chaos<br />
          Into <span className="hero-grad">Clear Action</span>
        </h1>
        <p className="hero-sub">
          MeetingMind instantly extracts tasks, decisions, follow-ups and insights from any meeting transcript. Stop taking notes — start taking action.
        </p>
        <div className="hero-btns">
          <button className="land-btn-primary large" onClick={() => nav('/signup')}>
            🚀 Start For Free
          </button>
          <button className="land-btn-ghost large" onClick={() => nav('/login')}>
            Sign In →
          </button>
        </div>
        <div className="hero-stats">
          <div className="hstat"><span>⚡</span> 3 sec analysis</div>
          <div className="hstat-div"/>
          <div className="hstat"><span>🆓</span> 100% Free</div>
          <div className="hstat-div"/>
          <div className="hstat"><span>🔒</span> Secure & Private</div>
        </div>
      </section>

      {/* PREVIEW CARD */}
      <section className="preview-section">
        <div className="preview-card">
          <div className="preview-bar">
            <div className="pb-dot r"/><div class="pb-dot y"/><div class="pb-dot g"/>
            <span>MeetingMind — Dashboard</span>
          </div>
          <div className="preview-body">
            <div className="prev-left">
              <div className="prev-label">MEETING TRANSCRIPT</div>
              <div className="prev-text">
                Ravi: I'll complete the login page by Friday...<br/>
                Priya: Need API keys from Arjun by 3 PM...<br/>
                Team decision: Sprint extended by one day...
              </div>
              <div className="prev-btn">⚡ Extract Intelligence</div>
            </div>
            <div className="prev-right">
              <div className="prev-stats">
                <div className="ps"><span className="ps-n g">4</span><span className="ps-l">Tasks</span></div>
                <div className="ps"><span className="ps-n a">2</span><span className="ps-l">Decisions</span></div>
                <div className="ps"><span className="ps-n b">3</span><span className="ps-l">Follow-ups</span></div>
                <div className="ps"><span className="ps-n p">5</span><span className="ps-l">Topics</span></div>
              </div>
              <div className="prev-task">✅ Ravi → Complete login page <span className="ptag">Fri</span></div>
              <div className="prev-task">✅ Priya → Fix UI bug <span className="ptag hi">High</span></div>
              <div className="prev-task">✅ Arjun → Send API keys <span className="ptag">3 PM</span></div>
              <div className="prev-sent">
                <span>Sentiment</span>
                <div className="sent-bar"><div className="sent-fill"/></div>
                <span className="sg">Positive 80%</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="how-section">
        <div className="section-badge">How It Works</div>
        <h2 className="section-title">From transcript to action in 3 steps</h2>
        <div className="steps-row">
          {steps.map((s, i) => (
            <div className="step-card" key={i}>
              <div className="step-num">{s.num}</div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
              {i < steps.length - 1 && <div className="step-arrow">→</div>}
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="features-section">
        <div className="section-badge">Features</div>
        <h2 className="section-title">Everything you need from every meeting</h2>
        <div className="features-grid">
          {features.map((f, i) => (
            <div className="feature-card" key={i}>
              <div className="feat-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <h2>Ready to transform your meetings?</h2>
        <p>Join thousands of teams who never miss an action item again.</p>
        <button className="land-btn-primary large" onClick={() => nav('/signup')}>
          🚀 Get Started — It's Free
        </button>
      </section>

      {/* FOOTER */}
      <footer className="land-footer">
        <div className="land-logo">🧠 MeetingMind</div>
        <div className="land-footer-r">Built with Groq AI + MongoDB + React</div>
      </footer>

    </div>
  );
}
