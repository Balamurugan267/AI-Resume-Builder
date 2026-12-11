import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { errorMessage } from '../api';

export default function Auth() {
  const { authenticate } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const change = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await authenticate(mode, form);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth">
      <section className="auth-pitch">
        <h1>Resumely</h1>
        <p>
          Write your experience in plain notes. Get clean bullet points, a sharp summary, and a
          keyword check against the job you want.
        </p>
        <div className="sheet-sample" aria-hidden="true">
          <b>Priya Raman</b>
          <i>Product Designer</i>
          <span />
          <span />
          <span className="short" />
        </div>
      </section>

      <form className="auth-card" onSubmit={submit}>
        <h2>{mode === 'login' ? 'Log in' : 'Create your account'}</h2>
        {mode === 'register' && (
          <label>Full name<input required value={form.name} onChange={change('name')} /></label>
        )}
        <label>Email<input type="email" required value={form.email} onChange={change('email')} /></label>
        <label>
          Password
          <input type="password" required minLength={6} value={form.password} onChange={change('password')} />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn primary" disabled={busy}>
          {busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}
        </button>
        <button type="button" className="link" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login' ? 'New here? Create an account' : 'Already have an account? Log in'}
        </button>
      </form>
    </main>
  );
}
