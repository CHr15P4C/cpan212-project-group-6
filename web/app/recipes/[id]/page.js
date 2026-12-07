import { notFound } from 'next/navigation';
import Link from 'next/link';
import OwnerOnly from '@/components/OwnerOnly';
import DeleteRecipeButton from '@/components/DeleteRecipeButton';
import { apiGet } from '@/lib/serverApi';
import { Suspense } from 'react';

async function getRecipe(id) {
  const res = await apiGet(`/api/recipes/${id}`, `/recipes/${id}`);
  // 404: no such recipe. 403: someone else's recipe. Either way, show "not found".
  if (res.status === 404 || res.status === 403) return null;
  if (!res.ok) throw new Error('Failed to fetch recipe');
  return res.json();
}

export default async function RecipeDetailPage({ params }) {
  const { id } = await params;
  const recipe = await getRecipe(id);

  if (!recipe) {
    notFound();
  }

  return (
    <div style={{ padding: '2rem 0' }}>
      <Link href="/recipes" style={{ color: '#7f8c8d', textDecoration: 'none', fontSize: '0.9rem' }}>&larr; Back to Recipes</Link>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
        <h2>{recipe.title}</h2>
        <OwnerOnly ownerId={recipe.owner}>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <Link href={`/recipes/${recipe.id}/edit`} style={{ background: '#e67e22', color: '#fff', padding: '0.4rem 0.8rem', borderRadius: '4px', textDecoration: 'none', fontSize: '0.9rem' }}>
            Edit Recipe
          </Link>
          <DeleteRecipeButton
            id={recipe.id}
            title={recipe.title}
            redirectTo="/recipes"
            style={{ background: '#c0392b', color: '#fff', padding: '0.4rem 0.8rem', borderRadius: '4px', fontSize: '0.9rem' }}
          />
          </div>
        </OwnerOnly>
      </div>

      <p style={{ color: '#7f8c8d' }}>
        Category: <strong>{recipe.category || 'None'}</strong> {recipe.area ? `| Area: ${recipe.area}` : ''}
      </p>

      {recipe.imageUrl && (
        <img src={recipe.imageUrl} alt={recipe.title} style={{ maxWidth: '300px', borderRadius: '6px', margin: '1rem 0' }} />
      )}

      <h3>Ingredients</h3>
      <ul>
        {recipe.ingredients.map((ing, idx) => (
          <li key={idx}>
            {ing.measure ? `${ing.measure} ` : ''}{ing.name}
          </li>
        ))}
      </ul>

      <h3>Instructions</h3>
      <p style={{ whiteSpace: 'pre-line', background: '#f8f9fa', padding: '1rem', borderRadius: '6px' }}>
        {recipe.instructions}
      </p>
    </div>
  );
}