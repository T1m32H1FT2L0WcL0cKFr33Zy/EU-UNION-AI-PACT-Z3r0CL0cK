
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

interface RouteGuardProps {
  authRequired?: boolean;
}

/**
 * Route-Guard-Komponente zur Steuerung des Zugriffs auf Routen
 * @param authRequired Wenn true, leitet auf /auth weiter, wenn nicht angemeldet
 *                    Wenn false, leitet auf / weiter, wenn angemeldet
 */
const RouteGuard: React.FC<RouteGuardProps> = ({ authRequired = true }) => {
  const { user, loading } = useAuth();

  // Während Auth-Status geladen wird, zeigen wir nichts an
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  // Wenn Authentifizierung erforderlich ist und kein User vorhanden ist
  if (authRequired && !user) {
    return <Navigate to="/auth" replace />;
  }

  // Wenn Authentifizierung NICHT erforderlich ist und User vorhanden ist (z.B. Auth-Seite)
  if (!authRequired && user) {
    return <Navigate to="/" replace />;
  }

  // Wenn Bedingungen erfüllt sind, zeige Kinderkomponenten
  return <Outlet />;
};

export default RouteGuard;
