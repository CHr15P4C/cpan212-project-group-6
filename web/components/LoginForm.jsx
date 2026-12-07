'use client';

import { useState } from 'react';
import Link from 'next/link';

const input = { width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' };
const label = { display: 'block', fontWeight: 'bold', marginBottom: '0.3rem' };

// next = the page to open after logging in (already checked by safeNextPath).
export default function LoginForm({ next }) {
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSending(true);
    setMessage('');

    const form = new FormData(event.currentTarget);
    try {
      // Through the rewrite to the API. The API answers with Set-Cookie, and the browser keeps it.
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.get('email'), password: form.get('password') }),
      });
      const body = await res.json();

      if (!res.ok) {
        // 401 "Email or password is incorrect", or 429 "Too many tries..."
        setMessage(body.error?.message || 'Could not log in');
        setSending(false);
        return;
      }
      // A full page load so every page sees the new cookie.
      window.location.assign(next);
    } catch {
      setMessage('Could not reach the API. Check that it is running.');
      setSending(false);
    }
  }

  return (
    <>
      {message && <p role="alert" style={{ color: '#c0392b', fontWeight: 'bold' }}>{message}</p>}
      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem', maxWidth: '400px' }}>
        <div>
          <label htmlFor="email" style={label}>Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required style={input} />
        </div>
        <div>
          <label htmlFor="password" style={label}>Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required style={input} />
        </div>
        <button type="submit" disabled={sending}
          style={{ background: '#2980b9', color: '#fff', border: 'none', padding: '0.75rem', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' }}>
          {sending ? 'Logging in...' : 'Log in'}
        </button>
      </form>
      <p>New here? <Link href={'/register?next=' + encodeURIComponent(next)}>Create an account</Link></p>
    </>
  );
}
