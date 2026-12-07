import { Recipe } from '../models/Recipe.js';
import { MealPlan } from '../models/MealPlan.js';
import { HttpError } from '../utils/HttpError.js';
import { assertObjectId } from '../utils/ids.js';
import { checkOwner } from '../middleware/requireAuth.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { formatIssues, recipeListQuerySchema } from '../validation/schemas.js';

// Optional recipe fields. PUT replaces the whole recipe, so any of these that
// the request leaves out must be removed from the stored document.
const OPTIONAL_FIELDS = ['category', 'area', 'imageUrl', 'sourceMealId'];

// Every update uses these options: return the new version and run the
// schema validators (they do not run on updates unless asked).
const UPDATE_OPTIONS = { returnDocument: 'after', runValidators: true };

// "?category=" and "?search=   " mean "no filter", not "match nothing".
function withoutBlanks(query) {
  return Object.fromEntries(
    Object.entries(query).filter(([, value]) => !(typeof value === 'string' && value.trim() === '')),
  );
}

// The page sizes the Popular Recipes page offers.
const POPULAR_LIMITS = [10, 20, 100];

// GET /api/recipes/popular?limit=10|20|100   (public: no login needed)
// Every user's recipes are their own copies. Copies count as "the same recipe" when they have the
// same TheMealDB id (sourceMealId), or else the same title (ignoring upper/lower case and spaces).
// savedBy = how many DIFFERENT users have a copy. Most saved first. Never shows who saved it.
export async function listPopularRecipes(req, res) {
  const limit = req.query.limit === undefined ? 10 : Number(req.query.limit);
  if (!POPULAR_LIMITS.includes(limit)) {
    throw new HttpError(400, 'Validation failed', [
      { field: 'limit', message: `limit must be one of: ${POPULAR_LIMITS.join(', ')}` },
    ]);
  }

  const groups = await Recipe.aggregate([
    // Recipes from before M5 have no owner: they don't belong to anyone, so don't count them.
    { $match: { owner: { $exists: true } } },
    {
      $addFields: {
        groupKey: {
          $cond: [
            { $gt: [{ $strLenCP: { $ifNull: ['$sourceMealId', ''] } }, 0] },
            { $concat: ['mealdb:', '$sourceMealId'] },
            { $concat: ['title:', { $toLower: { $trim: { input: '$title' } } }] },
          ],
        },
      },
    },
    // Oldest copy first, so $first below shows the original version of the recipe.
    { $sort: { createdAt: 1, _id: 1 } },
    {
      $group: {
        _id: '$groupKey',
        owners: { $addToSet: '$owner' },
        recipe: { $first: '$$ROOT' },
      },
    },
    { $addFields: { savedBy: { $size: '$owners' } } },
    { $sort: { savedBy: -1, 'recipe.title': 1, _id: 1 } },
    { $limit: limit },
  ]);

  // The session middleware runs on every route, so a logged-in visitor's id is known even here.
  // savedByMe lets the page show "In your recipes" instead of the Add button.
  const myId = req.session.userId;

  const items = groups.map((group) => ({
    key: group._id,
    title: group.recipe.title,
    category: group.recipe.category ?? null,
    area: group.recipe.area ?? null,
    imageUrl: group.recipe.imageUrl ?? null,
    sourceMealId: group.recipe.sourceMealId ?? null,
    ingredients: (group.recipe.ingredients ?? []).map(({ name, measure }) => ({ name, measure: measure ?? '' })),
    instructions: group.recipe.instructions,
    savedBy: group.savedBy,
    savedByMe: Boolean(myId) && group.owners.some((owner) => String(owner) === myId),
  }));

  res.status(200).json({ items, limit });
}

// GET /api/recipes?category=&search=&sort=&order=&page=&limit=
export async function listRecipes(req, res) {
  const parsed = recipeListQuerySchema.safeParse(withoutBlanks(req.query));
  if (!parsed.success) {
    throw new HttpError(400, 'Validation failed', formatIssues(parsed.error));
  }
  const { category, search, sort, order, page, limit } = parsed.data;

  // The filter is built only from validated values. User text goes through
  // escapeRegex(), so "c++" or ".*" is searched as plain text.
  // Recipes are private: the list only ever has the logged-in user's own recipes.
  const filter = { owner: req.user._id };
  if (category) {
    filter.category = new RegExp(`^${escapeRegex(category)}$`, 'i');
  }
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ title: pattern }, { 'ingredients.name': pattern }];
  }

  // `sort` can only be one of the allowlisted fields (zod enum). _id is added
  // as a tie-breaker so a page boundary never repeats or skips a recipe.
  const direction = order === 'asc' ? 1 : -1;
  const sortSpec = { [sort]: direction, _id: direction };

  const [total, items] = await Promise.all([
    Recipe.countDocuments(filter),
    Recipe.find(filter)
      .sort(sortSpec)
      .collation({ locale: 'en', strength: 2 }) // A–Z ignores upper/lower case
      .skip((page - 1) * limit)
      .limit(limit),
  ]);

  res.status(200).json({
    items,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
}

// GET /api/recipes/categories: the categories in use, for the filter dropdown.
export async function listRecipeCategories(req, res) {
  const names = await Recipe.distinct('category', { owner: req.user._id });
  const byLowerCase = new Map();
  for (const name of names) {
    if (typeof name === 'string' && name && !byLowerCase.has(name.toLowerCase())) {
      byLowerCase.set(name.toLowerCase(), name);
    }
  }
  const categories = [...byLowerCase.values()].sort((a, b) => a.localeCompare(b));
  res.status(200).json({ categories });
}

export async function getRecipe(req, res) {
  assertObjectId(req.params.id, 'Recipe');
  const recipe = await Recipe.findById(req.params.id);
  if (!recipe) throw new HttpError(404, `Recipe not found: ${req.params.id}`);
  // Private: someone else's recipe is a 403, the same as changing it.
  checkOwner(recipe, req.user, 'recipe');
  res.status(200).json(recipe);
}

export async function createRecipe(req, res) {
  // The owner is whoever is logged in. Nobody can create a recipe in someone else's name.
  const recipe = await Recipe.create({ ...req.body, owner: req.user._id });
  res.status(201).json(recipe);
}

export async function updateRecipe(req, res) {
  assertObjectId(req.params.id, 'Recipe');

  // Load it first: 404 if it doesn't exist, then 403 if it isn't yours.
  const existing = await Recipe.findById(req.params.id);
  if (!existing) throw new HttpError(404, `Recipe not found: ${req.params.id}`);
  checkOwner(existing, req.user, 'recipe');

  const update = { $set: req.body };
  const removed = OPTIONAL_FIELDS.filter((field) => req.body[field] === undefined);
  if (removed.length) {
    update.$unset = Object.fromEntries(removed.map((field) => [field, '']));
  }

  const recipe = await Recipe.findByIdAndUpdate(req.params.id, update, UPDATE_OPTIONS);
  if (!recipe) throw new HttpError(404, `Recipe not found: ${req.params.id}`);
  res.status(200).json(recipe);
}

export async function deleteRecipe(req, res) {
  assertObjectId(req.params.id, 'Recipe');

  const recipe = await Recipe.findById(req.params.id);
  if (!recipe) throw new HttpError(404, `Recipe not found: ${req.params.id}`);
  checkOwner(recipe, req.user, 'recipe');

  await recipe.deleteOne();

  // Keep meal plans consistent: drop entries that pointed at this recipe.
  await MealPlan.updateMany(
    { 'entries.recipeId': recipe._id },
    { $pull: { entries: { recipeId: recipe._id } } },
  );
  res.status(204).end();
}
