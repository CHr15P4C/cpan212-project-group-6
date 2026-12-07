'use client';

import { useAuth } from '@/context/AuthContext';

// Shows its children only to the user who owns the item.
// Use it in Server Components too: <OwnerOnly ownerId={recipe.owner}>...</OwnerOnly>
// This only hides buttons. The API's checkOwner (403) is the real lock.
export default function OwnerOnly({ ownerId, children }) {
  const { user } = useAuth();
  if (!user || !ownerId || user.id !== String(ownerId)) return null;
  return children;
}
