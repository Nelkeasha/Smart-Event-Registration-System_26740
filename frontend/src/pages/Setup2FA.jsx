import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import authService from '../services/authService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Shield, CheckCircle2, AlertCircle, Mail } from 'lucide-react';
import { useToast } from '../hooks/useToast';

const Setup2FA = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { user, updateTwoFactorStatus } = useAuth();
    const toast = useToast();
    const [step, setStep] = useState(1); // 1: Choose method, 2: Setup Authenticator, 3: Verify
    const [method, setMethod] = useState(null); // 'email' or 'authenticator'
    const [qrUrl, setQrUrl] = useState('');
    const [otp, setOtp] = useState('');
    const [emailCode, setEmailCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [emailSent, setEmailSent] = useState(false);

    const email = searchParams.get('email') || user?.email;

    useEffect(() => {
        if (!email) {
            navigate('/signup');
        }
    }, [email, navigate]);

    const handleMethodSelect = async (selectedMethod) => {
        setMethod(selectedMethod);
        setError('');
        setLoading(true);

        try {
            if (selectedMethod === 'authenticator') {
                // Initiate 2FA setup for authenticator app
                const res = await authService.initiate2FA(email);
                setQrUrl(res.qrUrl);
                setStep(2);
            } else if (selectedMethod === 'email') {
                // Send email OTP
                await authService.sendEmailOTP(email);
                setEmailSent(true);
                setStep(2);
                toast.success('Verification code sent to your email!');
            }
        } catch (err) {
            console.error('2FA setup error:', err);
            setError(err.response?.data?.message || 'Failed to initialize 2FA. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyAuthenticator = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await authService.verify2FA(email, parseInt(otp));
            if (res === true || res.success) {
                updateTwoFactorStatus(true);
                toast.success('Two-Factor Authentication enabled successfully!');
                // Redirect to login page
                navigate('/login');
            } else {
                setError('Invalid code. Please try again.');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Verification failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyEmail = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // Verify email OTP
            const res = await authService.verifyEmailOTP(email, emailCode);
            if (res.success || res === true) {
                updateTwoFactorStatus(true);
                toast.success('Email verification enabled!');
                // Redirect to login page
                navigate('/login');
            } else {
                setError('Invalid code. Please try again.');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Verification failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleResendEmailCode = async () => {
        setLoading(true);
        try {
            await authService.sendEmailOTP(email);
            setEmailSent(true);
            toast.success('Verification code resent to your email!');
        } catch {
            setError('Failed to resend code. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4 py-8">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <div className="flex justify-center mb-4">
                        <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center">
                            <Shield className="h-8 w-8 text-primary" />
                        </div>
                    </div>
                    <CardTitle className="text-2xl font-bold">Secure Your Account</CardTitle>
                    <CardDescription>
                        {step === 1 && 'Set up two-factor authentication to protect your account'}
                        {step === 2 && method === 'authenticator' && 'Scan the QR code with your authenticator app'}
                        {step === 2 && method === 'email' && 'Enter the code sent to your email'}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {error && (
                        <div className="bg-destructive/15 text-destructive text-sm p-3 rounded-md mb-4 flex items-center gap-2">
                            <AlertCircle className="h-4 w-4" />
                            {error}
                        </div>
                    )}

                    {step === 1 && (
                        <div className="space-y-4">
                            <p className="text-sm text-muted-foreground mb-4">
                                Choose your preferred verification method. You can change this later in settings.
                            </p>
                            <Button
                                className="w-full h-auto p-4 flex flex-col items-start"
                                variant="outline"
                                onClick={() => handleMethodSelect('authenticator')}
                                disabled={loading}
                            >
                                <div className="flex items-center gap-3 w-full">
                                    <Shield className="h-5 w-5" />
                                    <div className="flex-1 text-left">
                                        <div className="font-semibold">Authenticator App</div>
                                        <div className="text-xs text-muted-foreground">
                                            Use Google Authenticator or similar app
                                        </div>
                                    </div>
                                </div>
                            </Button>
                            <Button
                                className="w-full h-auto p-4 flex flex-col items-start"
                                variant="outline"
                                onClick={() => handleMethodSelect('email')}
                                disabled={loading}
                            >
                                <div className="flex items-center gap-3 w-full">
                                    <Mail className="h-5 w-5" />
                                    <div className="flex-1 text-left">
                                        <div className="font-semibold">Email Verification</div>
                                        <div className="text-xs text-muted-foreground">
                                            Receive codes via email
                                        </div>
                                    </div>
                                </div>
                            </Button>
                        </div>
                    )}

                    {step === 2 && method === 'authenticator' && (
                        <form onSubmit={handleVerifyAuthenticator} className="space-y-4">
                            <div className="space-y-4">
                                <div className="text-center">
                                    <p className="text-sm text-muted-foreground mb-4">
                                        1. Install <strong>Google Authenticator</strong> or <strong>Authy</strong> on your phone
                                    </p>
                                    <p className="text-sm text-muted-foreground mb-4">
                                        2. Scan this QR code:
                                    </p>
                                    {qrUrl ? (
                                        <div className="bg-white p-4 rounded-lg border-2 border-dashed inline-block mb-4">
                                            <img
                                                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrUrl)}`}
                                                alt="QR Code"
                                                className="w-48 h-48"
                                            />
                                        </div>
                                    ) : (
                                        <div className="w-48 h-48 bg-muted rounded-lg mx-auto mb-4 flex items-center justify-center">
                                            <div className="text-muted-foreground">Loading QR code...</div>
                                        </div>
                                    )}
                                    <p className="text-xs text-muted-foreground mb-4">
                                        3. Enter the 6-digit code from your app
                                    </p>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="otp">Authentication Code</Label>
                                    <Input
                                        id="otp"
                                        type="text"
                                        placeholder="000000"
                                        value={otp}
                                        maxLength={6}
                                        className="text-center text-lg tracking-widest"
                                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                                        required
                                    />
                                </div>
                            </div>
                            <Button type="submit" className="w-full" disabled={loading || otp.length !== 6}>
                                {loading ? 'Verifying...' : 'Verify & Enable 2FA'}
                            </Button>
                        </form>
                    )}

                    {step === 2 && method === 'email' && (
                        <form onSubmit={handleVerifyEmail} className="space-y-4">
                            <div className="space-y-4">
                                {emailSent ? (
                                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                                        <CheckCircle2 className="h-8 w-8 text-green-600 mx-auto mb-2" />
                                        <p className="text-sm text-green-800 mb-2">
                                            Verification code sent to <strong>{email}</strong>
                                        </p>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={handleResendEmailCode}
                                            disabled={loading}
                                        >
                                            Resend Code
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="text-center text-sm text-muted-foreground">
                                        <Mail className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                        <p>Sending verification code to {email}...</p>
                                    </div>
                                )}
                                <div className="space-y-2">
                                    <Label htmlFor="emailCode">Verification Code</Label>
                                    <Input
                                        id="emailCode"
                                        type="text"
                                        placeholder="Enter 6-digit code"
                                        value={emailCode}
                                        maxLength={6}
                                        className="text-center text-lg tracking-widest"
                                        onChange={(e) => setEmailCode(e.target.value.replace(/\D/g, ''))}
                                        required
                                    />
                                </div>
                            </div>
                            <Button type="submit" className="w-full" disabled={loading || !emailSent || emailCode.length !== 6}>
                                {loading ? 'Verifying...' : 'Verify & Enable 2FA'}
                            </Button>
                        </form>
                    )}

                    {step > 1 && (
                        <Button
                            variant="ghost"
                            className="w-full mt-4"
                            onClick={() => {
                                setStep(1);
                                setMethod(null);
                                setError('');
                                setOtp('');
                                setEmailCode('');
                                setQrUrl('');
                                setEmailSent(false);
                            }}
                        >
                            Back
                        </Button>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default Setup2FA;

