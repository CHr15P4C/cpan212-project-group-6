
import Link from 'next/link';
import { redirect } from 'next/navigation';
import OwnerOnly from '@/components/OwnerOnly';
import DeleteRecipeButton from '@/components/DeleteRecipeButton';
import { apiGet } from '@/lib/serverApi';

const sortFields = [
  'title', 'category', 'createdAt', 'updatedAt'
];

const pageSizes = [5, 10, 20, 50];

function cleanText(value) {
  return typeof value === 'string'
    ? value.trim().slice(0, 60)
    : '';
}

export default async function RecipesPage({ searchParams }) {
  const params = await searchParams;

  const search = cleanText(params.search);
  const category = cleanText(params.category);

  const sort = sortFields.includes(params.sort)
    ? params.sort
    : 'createdAt';

  const order = params.order === 'asc' ? 'asc' : 'desc';

  const rawPage = Number(params.page);
  const page =
    Number.isSafeInteger(rawPage) &&
    rawPage > 0 &&
    rawPage <= 1000000
      ? rawPage
      : 1;

  const limit = pageSizes.includes(Number(params.limit))
    ? Number(params.limit)
    : 10;

  function queryFor(targetPage) {
    return new URLSearchParams({
      search,
      category,
      sort,
      order,
      page: String(targetPage),
      limit: String(limit),
    }).toString();
  }

  const [recipeRes, categoryRes] = await Promise.all([
    apiGet(`/api/recipes?${queryFor(page)}`, '/recipes'),
    apiGet('/api/recipes/categories', '/recipes'),
  ]);

  if (!recipeRes.ok || !categoryRes.ok) {
    return (
      <div style={{ padding: '2rem 0' }}>
        <h2>Recipe Library</h2>
        <p role="alert">
          Unable to load recipes. Please try again.
        </p>
        <Link href="/recipes">Try again</Link>
      </div>
    );
  }

  const {
    items: recipes,
    total,
    totalPages,
  } = await recipeRes.json();

  const { categories } = await categoryRes.json();

  if (page > totalPages) {
    redirect(`/recipes?${queryFor(totalPages)}`);
  }

  const inputStyle = {
    padding: '0.65rem',
    border: '1px solid #ccc',
    borderRadius: '6px',
    width: '100%',
    fontSize: '1rem',
  };

  const buttonStyle = {
    background: '#27ae60',
    color: '#fff',
    padding: '0.65rem 1rem',
    border: 'none',
    borderRadius: '6px',
    textDecoration: 'none',
    cursor: 'pointer',
  };

  return (
    <div style={{ padding: '2rem 0' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '1.5rem',
      }}>
        <h2>Recipe Library</h2>

        <Link href="/recipes/new" style={buttonStyle}>
          Create Recipe
        </Link>
      </div>

      {/* Recipe filters */}
      <form
        key={queryFor(1)}
        action="/recipes"
        method="GET"
        style={{
          background: '#fff',
          border: '1px solid #ddd',
          borderRadius: '8px',
          padding: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <h3>Search and Filter Recipes</h3>

        <div style={{
          display: 'grid',
          gridTemplateColumns:
            'repeat(auto-fit, minmax(min(100%, 180px), 1fr))',
          gap: '1rem',
          marginTop: '1rem',
        }}>
          <label>
            Search
            <input
              type="search"
              name="search"
              defaultValue={search}
              maxLength={60}
              placeholder="Recipe or ingredient..."
              style={inputStyle}
            />
          </label>

          <label>
            Category
            <select
              name="category"
              defaultValue={category}
              style={inputStyle}
            >
              <option value="">All categories</option>
              {category && !categories.includes(category) && (
                <option value={category}>{category}</option>
              )}
              {categories.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Sort by
            <select
              name="sort"
              defaultValue={sort}
              style={inputStyle}
            >
              <option value="createdAt">Date created</option>
              <option value="updatedAt">Last updated</option>
              <option value="title">Recipe name</option>
              <option value="category">Category</option>
            </select>
          </label>

          <label>
            Order
            <select
              name="order"
              defaultValue={order}
              style={inputStyle}
            >
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>
          </label>

          <label>
            Recipes per page
            <select
              name="limit"
              defaultValue={limit}
              style={inputStyle}
            >
              {pageSizes.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        </div>

        <input type="hidden" name="page" value="1" />

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          marginTop: '1rem',
          flexWrap: 'wrap',
        }}>
          <button type="submit" style={buttonStyle}>
            Apply Filters
          </button>

          <Link href="/recipes">
            Reset Filters
          </Link>
        </div>
      </form>

      {/* Result count */}
      <p aria-live="polite" style={{ marginBottom: '1rem' }}>
        {total === 0
          ? '0 recipes found'
          : `Showing ${(page - 1) * limit + 1}–${Math.min(
              page * limit, total
            )} of ${total} recipes`}
      </p>

      {/* Recipe results */}
      {recipes.length === 0 ? (
        <p style={{ fontStyle: 'italic' }}>
          {search || category
            ? 'No recipes match your filters.'
            : 'No recipes found. Create your first one!'}
        </p>
      ) : (
        <ul style={{
          listStyle: 'none',
          padding: 0,
          display: 'grid',
          gap: '1rem',
        }}>
          {recipes.map((recipe) => (
            <li key={recipe.id} style={{
              border: '1px solid #ddd',
              padding: '1rem',
              borderRadius: '6px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
              background: '#fff',
              overflowWrap: 'anywhere',
            }}>
              <div>
                <h3>
                  <Link href={`/recipes/${recipe.id}`}>
                    {recipe.title}
                  </Link>
                </h3>

                <span style={{ fontSize: '0.85rem' }}>
                  {recipe.category || 'Uncategorized'}
                  {recipe.area ? ` • ${recipe.area}` : ''}
                </span>
              </div>

              <OwnerOnly ownerId={recipe.owner}>
                <div style={{
                  display: 'flex',
                  gap: '0.75rem',
                }}>
                  <Link href={`/recipes/${recipe.id}/edit`}>
                    Edit
                  </Link>

                  <DeleteRecipeButton
                    id={recipe.id}
                    title={recipe.title}
                  />
                </div>
              </OwnerOnly>
            </li>
          ))}
        </ul>
      )}

      {/* Pagination */}
      <nav
        aria-label="Recipe pagination"
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginTop: '1.5rem',
        }}
      >
        {page > 1 && (
          <Link
            href={`/recipes?${queryFor(page - 1)}`}
            style={buttonStyle}
          >
            Previous
          </Link>
        )}

        <span>Page {page} of {totalPages}</span>

        {page < totalPages && (
          <Link
            href={`/recipes?${queryFor(page + 1)}`}
            style={buttonStyle}
          >
            Next
          </Link>
        )}
      </nav>
    </div>
  );
}
