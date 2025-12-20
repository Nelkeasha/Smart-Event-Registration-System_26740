import { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import authService from '../services/authService';
import { Calendar } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../components/ui/card';

const Login = () => {
    const [searchParams] = useSearchParams();
    const [email, setEmail] = useState(searchParams.get('email') || '');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // 2FA State
    const [show2FA, setShow2FA] = useState(searchParams.get('twoFactorRequired') === 'true');
    const [otp, setOtp] = useState('');

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            const result = await login(email, password);
            // result structure depends on AuthContext, assuming it returns object
            if (result.success) {
                // Check if there's a redirect parameter (e.g., from event registration)
                const redirectTo = searchParams.get('redirect');
                
                if (redirectTo) {
                    // Redirect back to where they came from (e.g., event page)
                    navigate(redirectTo);
                } else {
                    // Redirect to appropriate dashboard based on role
                    const role = result.role || localStorage.getItem('role');
                    let dashboardPath = '/dashboard/attendee'; // default
                    
                    if (role === 'EVENT_ORGANIZER') dashboardPath = '/dashboard/organizer';
                    else if (role === 'ORG_ADMIN') dashboardPath = '/dashboard/org-admin';
                    else if (role === 'SYSTEM_ADMIN') dashboardPath = '/dashboard/admin';
                    else if (role === 'SCANNER_OPERATOR') dashboardPath = '/dashboard/scanner';
                    
                    navigate(dashboardPath);
                }
            } else if (result.twoFactorRequired) {
                // Determine layout switch
                setShow2FA(true);
            }
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Invalid email or password');
        } finally {
            setIsLoading(false);
        }
    };

    const handle2FASubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            const response = await authService.verify2FALogin(email, otp);
            if (response && response.token) {
                // Store token and role
                localStorage.setItem('token', response.token);
                localStorage.setItem('role', response.role);
                localStorage.setItem('email', email);
                localStorage.setItem('is2FAEnabled', 'true');
                
                // Fetch full user details
                const userData = await authService.getCurrentUser();
                
                // Set user state (simulating what AuthContext does)
                // The AuthContext will pick this up on next render
                window.location.href = '/dashboard';
            } else {
                setError('Invalid Code. Please try again.');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid Code. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
            <Card className="w-full max-w-md">
                <CardHeader className="space-y-1 text-center">
                    <div className="flex justify-center mb-4">
                        <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
                            <Calendar className="h-6 w-6 text-primary" />
                        </div>
                    </div>
                    <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
                    <CardDescription>
                        Enter your credentials to access EventEase
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {!show2FA ? (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {error && (
                                <div className="bg-destructive/15 text-destructive text-sm p-3 rounded-md text-center">
                                    {error}
                                </div>
                            )}
                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="name@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="password">Password</Label>
                                    <Link
                                        to="/forgot-password"
                                        className="text-sm font-medium text-primary hover:underline"
                                    >
                                        Forgot password?
                                    </Link>
                                </div>
                                <Input
                                    id="password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                            <Button type="submit" className="w-full" disabled={isLoading}>
                                {isLoading ? "Signing in..." : "Sign In"}
                            </Button>

                            <div className="relative">
                                <div className="absolute inset-0 flex items-center">
                                    <span className="w-full border-t" />
                                </div>
                                <div className="relative flex justify-center text-xs uppercase">
                                    <span className="bg-background px-2 text-muted-foreground">
                                        Or continue with
                                    </span>
                                </div>
                            </div>

                            <a href="http://localhost:8080/oauth2/authorization/google" className="w-full block">
                                <Button variant="outline" type="button" className="w-full">
                                    <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
                                        <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path>
                                    </svg>
                                    Sign in with Google
                                </Button>
                            </a>
                        </form>
                    ) : (
                        <form onSubmit={handle2FASubmit} className="space-y-4">
                            <div className="text-center mb-4">
                                <p className="text-sm text-gray-500">
                                    Please enter the 6-digit code from your authenticator app.
                                </p>
                            </div>
                            {error && (
                                <div className="bg-destructive/15 text-destructive text-sm p-3 rounded-md text-center">
                                    {error}
                                </div>
                            )}
                            <div className="space-y-2">
                                <Label htmlFor="otp">Authentication Code</Label>
                                <Input
                                    id="otp"
                                    type="text"
                                    placeholder="000000"
                                    value={otp}
                                    maxLength={6}
                                    className="text-center text-lg tracking-widest"
                                    onChange={(e) => setOtp(e.target.value)}
                                    required
                                />
                            </div>
                            <Button type="submit" className="w-full" disabled={isLoading}>
                                {isLoading ? "Verifying..." : "Verify Code"}
                            </Button>
                            <Button variant="ghost" type="button" className="w-full" onClick={() => setShow2FA(false)}>
                                Cancel
                            </Button>
                        </form>
                    )}
                </CardContent>
                {!show2FA && (
                    <CardFooter className="flex flex-col space-y-2 text-center text-sm text-muted-foreground">
                        <div>
                            Don't have an account?{' '}
                            <Link to="/signup" className="font-medium text-primary hover:underline">
                                Sign up
                            </Link>
                        </div>
                    </CardFooter>
                )}
            </Card>
        </div>
    );
};

export default Login;
