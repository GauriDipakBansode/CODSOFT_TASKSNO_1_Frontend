
import { Routes, Route, Navigate } from 'react-router-dom';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import About from './pages/About';
import HowToWork from './pages/HowToWork';
import Templates from './pages/Templates';
import NotFound from './pages/NotFound';
import Account from './pages/Account';
import PublicPortfolio from './pages/PublicPortfolio';
import PortfolioBuilder from './pages/PortfolioBuilder';

import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';

function GuestRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <p role="status">Checking authentication...</p>;
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : children;
}

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
      <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
      <Route path="/about" element={<About />} />
      <Route path="/how-it-works" element={<HowToWork />} />
      <Route path="/templates" element={<Templates />} />
      <Route path="/p/:slug" element={<PublicPortfolio />} />

      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/account" element={<Account />} />
        <Route path="/builder" element={<PortfolioBuilder />} />
        <Route path="/builder/:portfolioId" element={<PortfolioBuilder />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
