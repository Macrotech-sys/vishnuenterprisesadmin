import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminLayout } from './components/AdminLayout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Brands } from './pages/Brands';
import { Products } from './pages/Products';
import { Banners } from './pages/Banners';
import { Shops } from './pages/Shops';
import { FooterSettingsPage } from './pages/FooterSettings';
import { CardDesignsPage } from './pages/CardDesigns';
import { Enquiries } from './pages/Enquiries';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            {/* Public Admin Login Route */}
            <Route path="/login" element={<Login />} />

            {/* Protected Admin Routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="brands" element={<Brands />} />
              <Route path="products" element={<Products />} />
              <Route path="banners" element={<Banners />} />
              <Route path="shops" element={<Shops />} />
              <Route path="footer-settings" element={<FooterSettingsPage />} />
              <Route path="card-designs" element={<CardDesignsPage />} />
              <Route path="enquiries" element={<Enquiries />} />
            </Route>

            {/* Catch-all redirect */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
