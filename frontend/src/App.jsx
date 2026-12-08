import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';
import './App.css';

const AgentPanel = lazy(() => import('./pages/AgentPanel'));
const AdminPanel = lazy(() => import('./pages/AdminPanel'));

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NavBar />
        <main className="container">
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route
              path="/book"
              element={<ProtectedRoute role="customer"><BookParcelPage /></ProtectedRoute>}
            />
            <Route
              path="/my-parcels"
              element={<ProtectedRoute role="customer"><MyParcelsPage /></ProtectedRoute>}
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute role="admin">
                  <Suspense fallback={<div className="panel">Loading admin tools...</div>}>
                    <AdminPanel />
                  </Suspense>
                </ProtectedRoute>
              }
            />
            <Route
              path="/agent"
              element={
                <ProtectedRoute role="agent">
                  <Suspense fallback={<div className="panel">Loading agent tools...</div>}>
                    <AgentPanel />
                  </Suspense>
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}
