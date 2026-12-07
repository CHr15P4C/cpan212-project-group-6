'use client';

import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import MealPlanForm from '../../MealPlanForm';

// Loads the plan, then shows the same form as "new", filled in.
// proxy.js already sent logged-out visitors to /login. The API answers 403 for someone else's plan.
export default function EditMealPlanPage({ params }) {
  const { id } = use(params);
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/mealplans/${id}`)
      .then(async (res) => {
        const body = await res.json();
        if (res.status === 401) {
          window.location.assign('/login?next=' + encodeURIComponent(`/mealplans/${id}/edit`));
          return;
        }
        if (!res.ok) {
          // 403 "Only the owner of this meal plan can do this", 404 "Meal plan not found"
          setError(body.error?.message || 'Could not load the meal plan');
          return;
        }
        setPlan(body);
      })
      .catch(() => setError('Could not reach the API. Check that it is running.'));
  }, [id]);

  if (error) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center' }}>
        <p>{error}</p>
        <Link href="/mealplans">Back to meal plans</Link>
      </div>
    );
  }

  if (!plan) {
    return <div style={{ padding: '3rem', textAlign: 'center' }}>Loading meal plan...</div>;
  }

  return (
    <div style={{ padding: '2rem 0' }}>
      <Link href="/mealplans" style={{ color: '#7f8c8d', textDecoration: 'none', fontSize: '0.9rem' }}>&larr; Back to Meal Plans</Link>
      <h2>Edit Meal Plan</h2>
      <MealPlanForm planId={id} initialPlan={plan} />
    </div>
  );
}
