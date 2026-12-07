'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

const linkStyle = { color: '#fff', textDecoration: 'none' };

// Right side of the header: "Log in / Register", or "Signed in as Ava · Log out".
export default function UserMenu() {
  const { user } = useAuth();

  async function handleLogout() {
    // The API deletes the session and tells the browser to delete the cookie.
    await fetch('/api/auth/logout', { method: 'POST' });
    // A full page load, so no page cached while logged in is shown again.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign('/recipes');
  }

  // Still asking the API: show nothing, instead of "Log in" flashing into your name.
  if (user === undefined) return <div style={{ minWidth: '8rem' }} />;

  if (user === null) {
    return (
      <div style={{ display: 'flex', gap: '1rem' }}>
        <Link href="/login" style={linkStyle}>Log in</Link>
        <Link href="/register" style={linkStyle}>Register</Link>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
      <span>Signed in as <strong>{user.name}</strong></span>
      <button
        type="button"
        onClick={handleLogout}
        style={{ background: 'transparent', color: '#fff', border: '1px solid #fff', borderRadius: '4px', padding: '0.25rem 0.75rem', cursor: 'pointer' }}
      >
        Log out
      </button>
    </div>
  );
}
