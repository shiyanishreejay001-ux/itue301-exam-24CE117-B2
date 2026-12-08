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
      navigate(data.customer.role === 'agent' ? '/agent' : '/my-parcels');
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
        <div className="auth-logo"><span className="brand-mark">SP</span> SwiftParcel</div>
        <div className="route-art" aria-hidden="true">
          <span className="route-point start"></span>
          <span className="route-line"></span>
          <span className="route-truck">▰</span>
          <span className="route-point end"></span>
        </div>
        <h2>From doorstep to destination.</h2>
        <p>Book a parcel, follow every update, and keep your deliveries moving.</p>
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
      </div>
    </section>
  );
}
