import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/layout/Navbar';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import CreateTripPage from './pages/CreateTripPage';
import MyTripsPage from './pages/MyTripsPage';
import ItineraryBuilderPage from './pages/ItineraryBuilderPage';
import ItineraryViewPage from './pages/ItineraryViewPage';
import CitySearchPage from './pages/CitySearchPage';
import ActivitySearchPage from './pages/ActivitySearchPage';
import BudgetPage from './pages/BudgetPage';
import ChecklistPage from './pages/ChecklistPage';
import SharedItineraryPage from './pages/SharedItineraryPage';
import ProfilePage from './pages/ProfilePage';
import NotesPage from './pages/NotesPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loader"><div className="spinner" /></div>;
  return user ? children : <Navigate to="/login" />;
}

function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loader"><div className="spinner" /></div>;
  return user?.isAdmin ? children : <Navigate to="/dashboard" />;
}

export default function App() {
  const { user } = useAuth();

  return (
    <>
      {user && <Navbar />}
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <LoginPage />} />
          <Route path="/signup" element={user ? <Navigate to="/dashboard" /> : <SignupPage />} />
          <Route path="/shared/:token" element={<SharedItineraryPage />} />
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/create-trip" element={<ProtectedRoute><CreateTripPage /></ProtectedRoute>} />
          <Route path="/trips" element={<ProtectedRoute><MyTripsPage /></ProtectedRoute>} />
          <Route path="/itinerary-builder/:id" element={<ProtectedRoute><ItineraryBuilderPage /></ProtectedRoute>} />
          <Route path="/itinerary/:id" element={<ProtectedRoute><ItineraryViewPage /></ProtectedRoute>} />
          <Route path="/cities" element={<ProtectedRoute><CitySearchPage /></ProtectedRoute>} />
          <Route path="/activities" element={<ProtectedRoute><ActivitySearchPage /></ProtectedRoute>} />
          <Route path="/budget/:tripId" element={<ProtectedRoute><BudgetPage /></ProtectedRoute>} />
          <Route path="/checklist/:tripId" element={<ProtectedRoute><ChecklistPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/notes/:tripId" element={<ProtectedRoute><NotesPage /></ProtectedRoute>} />
          <Route path="/admin" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />
          <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
        </Routes>
      </main>
    </>
  );
}
