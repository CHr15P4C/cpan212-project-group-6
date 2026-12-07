import express from 'express';
import { validateBody } from '../middleware/validate.js';
import { mealPlanSchema } from '../validation/schemas.js';

import {
  listMealPlans,
  getMealPlan,
  createMealPlan,
  updateMealPlan,
  deleteMealPlan
} from '../controllers/mealplans.js';

import { MealPlan } from '../models/MealPlan.js';
import { assertObjectId } from '../utils/ids.js';
import { HttpError } from '../utils/HttpError.js';
import { groceries } from '../utils/groceries.js';
import { requireAuth, checkOwner } from '../middleware/requireAuth.js';

const router = express.Router();

async function load(id) {
  assertObjectId(id, 'Meal plan');

  const plan = await MealPlan.findById(id)
    .populate('entries.recipeId', 'ingredients');

  if (!plan) {
    throw new HttpError(404, 'Meal plan not found');
  }

  return plan;
}

router.get('/:id/groceries', requireAuth, async (req, res) => {
  const plan = await load(req.params.id);
  checkOwner(plan, req.user, 'meal plan');

  res.json(
    groceries(plan.entries).map(i => ({
      ...i,
      checked: plan.checkedGroceries.includes(i.key)
    }))
  );
});

// Ticking a grocery item changes the plan, so only its owner may do it.
router.put('/:id/groceries', requireAuth, async (req, res) => {
  const plan = await load(req.params.id);
  checkOwner(plan, req.user, 'meal plan');
  const { key, checked } = req.body || {};

  if (
    typeof checked !== 'boolean' ||
    !groceries(plan.entries).some(i => i.key === key)
  ) {
    throw new HttpError(400, 'Invalid grocery item');
  }

  const update = checked
    ? { $addToSet: { checkedGroceries: key } }
    : { $pull: { checkedGroceries: key } };

  await MealPlan.updateOne(
    { _id: plan._id },
    update
  );

  res.json({ key, checked });
});

// Meal plans are private: every route needs a logged-in user (401 otherwise),
// and only the plan's owner can see or change it (403 otherwise).
router.get('/', requireAuth, listMealPlans);
router.get('/:id', requireAuth, getMealPlan);

router.post(
  '/',
  requireAuth,
  validateBody(mealPlanSchema),
  createMealPlan
);

router.put(
  '/:id',
  requireAuth,
  validateBody(mealPlanSchema),
  updateMealPlan
);

router.delete('/:id', requireAuth, deleteMealPlan);

export default router;
