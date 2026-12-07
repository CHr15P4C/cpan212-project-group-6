'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'];

const label = { display: 'block', fontWeight: 'bold', marginBottom: '0.3rem' };
const smallLabel = { fontSize: '0.8rem', fontWeight: 'bold', display: 'block', marginBottom: '0.2rem' };
const input = { width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' };
const smallInput = { width: '100%', padding: '0.4rem', borderRadius: '4px', border: '1px solid #ccc' };
const errorText = { color: 'red', fontSize: '0.85rem' };

const emptyEntry = (recipeId = '') => ({ day: 'Mon', mealType: 'dinner', recipeId, batches: 1, notes: '' });

// One form for both pages:
//   /mealplans/new           <MealPlanForm />                          -> POST /api/mealplans
//   /mealplans/[id]/edit     <MealPlanForm planId={id} initialPlan={plan} /> -> PUT /api/mealplans/:id
// PUT replaces the whole plan, so the form always sends name, weekStart and every entry.
export default function MealPlanForm({ planId, initialPlan }) {
  const router = useRouter();
  const { showNotification } = useApp();
  const isEdit = Boolean(planId);

  const [name, setName] = useState(initialPlan?.name ?? '');
  const [weekStart, setWeekStart] = useState(initialPlan?.weekStart ?? '');
  const [entries, setEntries] = useState(() =>
    initialPlan?.entries?.length
      ? initialPlan.entries.map((entry) => ({
          day: entry.day,
          mealType: entry.mealType,
          // The API sends the recipe filled in ({ id, title, ... }). The form only needs its id.
          // A recipe deleted since then comes back as null: pick a new one.
          recipeId: entry.recipeId?.id ?? (typeof entry.recipeId === 'string' ? entry.recipeId : ''),
          batches: entry.batches ?? 1,
          notes: entry.notes ?? '',
        }))
      : [emptyEntry()],
  );
  const [recipes, setRecipes] = useState([]);
  const [loadingRecipes, setLoadingRecipes] = useState(true);
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Your own recipes only (recipes are private). 50 is the API's maximum page size.
    fetch('/api/recipes?limit=50')
      .then((res) => res.json())
      .then((data) => {
        setRecipes(Array.isArray(data.items) ? data.items : []);
        setLoadingRecipes(false);
      })
      .catch(() => setLoadingRecipes(false));
  }, []);

  const handleAddEntry = () => setEntries([...entries, emptyEntry(recipes[0]?.id || '')]);

  const handleRemoveEntry = (index) => setEntries(entries.filter((_, i) => i !== index));

  // Copy the entry instead of changing it in place, so React sees the change.
  const handleEntryChange = (index, field, value) =>
    setEntries(entries.map((entry, i) => (i === index ? { ...entry, [field]: value } : entry)));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFieldErrors({});

    const body = {
      name,
      weekStart,
      entries: entries.map((entry) => ({
        day: entry.day,
        mealType: entry.mealType,
        recipeId: entry.recipeId,
        batches: Number(entry.batches),
        // Leave out empty notes instead of sending "".
        ...(entry.notes.trim() && { notes: entry.notes }),
      })),
    };

    try {
      const res = await fetch(isEdit ? `/api/mealplans/${planId}` : '/api/mealplans', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();

      if (!res.ok) {
        if (res.status === 400 && Array.isArray(data.error?.details)) {
          const errorsObj = {};
          data.error.details.forEach((err) => {
            errorsObj[err.field] = err.message;
          });
          setFieldErrors(errorsObj);
        } else {
          // 401 "Log in to do this", 403 "Only the owner of this meal plan can do this", 404 ...
          alert(data.error?.message || 'Failed to save the meal plan');
        }
        setIsSubmitting(false);
        return;
      }

      showNotification(isEdit ? 'Meal plan updated successfully!' : 'Meal plan created successfully!');
      router.push('/mealplans');
      router.refresh();
    } catch {
      alert('An unexpected error occurred.');
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1.5rem', maxWidth: '700px' }}>
      <div>
        <label style={label}>Plan Name</label>
        <input type="text" placeholder="e.g. Week of Nov 2" value={name} onChange={(e) => setName(e.target.value)} style={input} />
        {fieldErrors.name && <span style={errorText}>{fieldErrors.name}</span>}
      </div>

      <div>
        <label style={label}>Week Start Date (YYYY-MM-DD)</label>
        <input type="text" placeholder="2026-11-02" value={weekStart} onChange={(e) => setWeekStart(e.target.value)} style={input} />
        {fieldErrors.weekStart && <span style={errorText}>{fieldErrors.weekStart}</span>}
      </div>

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <label style={{ fontWeight: 'bold' }}>Meal Plan Entries</label>
          <button
            type="button"
            onClick={handleAddEntry}
            style={{ background: '#ecf0f1', border: 'none', padding: '0.3rem 0.6rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}
          >
            + Add Entry
          </button>
        </div>

        {fieldErrors.entries && <div style={{ ...errorText, marginBottom: '0.5rem' }}>{fieldErrors.entries}</div>}

        {entries.map((entry, index) => {
          const recipeIdError = fieldErrors[`entries.${index}.recipeId`];
          const batchesError = fieldErrors[`entries.${index}.batches`];
          return (
            <div key={index} style={{ border: '1px solid #e2e8f0', padding: '1rem', borderRadius: '6px', background: '#f8f9fa', marginBottom: '1rem', display: 'grid', gap: '0.75rem' }}>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={smallLabel}>Day</label>
                  <select value={entry.day} onChange={(e) => handleEntryChange(index, 'day', e.target.value)} style={smallInput}>
                    {DAYS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div style={{ flex: 1 }}>
                  <label style={smallLabel}>Meal Type</label>
                  <select value={entry.mealType} onChange={(e) => handleEntryChange(index, 'mealType', e.target.value)} style={smallInput}>
                    {MEAL_TYPES.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                <div style={{ width: '6rem' }}>
                  <label style={smallLabel}>Batches</label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={entry.batches}
                    onChange={(e) => handleEntryChange(index, 'batches', e.target.value)}
                    style={smallInput}
                  />
                </div>
              </div>
              {batchesError && <span style={{ color: 'red', fontSize: '0.8rem' }}>{batchesError}</span>}

              <div>
                <label style={smallLabel}>Recipe</label>
                {loadingRecipes ? (
                  <p style={{ fontSize: '0.85rem', color: '#7f8c8d' }}>Loading your recipes...</p>
                ) : recipes.length === 0 ? (
                  <p style={{ fontSize: '0.85rem', color: 'red' }}>No recipes available. Please create a recipe first.</p>
                ) : (
                  <select value={entry.recipeId} onChange={(e) => handleEntryChange(index, 'recipeId', e.target.value)} style={smallInput}>
                    <option value="">-- Select a Recipe --</option>
                    {recipes.map((r) => (
                      <option key={r.id} value={r.id}>{r.title} ({r.category || 'General'})</option>
                    ))}
                  </select>
                )}
                {recipeIdError && <span style={{ color: 'red', fontSize: '0.8rem' }}>{recipeIdError}</span>}
              </div>

              <div>
                <label style={smallLabel}>Notes (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Double the chilli"
                  value={entry.notes}
                  onChange={(e) => handleEntryChange(index, 'notes', e.target.value)}
                  style={smallInput}
                />
              </div>

              {entries.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveEntry(index)}
                  style={{ background: '#e74c3c', color: '#fff', border: 'none', padding: '0.3rem 0.6rem', borderRadius: '4px', cursor: 'pointer', justifySelf: 'start', fontSize: '0.8rem' }}
                >
                  Remove Entry
                </button>
              )}
            </div>
          );
        })}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        style={{ background: isSubmitting ? '#95a5a6' : '#27ae60', color: '#fff', border: 'none', padding: '0.75rem', borderRadius: '4px', fontWeight: 'bold', cursor: isSubmitting ? 'not-allowed' : 'pointer' }}
      >
        {isSubmitting ? 'Saving Meal Plan...' : isEdit ? 'Save Changes' : 'Save Meal Plan'}
      </button>
    </form>
  );
}
