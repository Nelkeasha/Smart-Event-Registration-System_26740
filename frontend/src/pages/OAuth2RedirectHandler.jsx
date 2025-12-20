import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const OAuth2RedirectHandler = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { refreshAuth } = useAuth();

    useEffect(() => {
        const token = searchParams.get('token');
        if (token) {
            localStorage.setItem('token', token);
            
            // Refresh auth state to get user info
            refreshAuth().then(() => {
                // Wait a bit for localStorage to be updated
                setTimeout(() => {
                    // Get role from localStorage (should be set by refreshAuth)
                    const role = localStorage.getItem('role');
                    let dashboardPath = '/dashboard/attendee'; // default
                    
                    if (role === 'EVENT_ORGANIZER') dashboardPath = '/dashboard/organizer';
                    else if (role === 'ORG_ADMIN') dashboardPath = '/dashboard/org-admin';
                    else if (role === 'SYSTEM_ADMIN') dashboardPath = '/dashboard/admin';
                    else if (role === 'SCANNER_OPERATOR') dashboardPath = '/dashboard/scanner';
                    
                    navigate(dashboardPath);
                }, 100);
            }).catch((err) => {
                console.error('OAuth refresh failed:', err);
                // If refresh fails, try to get role from token or default to attendee
                const role = localStorage.getItem('role');
                let dashboardPath = '/dashboard/attendee';
                
                if (role === 'EVENT_ORGANIZER') dashboardPath = '/dashboard/organizer';
                else if (role === 'ORG_ADMIN') dashboardPath = '/dashboard/org-admin';
                else if (role === 'SYSTEM_ADMIN') dashboardPath = '/dashboard/admin';
                else if (role === 'SCANNER_OPERATOR') dashboardPath = '/dashboard/scanner';
                
                navigate(dashboardPath);
            });
        } else {
            navigate('/login?error=oauth2_failed');
        }
    }, [searchParams, navigate, refreshAuth]);

    return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="text-muted-foreground">Redirecting...</p>
            </div>
        </div>
    );
};

export default OAuth2RedirectHandler;
