'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';

const PAGE_SIZES = [10, 20, 100];

// Public page: anyone can see which recipes are saved by the most users.
// Logged-in users can add one to their own recipes (a POST /api/recipes, so it needs a login).
export default function PopularRecipesPage() {
  const { user } = useAuth();
  const { showNotification } = useApp();
  const [limit, setLimit] = useState(10);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingKey, setSavingKey] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    // Through the rewrite, so a logged-in visitor's cookie goes along and savedByMe is filled in.
    fetch(`/api/recipes/popular?limit=${limit}`)
      .then(async (res) => {
        const body = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setError(body.error?.message || 'Could not load popular recipes');
        } else {
          setItems(body.items);
        }
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setError('Could not reach the API. Check that it is running.');
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [limit]);

  async function handleSave(item) {
    setSavingKey(item.key);
    // Only the fields a recipe has (the API rejects anything else). Empty optional fields are left out.
    const payload = {
      title: item.title,
      ingredients: item.ingredients,
      instructions: item.instructions,
      ...(item.category && { category: item.category }),
      ...(item.area && { area: item.area }),
      ...(item.imageUrl && { imageUrl: item.imageUrl }),
      ...(item.sourceMealId && { sourceMealId: item.sourceMealId }),
    };
    try {
      const res = await fetch('/api/recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.status === 401) {
        // The session ran out: log in, then come back here.
        window.location.assign('/login?next=/popular');
        return;
      }
      const body = await res.json();
      if (!res.ok) {
        alert(body.error?.message || 'Could not save the recipe');
        setSavingKey(null);
        return;
      }
      // One more user has it now, and that user is you.
      setItems((old) =>
        old.map((x) => (x.key === item.key ? { ...x, savedBy: x.savedBy + 1, savedByMe: true } : x)),
      );
      showNotification(`"${item.title}" was added to your recipes.`);
    } catch {
      alert('Could not reach the API. Check that it is running.');
    }
    setSavingKey(null);
  }

  return (
    <div style={{ padding: '2rem 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ marginBottom: '0.25rem' }}>Popular Recipes</h2>
          <p style={{ color: '#7f8c8d', marginTop: 0 }}>The recipes saved by the most users, most saved first.</p>
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold' }}>
          Show
          <select
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
            style={{ padding: '0.4rem', borderRadius: '4px', border: '1px solid #ccc' }}
          >
            {PAGE_SIZES.map((size) => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>
          recipes
        </label>
      </div>

      {error && <p role="alert" style={{ color: '#c0392b' }}>{error}</p>}

      {loading ? (
        <p style={{ color: '#7f8c8d' }}>Loading popular recipes...</p>
      ) : items.length === 0 && !error ? (
        <p style={{ color: '#7f8c8d', fontStyle: 'italic' }}>Nobody has saved any recipes yet.</p>
      ) : (
        <ol style={{ listStyle: 'none', padding: 0, display: 'grid', gap: '1rem', marginTop: '1.5rem' }}>
          {items.map((item, index) => (
            <li
              key={item.key}
              style={{ border: '1px solid #ddd', padding: '1rem', borderRadius: '6px', display: 'flex', gap: '1rem', alignItems: 'center' }}
            >
              <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#7f8c8d', width: '2.5rem', textAlign: 'center' }}>
                #{index + 1}
              </span>

              {item.imageUrl && (
                <img src={item.imageUrl} alt={item.title} style={{ width: '64px', height: '64px', objectFit: 'cover', borderRadius: '6px' }} />
              )}

              <div style={{ flex: 1 }}>
                <h3 style={{ margin: '0 0 0.4rem 0' }}>{item.title}</h3>
                <span style={{ background: '#ecf0f1', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.85rem' }}>
                  {item.category || 'Uncategorized'} {item.area ? `• ${item.area}` : ''}
                </span>
                <span style={{ marginLeft: '0.5rem', fontSize: '0.85rem', color: '#7f8c8d' }}>
                  {item.ingredients.length} ingredients
                </span>
              </div>

              <div style={{ textAlign: 'center', minWidth: '6rem' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#27ae60' }}>{item.savedBy}</div>
                <div style={{ fontSize: '0.8rem', color: '#7f8c8d' }}>{item.savedBy === 1 ? 'user saved' : 'users saved'}</div>
              </div>

              <div style={{ minWidth: '10rem', textAlign: 'right' }}>
                {user === undefined ? null : user === null ? (
                  <Link href="/login?next=/popular" style={{ color: '#2980b9', fontWeight: 'bold', textDecoration: 'none' }}>
                    Log in to save
                  </Link>
                ) : item.savedByMe ? (
                  <span style={{ color: '#7f8c8d', fontWeight: 'bold' }}>✓ In your recipes</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSave(item)}
                    disabled={savingKey === item.key}
                    style={{ background: '#27ae60', color: '#fff', border: 'none', padding: '0.5rem 0.9rem', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' }}
                  >
                    {savingKey === item.key ? 'Saving...' : '+ Add to My Recipes'}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
