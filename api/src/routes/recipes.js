import express from 'express';
import { validateBody } from '../middleware/validate.js';
import { recipeSchema } from '../validation/schemas.js';
import {
  listRecipes,
  listPopularRecipes,
  listRecipeCategories,
  getRecipe,
  createRecipe,
  updateRecipe,
  deleteRecipe,
} from '../controllers/recipes.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = express.Router();

// Recipes are private: every route needs a logged-in user (401 otherwise),
// and the controllers only show or change the user's own recipes (403 otherwise).
router.get('/', requireAuth, listRecipes);
// The one public recipe route: counts how many users saved each recipe, never says who.
// Must stay above '/:id', or "popular" would be read as a recipe id.
router.get('/popular', listPopularRecipes);
// Must stay above '/:id', or "categories" would be read as a recipe id.
router.get('/categories', requireAuth, listRecipeCategories);
router.get('/:id', requireAuth, getRecipe);
router.post('/', requireAuth, validateBody(recipeSchema), createRecipe);
router.put('/:id', requireAuth, validateBody(recipeSchema), updateRecipe);
router.delete('/:id', requireAuth, deleteRecipe);

export default router;
