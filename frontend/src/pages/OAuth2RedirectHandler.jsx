import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

const OAuth2RedirectHandler = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    useEffect(() => {
        const token = searchParams.get('token');
        if (token) {
            localStorage.setItem('token', token);
            // Decode token to get role is ideal, but for now redirect which fetches profile
            // Or assume token is valid and dashboard will fetch /me or similar?
            // Existing app uses dashboard which relies on useQuery /api/events
            // But we might need to refresh auth state if using context.
            // Assuming simple reload or navigation works if token in localStorage.
            navigate('/dashboard');
        } else {
            navigate('/login?error=oauth2_failed');
        }
    }, [searchParams, navigate]);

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
