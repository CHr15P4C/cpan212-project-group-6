'use client';

import { useState } from 'react';
import Link from 'next/link';

const input = { width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' };
const label = { display: 'block', fontWeight: 'bold', marginBottom: '0.3rem' };
const fieldError = { color: 'red', fontSize: '0.85rem' };

export default function RegisterForm({ next }) {
  const [errors, setErrors] = useState({}); // { email: 'email is already registered', ... }
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSending(true);
    setErrors({});
    setMessage('');

    const form = new FormData(event.currentTarget);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.get('name'), email: form.get('email'), password: form.get('password') }),
      });
      const body = await res.json();

      if (!res.ok) {
        // 400 / 409: details is [{ field, message }], the same shape as recipe errors.
        const byField = {};
        for (const d of body.error?.details || []) byField[d.field] = d.message;
        setErrors(byField);
        setMessage(body.error?.message || 'Could not create the account');
        setSending(false);
        return;
      }
      // 201: the account exists and you are logged in.
      window.location.assign(next);
    } catch {
      setMessage('Could not reach the API. Check that it is running.');
      setSending(false);
    }
  }

  return (
    <>
      {message && <p role="alert" style={{ color: '#c0392b', fontWeight: 'bold' }}>{message}</p>}
      {/* noValidate: let the API's messages show, instead of the browser's own checks */}
      <form onSubmit={handleSubmit} noValidate style={{ display: 'grid', gap: '1rem', maxWidth: '400px' }}>
        <div>
          <label htmlFor="name" style={label}>Name</label>
          <input id="name" name="name" autoComplete="name" style={input} />
          {errors.name && <span style={fieldError}>{errors.name}</span>}
        </div>
        <div>
          <label htmlFor="email" style={label}>Email</label>
          <input id="email" name="email" type="email" autoComplete="email" style={input} />
          {errors.email && <span style={fieldError}>{errors.email}</span>}
        </div>
        <div>
          <label htmlFor="password" style={label}>Password <small>(at least 8 characters)</small></label>
          <input id="password" name="password" type="password" autoComplete="new-password" style={input} />
          {errors.password && <span style={fieldError}>{errors.password}</span>}
        </div>
        <button type="submit" disabled={sending}
          style={{ background: '#27ae60', color: '#fff', border: 'none', padding: '0.75rem', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' }}>
          {sending ? 'Creating...' : 'Create account'}
        </button>
      </form>
      <p>Already have an account? <Link href={'/login?next=' + encodeURIComponent(next)}>Log in</Link></p>
    </>
  );
}
