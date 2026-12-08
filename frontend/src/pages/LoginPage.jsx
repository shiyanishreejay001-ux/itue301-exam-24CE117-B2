import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'register') {
        const registerResponse = await fetch(`${API_URL}/api/v1/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password })
        });
        if (!registerResponse.ok) {
          const data = await registerResponse.json();
          throw new Error(data.message);
        }
      }
      const response = await fetch(`${API_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      login(data);
      const destination = {
        agent: '/agent',
        admin: '/admin',
        customer: '/my-parcels'
      }[data.customer.role] || '/';
      navigate(destination);
    } catch (err) {
      setError(
        err instanceof TypeError
          ? 'Cannot reach the SwiftParcel API. Make sure MongoDB is running and start the backend with npm start from the backend folder.'
          : err.message
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-shell">
      <aside className="auth-hero">
        <div className="auth-logo"><img className="brand-mark" src="/swiftparcel-mark.svg" alt="" /> SwiftParcel</div>
        <div className="parcel-visual" aria-hidden="true">
          <div className="visual-orbit orbit-one"></div>
          <div className="visual-orbit orbit-two"></div>
          <svg className="visual-route" viewBox="0 0 420 220" fill="none">
            <path d="M53 151C90 151 81 69 143 69s48 92 110 92 69-70 113-70" stroke="rgba(255,255,255,.55)" stroke-width="2.5" stroke-dasharray="7 8" />
            <circle cx="53" cy="151" r="8" fill="#7BE0B7" stroke="white" stroke-width="4" />
            <circle cx="366" cy="91" r="8" fill="#FFB18F" stroke="white" stroke-width="4" />
          </svg>
          <div className="floating-pin pin-start"><span>●</span><div><small>PICKUP</small><b>Ahmedabad</b></div></div>
          <div className="parcel-box">
            <div className="box-glow"></div>
            <svg viewBox="0 0 128 128" role="img" aria-label="SwiftParcel package illustration">
              <path d="m20 43 44-25 44 25v48l-44 25-44-25V43Z" fill="#F3A36F" />
              <path d="m20 43 44 25 44-25M64 68v48" stroke="#A94F31" stroke-width="3" stroke-linejoin="round" />
              <path d="m43 30 43 25v16L43 47V30Z" fill="#FFE5C8" />
              <path d="m43 30 21-12 44 25-22 12-43-25Z" fill="#FFD4B2" />
              <path d="M77 81c8-12 15-12 20-7 6 6 1 17-11 25-10-1-18-8-14-14 1-2 3-3 5-4Z" fill="#F36F43" />
              <path d="M80 85c3 2 6 4 11 4" stroke="white" stroke-width="2.5" stroke-linecap="round" />
            </svg>
          </div>
          <div className="floating-pin pin-end"><span>✓</span><div><small>ON THE WAY</small><b>Tracked live</b></div></div>
          <div className="visual-caption"><span className="live-dot"></span> Your delivery, in motion</div>
        </div>
        <div className="hero-copy">
          <span className="hero-kicker">MOVE WITH CONFIDENCE</span>
          <h2>Every parcel has a story.<br /><em>Track yours.</em></h2>
          <p>Book in seconds. Follow every mile. We’ll take it from here.</p>
        </div>
        <div className="hero-footer"><span>01 — BOOK</span><i></i><span>02 — TRACK</span><i></i><span>03 — ARRIVE</span></div>
      </aside>
      <div className="auth-card">
        <div className="auth-heading">
          <span className="eyebrow">{mode === 'login' ? 'Welcome back' : 'Join SwiftParcel'}</span>
          <h1>{mode === 'login' ? 'Sign in to your account' : 'Create your account'}</h1>
        </div>
        <form onSubmit={submit}>
          {mode === 'register' && (
            <label>Full name
              <input value={name} onChange={event => setName(event.target.value)} placeholder="Enter your name" required />
            </label>
          )}
          <label>Email address
            <input type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com" required />
          </label>
          <label>Password
            <input type="password" value={password} onChange={event => setPassword(event.target.value)} placeholder="Enter your password" required />
          </label>
          {error && <p className="error"><span>!</span>{error}</p>}
          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? <><span className="spinner"></span> Please wait...</> : mode === 'login' ? 'Sign in →' : 'Create account →'}
          </button>
        </form>
        <p className="auth-switch">
          {mode === 'login' ? 'New to SwiftParcel?' : 'Already have an account?'}
          <button className="text-button" type="button" onClick={() => { setError(''); setMode(mode === 'login' ? 'register' : 'login'); }}>
            {mode === 'login' ? 'Create account' : 'Sign in'}
          </button>
        </p>
        {mode === 'login' && (
          <details className="demo-accounts">
            <summary>Quick-fill a demo account</summary>
            <div className="demo-account-options">
              {[
                ['Customer', 'customer@swiftparcel.test', 'customer123'],
                ['Agent', 'agent@swiftparcel.test', 'agent123'],
                ['Admin', 'admin@swiftparcel.test', 'admin123']
              ].map(([label, demoEmail, demoPassword]) => (
                <button key={label} type="button" onClick={() => { setEmail(demoEmail); setPassword(demoPassword); }}>
                  {label}
                </button>
              ))}
            </div>
          </details>
        )}
      </div>
    </section>
  );
}
