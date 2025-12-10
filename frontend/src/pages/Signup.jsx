import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Calendar } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../components/ui/card';
import { LocationSelector } from '../components/common/LocationSelector';

const Signup = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        confirmPassword: '',
        phoneNumber: '',
        role: 'USER',
        locationId: null
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        // Clear error for this field when user types
        if (errors[e.target.name]) {
            setErrors(prev => ({ ...prev, [e.target.name]: undefined }));
        }
    };

    const handleLocationSelect = (data) => {
        const id = data?.id;
        setFormData(prev => ({
            ...prev,
            locationId: id ? Number(id) : null
        }));
    };

    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});

        if (formData.password !== formData.confirmPassword) {
            setErrors({ confirmPassword: "Passwords don't match" });
            return;
        }

        setLoading(true);
        try {
            const res = await axios.post('/api/auth/register', {
                firstName: formData.firstName,
                lastName: formData.lastName,
                email: formData.email,
                password: formData.password,
                phoneNumber: formData.phoneNumber,
                locationId: formData.locationId
            });

            if (res.data.message || res.data.role) {
                setSuccess(true);
            } else if (res.data.token) {
                navigate('/login');
            }
        } catch (err) {
            console.error("Registration error", err);
            if (err.response && err.response.status === 400 && err.response.data) {
                // Backend returns map of field -> message
                setErrors(err.response.data);
            } else {
                setErrors({ message: 'Registration failed. Please try again.' });
            }
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4 py-8">
                <Card className="w-full max-w-md text-center">
                    <CardHeader>
                        <div className="flex justify-center mb-4">
                            <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                                <Calendar className="h-6 w-6 text-green-600" />
                            </div>
                        </div>
                        <CardTitle className="text-2xl font-bold">Registration Successful!</CardTitle>
                        <CardDescription>
                            We've sent a verification email to <strong>{formData.email}</strong>.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-gray-600 mb-4">
                            Please check your inbox and click the verification link to activate your account.
                        </p>
                        <Link to="/login">
                            <Button className="w-full">
                                Return to Login
                            </Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4 py-8">
            <Card className="w-full max-w-md">
                <CardHeader className="space-y-1 text-center">
                    <div className="flex justify-center mb-4">
                        <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
                            <Calendar className="h-6 w-6 text-primary" />
                        </div>
                    </div>
                    <CardTitle className="text-2xl font-bold">Create an account</CardTitle>
                    <CardDescription>
                        Join EventEase to discover and attend events
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {errors.message && (
                            <div className="bg-destructive/15 text-destructive text-sm p-3 rounded-md text-center">
                                {errors.message}
                            </div>
                        )}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="firstName">First name</Label>
                                <Input
                                    id="firstName"
                                    name="firstName"
                                    placeholder="John"
                                    value={formData.firstName}
                                    onChange={handleChange}
                                    required
                                    className={errors.firstName ? "border-destructive" : ""}
                                />
                                {errors.firstName && <p className="text-destructive text-xs">{errors.firstName}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="lastName">Last name</Label>
                                <Input
                                    id="lastName"
                                    name="lastName"
                                    placeholder="Doe"
                                    value={formData.lastName}
                                    onChange={handleChange}
                                    required
                                    className={errors.lastName ? "border-destructive" : ""}
                                />
                                {errors.lastName && <p className="text-destructive text-xs">{errors.lastName}</p>}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="name@example.com"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                className={errors.email ? "border-destructive" : ""}
                            />
                            {errors.email && <p className="text-destructive text-xs">{errors.email}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="phoneNumber">Phone Number</Label>
                            <Input
                                id="phoneNumber"
                                name="phoneNumber"
                                type="tel"
                                placeholder="+1 (555) 000-0000"
                                value={formData.phoneNumber}
                                onChange={handleChange}
                                className={errors.phoneNumber ? "border-destructive" : ""}
                            />
                            {errors.phoneNumber && <p className="text-destructive text-xs">{errors.phoneNumber}</p>}
                        </div>

                        {/* Location Selector */}
                        <LocationSelector
                            onLocationSelect={handleLocationSelect}
                            className="pt-2"
                        />

                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                name="password"
                                type="password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                className={errors.password ? "border-destructive" : ""}
                            />
                            {errors.password && <p className="text-destructive text-xs">{errors.password}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirm Password</Label>
                            <Input
                                id="confirmPassword"
                                name="confirmPassword"
                                type="password"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                                className={errors.confirmPassword ? "border-destructive" : ""}
                            />
                            {errors.confirmPassword && <p className="text-destructive text-xs">{errors.confirmPassword}</p>}
                        </div>

                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? "Creating account..." : "Create account"}
                        </Button>
                    </form>
                </CardContent>
                <CardFooter className="flex justify-center text-sm text-muted-foreground">
                    <div>
                        Already have an account?{' '}
                        <Link to="/login" className="font-medium text-primary hover:underline">
                            Sign in
                        </Link>
                    </div>
                </CardFooter>
            </Card>
        </div>
    );
};

export default Signup;
