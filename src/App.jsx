/**
 * App.jsx
 * @author Aberrahmane (SCRUM-17, SCRUM-21, Routing & App Shell)
 * Root router connecting all Sprint 1 & Sprint 2 screens with Firebase Auth + Firestore MealsProvider.
 */
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { MealsProvider } from './context/MealsContext';
import Login from './pages/Login';
import Home from './pages/Home';
import Meals from './pages/Meals';
import CreateMeal from './pages/CreateMeal';
import EditMeal from './pages/EditMeal';
import PlanMeal from './pages/PlanMeal';
import WeeklyCalendar from './pages/WeeklyCalendar';
import Profile from './pages/Profile';
import Admin from './pages/Admin';
import Team from './pages/Team';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#F7F2EA',
          color: '#1F2420',
          fontWeight: 600,
        }}
      >
        Chargement Repito...
      </div>
    );
  }
  return user ? children : <Navigate to="/" replace />;
};

const App = () => (
  <AuthProvider>
    <MealsProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />

          <Route
            path="/home"
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }
          />

          <Route
            path="/meals"
            element={
              <ProtectedRoute>
                <Meals />
              </ProtectedRoute>
            }
          />

          <Route
            path="/meals/new"
            element={
              <ProtectedRoute>
                <CreateMeal />
              </ProtectedRoute>
            }
          />

          <Route
            path="/meals/edit/:id"
            element={
              <ProtectedRoute>
                <EditMeal />
              </ProtectedRoute>
            }
          />

          <Route
            path="/calendar"
            element={
              <ProtectedRoute>
                <WeeklyCalendar />
              </ProtectedRoute>
            }
          />

          <Route
            path="/plan"
            element={
              <ProtectedRoute>
                <PlanMeal />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <Admin />
              </ProtectedRoute>
            }
          />

          <Route
            path="/team"
            element={
              <ProtectedRoute>
                <Team />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </MealsProvider>
  </AuthProvider>
);

export default App;
