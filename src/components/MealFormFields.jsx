/**
 * MealFormFields.jsx
 * @author Fatima (SCRUM-8 Créer un repas)
 * Shared form fields (name + AI assist, category pills, description, ingredients, save CTA)
 * used by CreateMeal (SCRUM-8) and EditMeal (SCRUM-9).
 */
import { useState, useEffect } from 'react';
import { CheckIcon, PlusIcon, XIcon } from '../assets/icons';
import { useCatalog } from '../hooks/useCatalog';
import { NUTRIENTS, computeNutrition } from '../utils/nutrition';

/* Toggleable pills for a multi-choice entity */
const PillPicker = ({ label, options, selected, onChange }) => (
  <div className="meal-field-group">
    <span className="meal-field-label">{label}</span>
    <div className="category-pills-row">
      {options.map(({ id, name }) => {
        const active = selected.includes(name);
        return (
          <button
            key={id}
            type="button"
            className={`category-pill${active ? ' active' : ''}`}
            aria-pressed={active}
            onClick={() =>
              onChange(active ? selected.filter((v) => v !== name) : [...selected, name])
            }
          >
            {name}
          </button>
        );
      })}
    </div>
  </div>
);

const MealFormFields = ({
  name,
  onNameChange,
  category,
  onCategoryChange,
  description,
  onDescriptionChange,
  ingredients,
  onIngredientsChange,
  quantities,
  onQuantitiesChange,
  calories,
  onCaloriesChange,
  tags,
  onTagsChange,
  allergens,
  onAllergensChange,
  onSubmit,
  submitLabel,
  error,
}) => {
  const [addingIng, setAddingIng] = useState(false);
  const [newIng, setNewIng] = useState('');
  const [newGrams, setNewGrams] = useState('');
  const { items: categories, loaded: categoriesLoaded } = useCatalog('categories');
  const { items: knownIngredients } = useCatalog('ingredients');
  const { items: tagOptions } = useCatalog('tags');
  const { items: allergenOptions } = useCatalog('allergens');

  useEffect(() => {
    if (categoriesLoaded && categories.length && !categories.some((c) => c.name === category)) {
      onCategoryChange(categories[0].name);
    }
  }, [categoriesLoaded, categories, category, onCategoryChange]);

  const nutrition = computeNutrition(ingredients, quantities, knownIngredients);
  const isComplete = nutrition && nutrition.missing.length === 0;

  const handleRemoveIng = (idx) => {
    const { [ingredients[idx]]: _removed, ...others } = quantities;
    onQuantitiesChange(others);
    onIngredientsChange(ingredients.filter((_, i) => i !== idx));
  };

  const handleAddIngSubmit = (e) => {
    e.preventDefault();
    const typed = newIng.trim();
    if (typed) {
      // reuse the catalog spelling so the values are found
      const name =
        knownIngredients.find((i) => i.name.toLowerCase() === typed.toLowerCase())?.name || typed;
      if (!ingredients.includes(name)) onIngredientsChange([...ingredients, name]);
      if (newGrams !== '') onQuantitiesChange({ ...quantities, [name]: Number(newGrams) });
      setNewIng('');
      setNewGrams('');
    }
    setAddingIng(false);
  };

  return (
    <form className="meal-form-fields" onSubmit={onSubmit}>
      {/* Name + AI Helper Button */}
      <div className="meal-field-group">
        <label className="meal-field-label" htmlFor="meal-name">
          Nom du repas
        </label>
        <div className="name-ai-row">
          <div className="name-input-wrap">
            <input
              id="meal-name"
              type="text"
              className={`meal-input${error ? ' error' : ''}`}
              placeholder="Ex : Chakhchoukha"
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
            />
          </div>
        </div>
        {error && <span className="meal-field-error">{error}</span>}
      </div>

      {/* Category Selector */}
      <div className="meal-field-group">
        <span className="meal-field-label">Catégorie (choisissez-en une)</span>
        <div className="category-pills-row">
          {categories.map(({ id, name: cat }) => (
            <button
              key={id}
              type="button"
              className={`category-pill${category === cat ? ' active' : ''}`}
              onClick={() => onCategoryChange(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Description */}
      <div className="meal-field-group">
        <label className="meal-field-label" htmlFor="meal-desc">
          Description
        </label>
        <textarea
          id="meal-desc"
          rows={3}
          className="meal-textarea"
          placeholder="Décrivez votre recette..."
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
        />
      </div>

      {/* Ingredients */}
      <div className="meal-field-group">
        <span className="meal-field-label">Ingrédients</span>
        <div className="ingredients-wrap">
          {ingredients.map((ing, idx) => (
            <span key={`${ing}-${idx}`} className="ingredient-chip">
              <span>{ing}</span>
              <input
                type="number"
                min="0"
                step="any"
                className="ingredient-grams"
                value={quantities[ing] ?? ''}
                onChange={(e) =>
                  onQuantitiesChange({ ...quantities, [ing]: e.target.value })
                }
                onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
                aria-label={`Poids de ${ing} en grammes`}
                placeholder="0"
              />
              <span>g</span>
              <button
                type="button"
                className="ingredient-remove"
                onClick={() => handleRemoveIng(idx)}
                aria-label={`Retirer ${ing}`}
              >
                <XIcon size={12} />
              </button>
            </span>
          ))}

          {addingIng ? (
            <span className="ingredient-add-inline">
              <input
                type="text"
                value={newIng}
                onChange={(e) => setNewIng(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddIngSubmit(e);
                  if (e.key === 'Escape') setAddingIng(false);
                }}
                placeholder="Ingrédient..."
                list="known-ingredients"
                autoFocus
              />
              <input
                type="number"
                min="0"
                step="any"
                className="ingredient-grams"
                value={newGrams}
                onChange={(e) => setNewGrams(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddIngSubmit(e);
                  if (e.key === 'Escape') setAddingIng(false);
                }}
                placeholder="Poids"
                aria-label="Poids en grammes"
              />
              <span>g</span>
              <button type="button" onClick={handleAddIngSubmit}>
                OK
              </button>
            </span>
          ) : (
            <button
              type="button"
              className="btn-add-ingredient"
              onClick={() => setAddingIng(true)}
            >
              <PlusIcon size={13} />
              <span>Ajouter</span>
            </button>
          )}
        </div>
      </div>

      <datalist id="known-ingredients">
        {knownIngredients.map((i) => (
          <option key={i.id} value={i.name} />
        ))}
      </datalist>

      <PillPicker label="Tags" options={tagOptions} selected={tags} onChange={onTagsChange} />
      <PillPicker
        label="Allergènes"
        options={allergenOptions}
        selected={allergens}
        onChange={onAllergensChange}
      />

      {/* Nutrition totals computed from the ingredient weights */}
      {nutrition && (
        <div className="meal-field-group">
          <span className="meal-field-label">Total du plat</span>
          <div className="nutrition-totals">
            {NUTRIENTS.map(({ key, label, unit }) => (
              <div key={key} className="nutrition-total">
                <strong>
                  {nutrition[key]} {unit}
                </strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      {nutrition && !isComplete && (
        <span className="meal-field-error">
          Total partiel : poids ou valeurs manquants pour {nutrition.missing.join(', ')}.
        </span>
      )}

      {/* Manual calories, used when the total cannot be fully computed */}
      {!isComplete && <div className="meal-field-group">
        <label className="meal-field-label" htmlFor="meal-calories">
          Calories (kcal)
        </label>
        <input
          id="meal-calories"
          type="number"
          min="0"
          step="1"
          inputMode="numeric"
          className="meal-input"
          placeholder="Ex : 450"
          value={calories}
          onChange={(e) => onCaloriesChange(e.target.value)}
        />
      </div>}

      {/* Save Pill CTA */}
      <button type="submit" className="btn-save-meal">
        <span>{submitLabel}</span>
        <span className="btn-save-circle" aria-hidden="true">
          <CheckIcon size={15} />
        </span>
      </button>
    </form>
  );
};

export default MealFormFields;
