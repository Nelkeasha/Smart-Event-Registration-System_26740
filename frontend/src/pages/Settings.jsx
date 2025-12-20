import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { ShieldCheck, Smartphone, CheckCircle, AlertCircle, User, Lock, ArrowRight } from 'lucide-react';

const Settings = () => {
    const { user, updateTwoFactorStatus } = useAuth();
    const navigate = useNavigate();
    const [isSetupMode, setIsSetupMode] = useState(false);
    const [qrUrl, setQrUrl] = useState('');
    const [otp, setOtp] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [successMsg, setSuccessMsg] = useState('');
    
    // Password change state
    const [showPasswordChange, setShowPasswordChange] = useState(false);
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');
    const [passwordLoading, setPasswordLoading] = useState(false);

    const is2FAEnabled = user?.is2FAEnabled;

    const handleStartSetup = async () => {
        setLoading(true);
        setError('');

        if (!user || !user.email) {
            setError('User email not found. Please logout and login again to refresh your session.');
            setLoading(false);
            return;
        }

        try {
            const res = await authService.initiate2FA(user.email);
            setQrUrl(res.qrUrl);
            setIsSetupMode(true);
        } catch (err) {
            console.error(err);
            setError('Failed to initialize 2FA. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifySetup = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await authService.verify2FA(user.email, parseInt(otp));
            if (res === true) {
                updateTwoFactorStatus(true);
                setIsSetupMode(false);
                setSuccessMsg('Two-Factor Authentication enabled successfully!');
                setQrUrl('');
            } else {
                setError('Invalid code. Please try again.');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Verification failed.');
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        setPasswordError('');
        setPasswordSuccess('');

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setPasswordError('New passwords do not match');
            return;
        }

        if (passwordData.newPassword.length < 6) {
            setPasswordError('Password must be at least 6 characters');
            return;
        }

        setPasswordLoading(true);
        try {
            // First verify current password by attempting login
            await authService.login(user.email, passwordData.currentPassword);
            
            // If login succeeds, update password via reset token approach
            // Note: Backend doesn't have a direct change password endpoint
            // We'll need to use the reset password flow or add a new endpoint
            // For now, show error that this needs backend support
            setPasswordError('Password change requires backend endpoint. Please use "Forgot Password" for now.');
        } catch (err) {
            if (err.response?.status === 401) {
                setPasswordError('Current password is incorrect');
            } else {
                setPasswordError('Failed to change password. Please try again.');
            }
        } finally {
            setPasswordLoading(false);
        }
    };

    return (
        <div className="container mx-auto p-6 max-w-4xl">
            <h1 className="text-3xl font-bold mb-6">Account Settings</h1>

            <div className="grid gap-6">
                {/* Profile Section */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <User className="h-6 w-6 text-primary" />
                                <CardTitle>Profile</CardTitle>
                            </div>
                            <Button variant="outline" onClick={() => navigate('/profile')}>
                                Edit Profile
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </div>
                        <CardDescription>
                            Manage your personal information and profile details
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Name:</span>
                                <span className="font-medium">{user?.firstName} {user?.lastName}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Email:</span>
                                <span className="font-medium">{user?.email}</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Password Change Section */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Lock className="h-6 w-6 text-primary" />
                            <CardTitle>Password</CardTitle>
                        </div>
                        <CardDescription>
                            Change your account password
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {!showPasswordChange ? (
                            <Button variant="outline" onClick={() => setShowPasswordChange(true)}>
                                Change Password
                            </Button>
                        ) : (
                            <form onSubmit={handlePasswordChange} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="currentPassword">Current Password</Label>
                                    <Input
                                        id="currentPassword"
                                        type="password"
                                        value={passwordData.currentPassword}
                                        onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="newPassword">New Password</Label>
                                    <Input
                                        id="newPassword"
                                        type="password"
                                        value={passwordData.newPassword}
                                        onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                                        required
                                        minLength={6}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="confirmPassword">Confirm New Password</Label>
                                    <Input
                                        id="confirmPassword"
                                        type="password"
                                        value={passwordData.confirmPassword}
                                        onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                                        required
                                        minLength={6}
                                    />
                                </div>
                                {passwordError && (
                                    <div className="bg-destructive/15 text-destructive p-3 rounded-md flex items-center gap-2">
                                        <AlertCircle className="h-4 w-4" /> {passwordError}
                                    </div>
                                )}
                                {passwordSuccess && (
                                    <div className="bg-green-50 text-green-700 p-3 rounded-md flex items-center gap-2">
                                        <CheckCircle className="h-4 w-4" /> {passwordSuccess}
                                    </div>
                                )}
                                <div className="flex gap-2">
                                    <Button type="submit" disabled={passwordLoading}>
                                        {passwordLoading ? 'Changing...' : 'Change Password'}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => {
                                            setShowPasswordChange(false);
                                            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                                            setPasswordError('');
                                            setPasswordSuccess('');
                                        }}
                                    >
                                        Cancel
                                    </Button>
                                </div>
                            </form>
                        )}
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <ShieldCheck className="h-6 w-6 text-primary" />
                            <CardTitle>Security</CardTitle>
                        </div>
                        <CardDescription>
                            Manage your account security and authentication preferences.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between p-4 border rounded-lg bg-card">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <span className="font-semibold">Two-Factor Authentication (2FA)</span>
                                    {is2FAEnabled ? (
                                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                                            <CheckCircle className="h-3 w-3" /> Enabled
                                        </span>
                                    ) : (
                                        <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                                            Disabled
                                        </span>
                                    )}
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    Add an extra layer of security to your account using Google Authenticator.
                                </p>
                            </div>

                            {!is2FAEnabled && !isSetupMode && (
                                <Button onClick={handleStartSetup} disabled={loading}>
                                    {loading ? 'Processing...' : 'Set up 2FA'}
                                </Button>
                            )}
                        </div>

                        {error && !isSetupMode && (
                            <div className="bg-destructive/15 text-destructive p-3 rounded-md flex items-center gap-2">
                                <AlertCircle className="h-4 w-4" /> {error}
                            </div>
                        )}

                        {successMsg && (
                            <div className="bg-green-50 text-green-700 p-3 rounded-md flex items-center gap-2">
                                <CheckCircle className="h-4 w-4" /> {successMsg}
                            </div>
                        )}

                        {isSetupMode && (
                            <div className="mt-4 p-4 border border-primary/20 rounded-lg bg-primary/5 space-y-4">
                                <h3 className="font-semibold flex items-center gap-2">
                                    <Smartphone className="h-5 w-5" /> Setup Authenticator App
                                </h3>

                                <div className="grid md:grid-cols-2 gap-6">
                                    <div className="space-y-4">
                                        <p className="text-sm">
                                            1. Install <strong>Google Authenticator</strong> (or Authy) on your phone.
                                        </p>
                                        <p className="text-sm">
                                            2. Scan the QR code below:
                                        </p>
                                        <div className="bg-white p-2 w-fit rounded shadow-sm border">
                                            {/* Using public API for QR Code generation to avoid dependencies */}
                                            <img
                                                src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrUrl)}`}
                                                alt="QR Code"
                                                className="w-32 h-32"
                                            />
                                        </div>
                                        <div className="text-xs text-muted-foreground break-all">
                                            Can't scan? Use this code manually setup key/url if supported by app.
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <p className="text-sm">
                                            3. Enter the 6-digit code from the app:
                                        </p>
                                        <form onSubmit={handleVerifySetup} className="space-y-3">
                                            <div className="space-y-2">
                                                <Label htmlFor="otp">Verification Code</Label>
                                                <Input
                                                    id="otp"
                                                    placeholder="000000"
                                                    value={otp}
                                                    onChange={(e) => setOtp(e.target.value)}
                                                    maxLength={6}
                                                    className="text-center text-lg tracking-widest font-mono"
                                                    required
                                                />
                                            </div>
                                            {error && (
                                                <div className="text-destructive text-sm flex items-center gap-1">
                                                    <AlertCircle className="h-3 w-3" /> {error}
                                                </div>
                                            )}
                                            <div className="flex gap-2">
                                                <Button type="submit" disabled={loading} className="w-full">
                                                    Verify & Enable
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    type="button"
                                                    onClick={() => setIsSetupMode(false)}
                                                >
                                                    Cancel
                                                </Button>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default Settings;
