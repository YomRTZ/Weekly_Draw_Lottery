
import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Loader from '../common/Loader';

const ProtectedRoute = ({ 
    requiredRoles = [], 
    redirectTo = '/login',
    children 
}) => {
    const { 
        user, 
        loading, 
        isAuthenticated, 
        hasRole,
        token 
    } = useAuth();
    const location = useLocation();

    // Show loader while checking authentication
    if (loading) {
        return <Loader fullScreen />;
    }

    // Check if user is authenticated
    if (!isAuthenticated || !user) {
        // Save the attempted location for redirect after login
        return <Navigate to={redirectTo} state={{ from: location }} replace />;
    }

    // Check if user has required roles
    if (requiredRoles.length > 0) {
        const hasRequiredRole = requiredRoles.some(role => hasRole(role));
        if (!hasRequiredRole) {
            return <Navigate to="/unauthorized" replace />;
        }
    }

    // If children are provided, render them, otherwise render Outlet
    return children ? children : <Outlet />;
};

export default ProtectedRoute;