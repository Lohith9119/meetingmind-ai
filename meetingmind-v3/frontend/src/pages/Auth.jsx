import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Auth.css';

export function Login() {
  const nav = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password) { setError('Please fill in all fields.'); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      localStorage.setItem('mm_user', JSON.stringify(data.user));
      nav('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-bg-orb orb1" />
      <div className="auth-bg-orb orb2" />
      <div className="auth-bg-orb orb3" />
      <div className="auth-grid" />

      <div className="auth-center">

        {/* LOGO */}
        <div className="auth-logo" onClick={() => nav('/')}>
          <div className="auth-logo-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
                stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span>Meeting<strong>Mind</strong></span>
        </div>

        {/* CARD */}
        <div className="auth-card">

          <div className="auth-card-top">
            <div className="auth-welcome-icon">👋</div>
            <h1>Welcome back!</h1>
            <p>Sign in to your meeting intelligence workspace</p>
          </div>

          {error && (
            <div className="auth-error">
              <span>⚠️</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">

            <div className="auth-field">
              <label>Email Address</label>
              <div className="auth-input-wrap">
                <svg className="field-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={e => setForm({...form, email: e.target.value})}
                />
              </div>
            </div>

            <div className="auth-field">
              <label>Password</label>
              <div className="auth-input-wrap">
                <svg className="field-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={e => setForm({...form, password: e.target.value})}
                />
                <button type="button" className="eye-btn" onClick={() => setShowPass(!showPass)}>
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? <><div className="auth-spinner" /> Signing in...</> : 'Sign In →'}
            </button>

          </form>

          <div className="auth-divider"><span>or continue with</span></div>

          <button className="auth-demo-btn" onClick={() => setForm({ email: 'demo@meetingmind.ai', password: 'demo123' })}>
            ⚡ Use Demo Account
          </button>

          <p className="auth-switch">
            Don't have an account?
            <span onClick={() => nav('/signup')}> Create one free →</span>
          </p>

        </div>

        {/* BOTTOM FEATURES */}
        <div className="auth-pills">
          <div className="auth-pill">⚡ Groq AI Powered</div>
          <div className="auth-pill">🗄️ MongoDB Storage</div>
          <div className="auth-pill">🔒 Secure & Private</div>
          <div className="auth-pill">🆓 100% Free</div>
        </div>

      </div>
    </div>
  );
}

export function Signup() {
  const nav = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!form.name || !form.email || !form.password) { setError('Please fill in all fields.'); return; }
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, email: form.email, password: form.password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Signup failed');
      localStorage.setItem('mm_user', JSON.stringify(data.user));
      nav('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const strength = form.password.length === 0 ? 0 : form.password.length < 6 ? 1 : form.password.length < 10 ? 2 : 3;
  const strengthLabel = ['', 'Weak', 'Good', 'Strong'][strength];
  const strengthColor = ['', '#ef4444', '#f59e0b', '#10b981'][strength];

  return (
    <div className="auth-page">
      <div className="auth-bg-orb orb1" />
      <div className="auth-bg-orb orb2" />
      <div className="auth-bg-orb orb3" />
      <div className="auth-grid" />

      <div className="auth-center">

        <div className="auth-logo" onClick={() => nav('/')}>
          <div className="auth-logo-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
                stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span>Meeting<strong>Mind</strong></span>
        </div>

        <div className="auth-card">

          <div className="auth-card-top">
            <div className="auth-welcome-icon">🚀</div>
            <h1>Create Account</h1>
            <p>Join teams who never miss an action item again</p>
          </div>

          {error && (
            <div className="auth-error">
              <span>⚠️</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">

            <div className="auth-field">
              <label>Full Name</label>
              <div className="auth-input-wrap">
                <svg className="field-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
                <input
                  type="text"
                  placeholder="Your full name"
                  value={form.name}
                  onChange={e => setForm({...form, name: e.target.value})}
                />
              </div>
            </div>

            <div className="auth-field">
              <label>Email Address</label>
              <div className="auth-input-wrap">
                <svg className="field-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={e => setForm({...form, email: e.target.value})}
                />
              </div>
            </div>

            <div className="auth-field">
              <label>Password</label>
              <div className="auth-input-wrap">
                <svg className="field-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="Min 6 characters"
                  value={form.password}
                  onChange={e => setForm({...form, password: e.target.value})}
                />
                <button type="button" className="eye-btn" onClick={() => setShowPass(!showPass)}>
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
              {form.password.length > 0 && (
                <div className="strength-row">
                  <div className="strength-bars">
                    {[1,2,3].map(i => (
                      <div key={i} className="sbar" style={{background: i <= strength ? strengthColor : 'rgba(255,255,255,0.08)'}}/>
                    ))}
                  </div>
                  <span style={{color: strengthColor, fontSize:'11px', fontWeight:700}}>{strengthLabel}</span>
                </div>
              )}
            </div>

            <div className="auth-field">
              <label>Confirm Password</label>
              <div className="auth-input-wrap">
                <svg className="field-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                <input
                  type="password"
                  placeholder="Repeat your password"
                  value={form.confirm}
                  onChange={e => setForm({...form, confirm: e.target.value})}
                  style={{borderColor: form.confirm && form.confirm !== form.password ? '#ef4444' : ''}}
                />
              </div>
              {form.confirm && form.confirm !== form.password && (
                <div className="field-hint red">Passwords don't match</div>
              )}
            </div>

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? <><div className="auth-spinner" /> Creating account...</> : 'Create Account →'}
            </button>

          </form>

          <p className="auth-switch">
            Already have an account?
            <span onClick={() => nav('/login')}> Sign in →</span>
          </p>

          <p className="auth-terms">
            By signing up you agree to our <span>Terms</span> and <span>Privacy Policy</span>
          </p>

        </div>

        <div className="auth-pills">
          <div className="auth-pill">⚡ Groq AI Powered</div>
          <div className="auth-pill">🗄️ MongoDB Storage</div>
          <div className="auth-pill">🔒 Secure & Private</div>
          <div className="auth-pill">🆓 100% Free</div>
        </div>

      </div>
    </div>
  );
}
