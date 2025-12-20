import { useState, useEffect, useCallback } from 'react';
import authService from '../services/authService';
import { AuthContext } from './AuthContextValue';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);

    const logout = useCallback(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        localStorage.removeItem('email');
        localStorage.removeItem('userId');
        localStorage.removeItem('is2FAEnabled');
        setToken(null);
        setUser(null);
        setIsAuthenticated(false);
    }, []);

    useEffect(() => {
        const initAuth = async () => {
            const storedToken = localStorage.getItem('token');
            const storedEmail = localStorage.getItem('email');
            
            if (storedToken) {
                setToken(storedToken);
                try {
                    const userData = await authService.getCurrentUser();
                    
                    // Debug: Log the full response
                    console.log('AuthContext initAuth - Full userData response:', userData);
                    
                    // Check if userData is valid
                    if (!userData) {
                        console.error('AuthContext initAuth - userData is null or undefined');
                        throw new Error('User data not found');
                    }
                    
                    // Verify that the user data matches the stored email (security check)
                    if (storedEmail && userData.email && userData.email !== storedEmail) {
                        console.warn('User email mismatch! Stored:', storedEmail, 'Received:', userData.email);
                        // Don't logout, but log the warning - might be legitimate if user changed email
                    }
                    
                    // Handle role - it might be a string or an enum object
                    let userRole = userData.role;
                    if (typeof userData.role === 'object' && userData.role !== null) {
                        userRole = userData.role.name || userData.role;
                    }
                    // Ensure role is a string, fallback to stored role or default
                    const finalRole = userRole || localStorage.getItem('role') || 'ATTENDEE';
                    
                    console.log('AuthContext initAuth - User:', userData.email, 'Role:', finalRole, 'ID:', userData.id);
                    
                    // Verify user ID matches if stored
                    const storedUserId = localStorage.getItem('userId');
                    if (storedUserId && String(userData.id) !== storedUserId) {
                        console.error('User ID mismatch! Stored:', storedUserId, 'Received:', userData.id);
                        console.error('This might indicate a token issue. Clearing auth data.');
                        logout();
                        return;
                    }
                    
                    setUser({
                        id: userData.id,
                        role: finalRole,
                        email: userData.email,
                        firstName: userData.firstName,
                        lastName: userData.lastName,
                        is2FAEnabled: userData.twoFactorEnabled,
                        organizer: userData.organizer
                    });
                    localStorage.setItem('role', finalRole);
                    localStorage.setItem('email', userData.email);
                    localStorage.setItem('userId', String(userData.id));
                    localStorage.setItem('is2FAEnabled', String(userData.twoFactorEnabled));
                    setIsAuthenticated(true);
                } catch (err) {
                    console.error("Failed to fetch user details", err);
                    console.error("Error details:", {
                        message: err.message,
                        response: err.response?.data,
                        status: err.response?.status,
                        token: storedToken ? 'present' : 'missing'
                    });
                    // Clear potentially invalid token
                    logout();
                }
            } else {
                // No token, ensure we're logged out
                setLoading(false);
            }
            setLoading(false);
        };
        initAuth();
    }, [logout]);

    const login = async (email, password) => {
        try {
            const response = await authService.login(email, password);
            const { token, role, twoFactorEnabled } = response;

            if (twoFactorEnabled === true && !token) {
                return { twoFactorRequired: true };
            }

            // Store the role from login response immediately
            const loginRole = role; // This is already a string from backend
            localStorage.setItem('token', token);
            localStorage.setItem('role', loginRole);
            localStorage.setItem('email', email);
            localStorage.setItem('is2FAEnabled', 'false');

            setToken(token);
            // Fetch full user details after login
            const userData = await authService.getCurrentUser();
            
            // Verify email matches
            if (userData.email !== email) {
                console.error('Email mismatch after login! Expected:', email, 'Received:', userData.email);
                throw new Error('User data mismatch after login');
            }
            
            // Handle role - it might be a string or an enum object
            let userRole = userData.role;
            if (typeof userData.role === 'object' && userData.role !== null) {
                userRole = userData.role.name || userData.role;
            }
            // Prefer the role from login response (it's guaranteed to be correct)
            const finalRole = loginRole || userRole || 'ATTENDEE';
            
            setUser({
                id: userData.id,
                role: finalRole,
                email: userData.email,
                firstName: userData.firstName,
                lastName: userData.lastName,
                is2FAEnabled: userData.twoFactorEnabled,
                organizer: userData.organizer
            });
            localStorage.setItem('role', finalRole); // Update with final role
            localStorage.setItem('email', userData.email);
            localStorage.setItem('userId', String(userData.id));
            setIsAuthenticated(true);
            console.log('AuthContext login - User:', userData.email, 'ID:', userData.id, 'Final role:', finalRole, 'Login role:', loginRole, 'UserData role:', userData.role);
            return { success: true, role: finalRole };
        } catch (error) {
            console.error("Login failed", error);
            throw error;
        }
    };

    const updateTwoFactorStatus = (status) => {
        localStorage.setItem('is2FAEnabled', String(status));
        setUser(prev => ({ ...prev, is2FAEnabled: status }));
    };

    const refreshAuth = useCallback(async () => {
        const storedToken = localStorage.getItem('token');
        const storedEmail = localStorage.getItem('email');
        
        if (storedToken) {
            setToken(storedToken);
            try {
                const userData = await authService.getCurrentUser();
                
                // Debug: Log the full response
                console.log('AuthContext refreshAuth - Full userData response:', userData);
                
                // Check if userData is valid
                if (!userData) {
                    console.error('AuthContext refreshAuth - userData is null or undefined');
                    throw new Error('User data not found');
                }
                
                // Verify that the user data matches the stored email (security check)
                if (storedEmail && userData.email && userData.email !== storedEmail) {
                    console.warn('User email mismatch on refresh! Stored:', storedEmail, 'Received:', userData.email);
                }
                
                // Handle role - it might be a string or an enum object
                let userRole = userData.role;
                if (typeof userData.role === 'object' && userData.role !== null) {
                    userRole = userData.role.name || userData.role;
                }
                // Ensure role is a string
                const finalRole = userRole || localStorage.getItem('role') || 'ATTENDEE';
                
                console.log('AuthContext refreshAuth - User:', userData.email, 'Role:', finalRole, 'ID:', userData.id);
                
                // Verify user ID matches if stored
                const storedUserId = localStorage.getItem('userId');
                if (storedUserId && String(userData.id) !== storedUserId) {
                    console.error('User ID mismatch on refresh! Stored:', storedUserId, 'Received:', userData.id);
                    console.error('This might indicate a token issue. Clearing auth data.');
                    logout();
                    throw new Error('User ID mismatch');
                }
                
                setUser({
                    id: userData.id,
                    role: finalRole,
                    email: userData.email,
                    firstName: userData.firstName,
                    lastName: userData.lastName,
                    is2FAEnabled: userData.twoFactorEnabled,
                    organizer: userData.organizer
                });
                localStorage.setItem('role', finalRole);
                localStorage.setItem('email', userData.email);
                localStorage.setItem('userId', String(userData.id));
                localStorage.setItem('is2FAEnabled', String(userData.twoFactorEnabled));
                setIsAuthenticated(true);
                return { success: true, role: finalRole };
            } catch (err) {
                console.error("Failed to refresh auth", err);
                console.error("Error details:", {
                    message: err.message,
                    response: err.response?.data,
                    status: err.response?.status,
                    token: storedToken ? 'present' : 'missing'
                });
                logout();
                throw err;
            }
        } else {
            throw new Error('No token found');
        }
    }, [logout]);

    return (
        <AuthContext.Provider value={{ user, token, isAuthenticated, loading, login, logout, updateTwoFactorStatus, refreshAuth }}>
            {children}
        </AuthContext.Provider>
    );
};
