import { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initAuth = async () => {
            const storedToken = localStorage.getItem('token');
            if (storedToken) {
                setToken(storedToken);
                // Fetch fresh user details
                try {
                    // We need to set the default header for this request manually or rely on interceptor
                    // Since we haven't set up global interceptor yet in this snippet, let's add header
                    const res = await axios.get('/api/auth/me', {
                        headers: { Authorization: `Bearer ${storedToken}` }
                    });
                    const userData = res.data;
                    setUser({
                        role: userData.role,
                        email: userData.email,
                        is2FAEnabled: userData.twoFactorEnabled
                    });
                    // Sync local storage just in case for other parts
                    localStorage.setItem('role', userData.role);
                    localStorage.setItem('email', userData.email);
                    localStorage.setItem('is2FAEnabled', String(userData.twoFactorEnabled));

                    setIsAuthenticated(true);
                } catch (err) {
                    console.error("Failed to fetch user details", err);
                    // Token might be invalid
                    logout();
                }
            }
            setLoading(false);
        };
        initAuth();
    }, []);

    const login = async (email, password) => {
        try {
            const response = await axios.post('/api/auth/login', { email, password });
            const { token, role, twoFactorEnabled } = response.data;

            if (twoFactorEnabled === true && !token) {
                // This means 2FA is required content 
                return { twoFactorRequired: true };
            }

            // If token is present, it means either 2FA is off OR 2FA was verified (logic in component)
            // But wait, login endpoint only returns token if 2fa is OFF.
            // If 2FA is ON, it returns { twoFactorRequired: true }.
            // The 2FA verification happens in the 2nd step /verify2FALogin
            // So here we only handle the "off" case or "init".

            // Wait, standard login success (2FA off):
            localStorage.setItem('token', token);
            localStorage.setItem('role', role);
            localStorage.setItem('email', email);
            localStorage.setItem('is2FAEnabled', 'false'); // If login succeeded directly, 2FA must be off? Not necessarily if we want to toggle it later. 
            // Actually, the login response doesn't say if 2FA is enabled if it returns a token? 
            // In AuthService.java:
            // if (person.isTwoFactorEnabled()) return check...
            // else return new AuthResponse(token, role, false);
            // So if we get a token here, twoFactorEnabled is FALSE.

            setToken(token);
            setUser({ role, email, is2FAEnabled: false });
            setIsAuthenticated(true);
            return { success: true };
        } catch (error) {
            console.error("Login failed", error);
            throw error;
        }
    };

    // We need a helper to update local user state when 2FA is enabled
    const updateTwoFactorStatus = (status) => {
        localStorage.setItem('is2FAEnabled', String(status));
        setUser(prev => ({ ...prev, is2FAEnabled: status }));
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        localStorage.removeItem('email');
        setToken(null);
        setUser(null);
        setIsAuthenticated(false);
    };

    return (
        <AuthContext.Provider value={{ user, token, isAuthenticated, loading, login, logout, updateTwoFactorStatus }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
