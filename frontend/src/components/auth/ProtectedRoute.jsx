import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, isAuthenticated, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return <div className="flex justify-center items-center h-screen">Loading...</div>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Role check
    if (allowedRoles && !allowedRoles.includes(user?.role)) {
        // Redirect to their appropriate dashboard based on role
        const getDashboardPath = (role) => {
            switch (role) {
                case 'ATTENDEE': return '/dashboard/attendee';
                case 'EVENT_ORGANIZER': return '/dashboard/organizer';
                case 'ORG_ADMIN': return '/dashboard/org-admin';
                case 'SYSTEM_ADMIN': return '/dashboard/admin';
                case 'SCANNER_OPERATOR': return '/dashboard/scanner';
                default: return '/dashboard/attendee';
            }
        };
        
        return <Navigate to={getDashboardPath(user?.role)} replace />;
    }

    return children;
};

export default ProtectedRoute;
