import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

/**
 * A wrapper component that checks if a user is authenticated.
 * If yes, it renders the protected children.
 * If not, it redirects the browser to the `/signin` page, saving the origin location.
 */
export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-brutal-white flex items-center justify-center">
        <div className="font-heading font-black text-2xl uppercase tracking-widest animate-pulse border-4 border-black p-6 bg-white shadow-brutal">
          VERIFYING SESSION... ⏳
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect to login page but save the current location they were trying to access
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  return children;
}
