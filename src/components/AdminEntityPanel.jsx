/**
 * AdminEntityPanel.jsx
 * Generic CRUD panel for a reference entity (categories, ingredients, tags, allergens).
 * Renaming or deleting an entry is propagated to the meals that use it.
 */
import { useState } from 'react';
import { useCatalog } from '../hooks/useCatalog';
import { useMeals } from '../context/MealsContext';
import { PlusIcon, PencilIcon, TrashIcon } from '../assets/icons';
import { NUTRIENTS } from '../utils/nutrition';

export const ENTITIES = {
  categories: { label: 'Catégories', singular: 'catégorie', field: 'category' },
  ingredients: { label: 'Ingrédients', singular: 'ingrédient', field: 'ingredients' },
  tags: { label: 'Tags', singular: 'tag', field: 'tags' },
  allergens: { label: 'Allergènes', singular: 'allergène', field: 'allergens' },
};

const EMPTY_VALUES = { kcal: '', protein: '', carbs: '', fat: '' };

/* Per-100 g inputs, shown for ingredients only */
const NutrientInputs = ({ values, onChange }) =>
  NUTRIENTS.map(({ key, label, unit }) => (
    <label key={key} className="admin-nutrient">
      <span>
        {label} ({unit})
      </span>
      <input
        type="number"
        min="0"
        step="any"
        className="admin-input"
        value={values[key] ?? ''}
        onChange={(e) => onChange({ ...values, [key]: e.target.value })}
      />
    </label>
  ));

/* Empty inputs are stored as null (unknown), not 0 */
const toNumbers = (values) =>
  Object.fromEntries(
    NUTRIENTS.map(({ key }) => [
      key,
      values[key] === '' || values[key] == null ? null : Number(values[key]),
    ])
  );

const AdminEntityPanel = ({ entity, onNotice }) => {
  const { label, singular, field } = ENTITIES[entity];
  const { items, addItem, updateItem, removeItem } = useCatalog(entity);
  const { meals, updateMeal } = useMeals();
  const [newName, setNewName] = useState('');
  const [newValues, setNewValues] = useState(EMPTY_VALUES);
  const [editing, setEditing] = useState(null); // { id, name, ...nutrients }
  const hasNutrition = entity === 'ingredients';

  const isList = field !== 'category';
  const mealsUsing = (name) =>
    meals.filter((m) => (isList ? m[field]?.includes(name) : m[field] === name));

  const isTaken = (name, ignoreId) =>
    items.some((i) => i.id !== ignoreId && i.name.toLowerCase() === name.toLowerCase());

  const run = async (action, success) => {
    try {
      await action();
      onNotice(success);
    } catch (err) {
      console.error(`Admin ${entity} error:`, err);
      onNotice(`Erreur : ${err.message}`);
    }
  };

  const handleAdd = (e) => {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;
    if (isTaken(name)) {
      onNotice(`« ${name} » existe déjà.`);
      return;
    }
    const data = hasNutrition ? { name, ...toNumbers(newValues) } : { name };
    setNewName('');
    setNewValues(EMPTY_VALUES);
    run(() => addItem(data), `« ${name} » ajouté.`);
  };

  const handleSave = (e, item) => {
    e.preventDefault();
    const name = editing.name.trim();
    if (!name) return;
    if (isTaken(name, item.id)) {
      onNotice(`« ${name} » existe déjà.`);
      return;
    }
    setEditing(null);
    const renamed = name !== item.name;
    if (!renamed && !hasNutrition) return;
    run(async () => {
      await updateItem(item.id, hasNutrition ? { name, ...toNumbers(editing) } : { name });
      if (!renamed) return;
      for (const m of mealsUsing(item.name)) {
        const updates = {
          [field]: isList ? m[field].map((v) => (v === item.name ? name : v)) : name,
        };
        if (hasNutrition && m.quantities?.[item.name] != null) {
          const { [item.name]: grams, ...others } = m.quantities;
          updates.quantities = { ...others, [name]: grams };
        }
        await updateMeal(m.id, updates);
      }
    }, `« ${name} » enregistré.`);
  };

  const handleDelete = (item) => {
    const used = mealsUsing(item.name);
    if (used.length && !isList) {
      onNotice(`Impossible : « ${item.name} » est utilisée par ${used.length} repas.`);
      return;
    }
    const detail = used.length ? ` Il sera retiré de ${used.length} repas.` : '';
    if (!window.confirm(`Supprimer « ${item.name} » ?${detail}`)) return;
    run(async () => {
      await removeItem(item.id);
      for (const m of used) {
        const updates = { [field]: m[field].filter((v) => v !== item.name) };
        if (hasNutrition && m.quantities) {
          const { [item.name]: _removed, ...others } = m.quantities;
          updates.quantities = others;
        }
        await updateMeal(m.id, updates);
      }
    }, `« ${item.name} » supprimé.`);
  };

  return (
    <section className="admin-panel" aria-label={`Gestion : ${label}`}>
      <div className="admin-panel-head">
        <h2>Gestion : {label}</h2>
        <form className="admin-inline-form" onSubmit={handleAdd}>
          <input
            className="admin-input"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={`Nom : ${singular}`}
            aria-label={`Nom : ${singular}`}
          />
          {hasNutrition && <NutrientInputs values={newValues} onChange={setNewValues} />}
          <button type="submit" className="admin-btn-primary">
            <PlusIcon size={14} />
            <span>Ajouter</span>
          </button>
        </form>
      </div>

      {hasNutrition && <p className="admin-panel-hint admin-nutrient-hint">Valeurs pour 100 g.</p>}

      {items.length === 0 ? (
        <p className="admin-empty">Aucun élément pour le moment.</p>
      ) : (
        <div className="admin-meals-list">
          {items.map((item) => (
            <div key={item.id} className="admin-meal-row">
              {editing?.id === item.id ? (
                <form className="admin-inline-form" onSubmit={(e) => handleSave(e, item)}>
                  <input
                    className="admin-input"
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    onKeyDown={(e) => e.key === 'Escape' && setEditing(null)}
                    aria-label={`Nouveau nom de ${item.name}`}
                    autoFocus
                  />
                  {hasNutrition && <NutrientInputs values={editing} onChange={setEditing} />}
                  <button type="submit" className="admin-btn-primary">
                    OK
                  </button>
                </form>
              ) : (
                <>
                  <div className="admin-meal-info">
                    <strong>{item.name}</strong>
                    {hasNutrition && (
                      <span>
                        {item.kcal == null
                          ? 'Valeurs non renseignées'
                          : `${item.kcal} kcal · P ${item.protein ?? '–'} g · G ${item.carbs ?? '–'} g · L ${item.fat ?? '–'} g`}
                      </span>
                    )}
                    <span>{mealsUsing(item.name).length} repas</span>
                  </div>
                  <div className="admin-row-btns">
                    <button
                      type="button"
                      className="admin-icon-btn"
                      onClick={() => setEditing({ ...item })}
                      aria-label={`Modifier ${item.name}`}
                    >
                      <PencilIcon size={14} />
                    </button>
                    <button
                      type="button"
                      className="admin-icon-btn danger"
                      onClick={() => handleDelete(item)}
                      aria-label={`Supprimer ${item.name}`}
                    >
                      <TrashIcon size={14} />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default AdminEntityPanel;
