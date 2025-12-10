import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';

const EmailVerification = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const [status, setStatus] = useState('verifying'); // verifying, success, error
    const [message, setMessage] = useState('Verifying your email...');

    useEffect(() => {
        if (!token) {
            setStatus('error');
            setMessage('Invalid verification link.');
            return;
        }

        const verify = async () => {
            try {
                await axios.get(`/api/auth/verify-email?token=${token}`);
                setStatus('success');
                setMessage('Email verified successfully! You can now login.');
            } catch (err) {
                setStatus('error');
                setMessage(err.response?.data?.message || 'Verification failed or link expired.');
            }
        };

        verify();
    }, [token]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
            <Card className="w-full max-w-md text-center">
                <CardHeader>
                    <div className="flex justify-center mb-4">
                        {status === 'verifying' && <Loader2 className="h-10 w-10 text-primary animate-spin" />}
                        {status === 'success' && <CheckCircle className="h-10 w-10 text-green-500" />}
                        {status === 'error' && <XCircle className="h-10 w-10 text-destructive" />}
                    </div>
                    <CardTitle className="text-2xl font-bold">Email Verification</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className={`mb-6 text-lg ${status === 'error' ? 'text-destructive' : 'text-muted-foreground'}`}>
                        {message}
                    </p>

                    {status !== 'verifying' && (
                        <Link to="/login">
                            <Button className="w-full">
                                {status === 'success' ? 'Go to Login' : 'Back to Login'}
                            </Button>
                        </Link>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default EmailVerification;
