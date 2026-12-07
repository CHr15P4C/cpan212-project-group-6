'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';

// Deletes one recipe. Wrap it in <OwnerOnly> so only the recipe's owner sees it;
// the API still answers 401 / 403 to anyone else, and that message is shown here.
// redirectTo: where to go afterwards (the detail page sends you back to the list).
// Without it the current page is refreshed (the list drops the deleted recipe).
export default function DeleteRecipeButton({ id, title, redirectTo, style }) {
  const router = useRouter();
  const { showNotification } = useApp();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!window.confirm(`Delete "${title}"? It is also removed from any meal plan that uses it.`)) {
      return;
    }
    setDeleting(true);
    try {
      const res = await fetch(`/api/recipes/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        // 401 "Log in to do this", 403 "Only the owner of this recipe can do this", 404 ...
        const body = await res.json().catch(() => null);
        alert(body?.error?.message || 'Failed to delete the recipe');
        setDeleting(false);
        return;
      }
      showNotification('Recipe deleted.');
      if (redirectTo) {
        router.push(redirectTo);
      }
      router.refresh();
    } catch {
      alert('Could not reach the API. Check that it is running.');
      setDeleting(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={deleting}
      style={{
        background: 'none',
        border: 'none',
        padding: 0,
        color: '#c0392b',
        fontWeight: 'bold',
        cursor: deleting ? 'not-allowed' : 'pointer',
        fontSize: 'inherit',
        ...style,
      }}
    >
      {deleting ? 'Deleting...' : 'Delete'}
    </button>
  );
}
