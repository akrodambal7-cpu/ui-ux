/**
 * App.jsx — Root Router + Session Expiration Watcher + ErrorBoundary + Role Guards (TP5)
 */
import { useEffect, useRef } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider, useToast } from './context/ToastContext';
import { AuthProvider, useAuth, isTokenExpired } from './context/AuthContext';
import { MealsProvider } from './context/MealsContext';
import ErrorBoundary from './components/ErrorBoundary';

import Landing from './pages/Landing';
import Login from './pages/Login';
import SharedMenu from './pages/SharedMenu';
import ErrorPage from './pages/ErrorPage';

import Home from './pages/Home';
import Meals from './pages/Meals';
import CreateMeal from './pages/CreateMeal';
import EditMeal from './pages/EditMeal';
import PlanMeal from './pages/PlanMeal';
import WeeklyCalendar from './pages/WeeklyCalendar';
import RandomMode from './pages/RandomMode';
import History from './pages/History';
import ShoppingList from './pages/ShoppingList';
import Profile from './pages/Profile';
import Team from './pages/Team';

import Admin from './pages/Admin';
import AdminActivityLog from './pages/AdminActivityLog';

const PUBLIC_PATHS = ['/', '/login', '/share', '/403', '/500'];

const isPublicPath = (pathname) =>
  PUBLIC_PATHS.includes(pathname) || pathname.startsWith('/share/');

const SessionWatcher = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const toast = useToast();
  const handlingRef = useRef(false);

  useEffect(() => {
    if (isPublicPath(location.pathname)) return;
    if (user && isTokenExpired() && !handlingRef.current) {
      handlingRef.current = true;
      logout().finally(() => {
        toast.warning('Votre session a expiré');
        navigate('/login?expired=1', { replace: true, state: { expired: true } });
        handlingRef.current = false;
      });
    }
  }, [location.pathname, user, logout, toast, navigate]);

  return null;
};

const LoadingScreen = () => (
  <div
    style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--color-bg)',
      color: 'var(--color-ink)',
      fontWeight: 600,
    }}
  >
    Chargement Repito...
  </div>
);

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  return user ? children : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }) => {
  const { user, isAdmin, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <ErrorPage code="403" />;
  return children;
};

const App = () => (
  <ErrorBoundary>
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <MealsProvider>
            <BrowserRouter>
              <SessionWatcher />
              <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/share" element={<SharedMenu />} />
                <Route path="/share/:shareId" element={<SharedMenu />} />
                <Route path="/403" element={<ErrorPage code="403" />} />
                <Route path="/500" element={<ErrorPage code="500" />} />

                <Route
                  path="/home"
                  element={
                    <ProtectedRoute>
                      <Home />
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
                  path="/random"
                  element={
                    <ProtectedRoute>
                      <RandomMode />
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
                  path="/plan"
                  element={
                    <ProtectedRoute>
                      <PlanMeal />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/history"
                  element={
                    <ProtectedRoute>
                      <History />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/shopping-list"
                  element={
                    <ProtectedRoute>
                      <ShoppingList />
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
                    <AdminRoute>
                      <Admin section="dashboard" />
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/users"
                  element={
                    <AdminRoute>
                      <Admin section="users" />
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/meals"
                  element={
                    <AdminRoute>
                      <Admin section="meals" />
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/categories"
                  element={
                    <AdminRoute>
                      <Admin section="categories" />
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/ingredients"
                  element={
                    <AdminRoute>
                      <Admin section="ingredients" />
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/tags"
                  element={
                    <AdminRoute>
                      <Admin section="tags" />
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/allergens"
                  element={
                    <AdminRoute>
                      <Admin section="allergens" />
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/activity"
                  element={
                    <AdminRoute>
                      <AdminActivityLog />
                    </AdminRoute>
                  }
                />

                <Route path="*" element={<ErrorPage code="404" />} />
              </Routes>
            </BrowserRouter>
          </MealsProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  </ErrorBoundary>
);

export default App;
