/**
 * EditMeal.jsx — Screen 05 ("05 Modifier un repas.svg")
 * @author seddik (SCRUM-9 — Modifier un repas)
 * Route: "/meals/edit/:id"
 */
import { useState, useRef, useEffect } from 'react';
import { useToast } from '../context/ToastContext';
import { useNavigate, useParams } from 'react-router-dom';
import MealFormFields from '../components/MealFormFields';
import { useMeals } from '../context/MealsContext';
import { ArrowLeftIcon, CameraIcon, StarIcon } from '../assets/icons';
import stickerPencil from '../assets/images/sticker-pencil.png';
import '../styles/MealForm.css';

const EditMeal = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { id } = useParams();
  const fileInputRef = useRef(null);
  
  const { getMealById, updateMeal } = useMeals();


  const existingMeal = getMealById(id);

  const [name, setName] = useState(existingMeal?.name || '');
  const [category, setCategory] = useState(existingMeal?.category || 'Plat');
  const [description, setDescription] = useState(existingMeal?.description || '');
  const [ingredients, setIngredients] = useState(existingMeal?.ingredients || []);
  const [calories, setCalories] = useState(existingMeal?.calories ?? '');
  const [quantities, setQuantities] = useState(existingMeal?.quantities || {});
  const [tags, setTags] = useState(existingMeal?.tags || []);
  const [allergens, setAllergens] = useState(existingMeal?.allergens || []);
  const [photo, setPhoto] = useState(existingMeal?.image || null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (existingMeal) {
      setName(existingMeal.name);
      setCategory(existingMeal.category);
      setDescription(existingMeal.description || '');
      setIngredients(existingMeal.ingredients || []);
      setCalories(existingMeal.calories ?? '');
      setQuantities(existingMeal.quantities || {});
      setTags(existingMeal.tags || []);
      setAllergens(existingMeal.allergens || []);
      setPhoto(existingMeal.image || null);
    }
  }, [existingMeal]);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Veuillez saisir le nom du repas.');
      return;
    }

    if (existingMeal) {
      updateMeal(existingMeal.id, {
        name: name.trim(),
        category,
        subtitle: existingMeal.subtitle || `${category} maison`,
        description: description.trim(),
        ingredients,
        quantities,
        tags,
        allergens,
        calories: calories === '' ? null : Number(calories),
        image: photo,
      });
    }
    toast.success(`Repas « ${name.trim()} » modifié.`);
    navigate('/meals');
  };

  return (
    <div className="meal-form-page">

      <main className="meal-form-main">
        {/* Left Orange Photo Card */}
        <section className="meal-visual-card meal-visual-card--edit">
          <div className="meal-visual-clip" aria-hidden="true">
            <div className="meal-visual-deco" />
          </div>

          <button
            type="button"
            className="btn-back-pill"
            onClick={() => navigate('/meals')}
          >
            <ArrowLeftIcon size={15} />
            <span>Retour</span>
          </button>

          <img
            src={stickerPencil}
            alt=""
            className="sticker-pencil"
            aria-hidden="true"
          />

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden-file-input"
            onChange={handlePhotoUpload}
          />

          <div className="edit-photo-stage">
            <div className="edit-photo-circle">
              {photo && <img src={photo} alt={name || 'Aperçu du repas'} />}
            </div>

            <button
              type="button"
              className="btn-change-photo"
              onClick={() => fileInputRef.current?.click()}
            >
              <CameraIcon size={16} />
              <span>Changer la photo</span>
            </button>
          </div>
        </section>

        {/* Right Edit Form Column */}
        <section className="meal-form-col">
          <div className="meal-form-header">
            <div className="edit-title-row">
              <h1 className="meal-form-title">{name || 'Modifier le repas'}</h1>
              <span className="meal-rating-badge">
                <StarIcon size={16} className="star-gold" />
                <span>{existingMeal?.rating || '4.5'}</span>
              </span>
            </div>
            <p className="meal-form-sub">
              {category} · modifié le {existingMeal?.updatedAt || '2 novembre'}
            </p>
          </div>

          <MealFormFields
            name={name}
            onNameChange={(val) => {
              setName(val);
              if (error) setError('');
            }}
            category={category}
            onCategoryChange={setCategory}
            description={description}
            onDescriptionChange={setDescription}
            ingredients={ingredients}
            onIngredientsChange={setIngredients}
            quantities={quantities}
            onQuantitiesChange={setQuantities}
            calories={calories}
            onCaloriesChange={setCalories}
            tags={tags}
            onTagsChange={setTags}
            allergens={allergens}
            onAllergensChange={setAllergens}
            onSubmit={handleSubmit}
            submitLabel="Enregistrer les modifications"
            error={error}
          />
        </section>
      </main>
    </div>
  );
};

export default EditMeal;
