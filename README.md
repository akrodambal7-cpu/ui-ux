# Repito – Meal Planning App

A React + Vite web application implementing all 8 **Repito** Figma screens with shared state and client-side routing.

## Screens & Routes

| Route | Design Screen | Description |
|---|---|---|
| `/` | `01 Connexion` | Split hero + login form with validation |
| `/home` | `02 Accueil` | Dashboard, AI search bar, today's menu, shortcuts, AI ideas |
| `/meals` | `03 Mes repas` + `06 Supprimer` | Searchable & filterable meal catalog + delete confirmation modal |
| `/meals/new` | `04 Ajouter un repas` | Photo upload, AI auto-fill, category & ingredient chips |
| `/meals/edit/:id` | `05 Modifier un repas` | Edit existing meal photo, category, description & ingredients |
| `/plan` | `07 Planifier un repas` | Weekly meal scheduler with day/moment picker & weekly overview |
| `/team` | `08 Équipe du projet` | Scrum roles (`SCRUM-34`, `SCRUM-35`) & Sprint 1 stories |

## Folder structure

```
meal-planning/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── context/
    │   └── MealsContext.jsx       # Shared catalog & weekly schedule state
    ├── pages/
    │   ├── Login.jsx
    │   ├── Home.jsx
    │   ├── Meals.jsx
    │   ├── MealForm.jsx
    │   ├── PlanMeal.jsx
    │   └── Team.jsx
    ├── components/
    │   ├── Button.jsx
    │   ├── Input.jsx
    │   ├── Card.jsx
    │   ├── Navbar.jsx
    │   └── DeleteMealModal.jsx
    ├── assets/
    │   ├── RepitoLogo.jsx
    │   ├── icons.jsx
    │   └── images/
    └── styles/
        ├── variables.css
        ├── global.css
        ├── Login.css
        ├── Home.css
        ├── Meals.css
        ├── MealForm.css
        ├── DeleteMealModal.css
        ├── PlanMeal.css
        ├── Team.css
        └── Navbar.css
```

## Run locally

```bash
npm install
npm run dev
```
