import React, { createContext, useState, useContext, useEffect } from 'react';
import AuthService from '../services/auth.service.js';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [error, setError] = useState(null);
    const [token, setToken] = useState(null);

    useEffect(() => {
        const initializeAuth = async () => {
            try {
                const storedToken = localStorage.getItem('authToken');
                if (storedToken) {
                    setToken(storedToken);
                    const userData = AuthService.getCurrentUser();
                    if (userData) {
                        setUser(userData);
                        setIsAuthenticated(true);
                    } else {
                        const response = await AuthService.getProfile();
                        if (response.success) {
                            setUser(response.user);
                            setIsAuthenticated(true);
                        } else {
                            await logout();
                        }
                    }
                }
            } catch (error) {
                console.error('Auth initialization error:', error);
            } finally {
                setLoading(false);
            }
        };

        initializeAuth();
    }, []);

    // Helper function to check user roles
    const hasRole = (role) => {
        if (!user) return false;
        
        // Handle array of roles
        if (Array.isArray(role)) {
            return role.some(r => user.role === r);
        }
        
        // Handle single role
        return user.role === role;
    };

    // Helper function to check if user has any of the required permissions
    const hasPermission = (permission) => {
        if (!user) return false;
        
        // If user is Admin, grant all permissions
        if (user.role === 'Admin' || user.role === 'SuperAdmin') {
            return true;
        }
        
        // Check user permissions (if you have a permissions system)
        if (user.permissions) {
            if (Array.isArray(permission)) {
                return permission.some(p => user.permissions.includes(p));
            }
            return user.permissions.includes(permission);
        }
        
        return false;
    };

    const sendOtp = async (email) => {
        setError(null);
        try {
            const response = await AuthService.sendOtp(email);
            if (!response.success) {
                setError(response.message);
            }
            return response;
        } catch (error) {
            setError(error.message);
            return { success: false, message: error.message };
        }
    };

    const verifyOtp = async (email, otp) => {
        setError(null);
        try {
            const response = await AuthService.verifyOtp(email, otp);
            if (response.success) {
                setUser(response.user);
                setIsAuthenticated(true);
                setToken(response.token);
                return response;
            } else {
                setError(response.message);
                return response;
            }
        } catch (error) {
            setError(error.message);
            return { success: false, message: error.message };
        }
    };

    const resendOtp = async (email) => {
        setError(null);
        try {
            const response = await AuthService.resendOtp(email);
            if (!response.success) {
                setError(response.message);
            }
            return response;
        } catch (error) {
            setError(error.message);
            return { success: false, message: error.message };
        }
    };

    const logout = async () => {
        setError(null);
        try {
            await AuthService.logout();
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            setUser(null);
            setIsAuthenticated(false);
            setToken(null);
        }
    };

    const refreshToken = async () => {
        setError(null);
        try {
            const response = await AuthService.refreshToken();
            if (response.success) {
                setToken(response.token);
                return response;
            }
            return response;
        } catch (error) {
            setError(error.message);
            return { success: false, message: error.message };
        }
    };

    const updateProfile = async (userData) => {
        setError(null);
        try {
            const response = await AuthService.updateProfile(userData);
            if (response.success) {
                setUser(response.user);
            } else {
                setError(response.message);
            }
            return response;
        } catch (error) {
            setError(error.message);
            return { success: false, message: error.message };
        }
    };

    // Sync the wallet balance stored in the user object without a full profile re-fetch
    const updateWalletBalance = (newBalance) => {
        setUser((prev) => prev ? { ...prev, walletBalance: newBalance } : prev);
    };

    const value = {
        user,
        token,
        loading,
        isAuthenticated,
        error,
        hasRole,
        hasPermission,
        sendOtp,
        verifyOtp,
        resendOtp,
        logout,
        refreshToken,
        updateProfile,
        updateWalletBalance,
        setError,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;