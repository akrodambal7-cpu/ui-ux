/**
 * CreateMeal.jsx — Screen 04 ("04 Ajouter un repas.svg")
 * @author Fatima (SCRUM-8 — Créer un repas)
 * Route: "/meals/new"
 */
import { useState, useRef } from 'react';
import { useToast } from '../context/ToastContext';
import { useNavigate } from 'react-router-dom';
import MealFormFields from '../components/MealFormFields';
import { useMeals } from '../context/MealsContext';
import { ArrowLeftIcon, CameraIcon } from '../assets/icons';
import stickerCamera from '../assets/images/sticker-camera.png';
import stickerPlus from '../assets/images/sticker-plus.png';
import '../styles/MealForm.css';

const CreateMeal = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const fileInputRef = useRef(null);
  
  const { addMeal } = useMeals();


  const [name, setName] = useState('');
  const [category, setCategory] = useState('Plat');
  const [description, setDescription] = useState('');
  const [ingredients, setIngredients] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [calories, setCalories] = useState('');
  const [tags, setTags] = useState([]);
  const [allergens, setAllergens] = useState([]);
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState('');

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

    addMeal({
      name: name.trim(),
      category,
      subtitle: `${category} maison`,
      description: description.trim(),
      ingredients,
      quantities,
      tags,
      allergens,
      calories: calories === '' ? null : Number(calories),
      image: photo,
    });
    toast.success(`Repas « ${name.trim()} » ajouté.`);
    navigate('/meals');
  };

  return (
    <div className="meal-form-page">

      <main className="meal-form-main">
        {/* Left Peach Upload Card */}
        <section className="meal-visual-card meal-visual-card--create">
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
            src={stickerCamera}
            alt=""
            className="sticker-camera"
            aria-hidden="true"
          />

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden-file-input"
            onChange={handlePhotoUpload}
          />

          {photo ? (
            <div className="edit-photo-stage">
              <div className="edit-photo-circle">
                <img src={photo} alt={name || 'Aperçu du repas'} />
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
          ) : (
            <button
              type="button"
              className="upload-dropzone"
              onClick={() => fileInputRef.current?.click()}
            >
              <span className="upload-camera-circle">
                <CameraIcon size={22} />
              </span>
              <span className="upload-title">Ajouter une photo</span>
              <span className="upload-hint">JPEG ou PNG · 5 Mo max</span>
            </button>
          )}
        </section>

        {/* Right Form Column */}
        <section className="meal-form-col">
          <div className="meal-form-header">
            <h1 className="meal-form-title">
              Ajouter un <span>repas</span>
            </h1>
            <img
              src={stickerPlus}
              alt=""
              className="form-plus-sticker"
              aria-hidden="true"
            />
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
            submitLabel="Enregistrer le repas"
            error={error}
          />
        </section>
      </main>
    </div>
  );
};

export default CreateMeal;
