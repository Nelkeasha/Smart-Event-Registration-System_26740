import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import eventService from '../services/eventService';
import registrationService from '../services/registrationService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { ArrowLeft, Minus, Plus, CreditCard, Calendar, MapPin, Clock, CheckCircle2 } from 'lucide-react';

const Checkout = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const toast = useToast();
    const [quantity, setQuantity] = useState(1);
    const [formData, setFormData] = useState({
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        email: user?.email || '',
        phoneNumber: user?.phoneNumber || ''
    });

    const { data: event, isLoading } = useQuery({
        queryKey: ['event', id],
        queryFn: () => eventService.getEventById(id),
        enabled: !!id
    });

    const registrationMutation = useMutation({
        mutationFn: async (registrationData) => {
            // Check if user is already registered (only allow 1 registration per user per event)
            if (quantity > 1) {
                throw new Error('You can only register once for this event. Each person needs their own account to register.');
            }
            
            // Create registration
                try {
                    const reg = await registrationService.createRegistration({
                        event: registrationData.event,
                        attendee: registrationData.attendee,
                        attendeeName: registrationData.attendeeName,
                        attendeeEmail: registrationData.attendeeEmail
                    });
                return [reg]; // Return as array for consistency
                } catch (error) {
                if (error.response?.status === 400 || 
                    error.response?.data?.message?.includes('already registered')) {
                    throw new Error('You are already registered for this event. Check your tickets page.');
                }
                    throw error;
                }
        },
        onSuccess: (registrations) => {
            // Navigate to order confirmation with registration IDs
            const registrationIds = registrations.map(r => r.id).join(',');
            navigate(`/order-confirmation/${id}?registrations=${registrationIds}`);
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Registration failed. Please try again.');
        }
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!user) {
            navigate(`/login?redirect=/checkout/${id}`);
            return;
        }

        if (quantity > (event.maxCapacity - event.currentRegistrations)) {
            toast.error('Not enough tickets available');
            return;
        }

        // Limit quantity to 1 (one registration per user per event)
        if (quantity > 1) {
            toast.error('You can only register once for this event. Each person needs their own account.');
            return;
        }

        registrationMutation.mutate({
            event: { id: parseInt(id) },
            attendee: { id: user.id },
            attendeeName: `${formData.firstName} ${formData.lastName}`,
            attendeeEmail: formData.email
        });
    };

    const handleQuantityChange = (delta) => {
        // Limit to 1 registration per user per event
        const newQuantity = Math.max(1, Math.min(1, quantity + delta));
        setQuantity(newQuantity);
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-muted/10">
                <div className="container mx-auto px-4 py-8 max-w-6xl">
                    <Skeleton className="h-64 w-full" />
                </div>
            </div>
        );
    }

    if (!event) {
        return (
            <div className="min-h-screen bg-muted/10">
                <div className="container mx-auto px-4 py-8 max-w-6xl text-center">
                    <p className="text-destructive">Event not found</p>
                    <Button asChild className="mt-4">
                        <Link to="/events">Back to Events</Link>
                    </Button>
                </div>
            </div>
        );
    }

    const subtotal = (event.price || 0) * quantity;
    const serviceFee = subtotal * 0.05; // 5% service fee
    const total = subtotal + serviceFee;

    return (
        <div className="min-h-screen bg-muted/10">
            <div className="container mx-auto px-4 py-8 max-w-6xl">
                <Button variant="ghost" asChild className="mb-6">
                    <Link to={`/events/${id}`}>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Event
                    </Link>
                </Button>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Main Checkout Form */}
                    <div className="lg:col-span-2 space-y-6">
                        <div>
                            <h1 className="text-3xl font-bold mb-2">Complete Your Order</h1>
                            <p className="text-muted-foreground">Review your information and complete registration</p>
                        </div>

                        {/* Event Summary */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Event Details</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <h3 className="font-semibold text-lg">{event.title}</h3>
                                    <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
                                        <div className="flex items-center gap-1">
                                            <Calendar className="h-4 w-4" />
                                            {new Date(event.startDateTime).toLocaleDateString('en-US', {
                                                weekday: 'long',
                                                month: 'long',
                                                day: 'numeric',
                                                year: 'numeric'
                                            })}
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Clock className="h-4 w-4" />
                                            {new Date(event.startDateTime).toLocaleTimeString('en-US', {
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            })}
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <MapPin className="h-4 w-4" />
                                            {event.location}
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Ticket Selection */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Select Tickets</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center justify-between p-4 border rounded-lg">
                                    <div className="flex-1">
                                        <h4 className="font-semibold">General Admission</h4>
                                        <p className="text-sm text-muted-foreground">
                                            {event.price > 0 ? `RWF ${event.price.toLocaleString()}` : 'Free'}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center gap-2 border rounded-lg">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleQuantityChange(-1)}
                                                disabled={true}
                                            >
                                                <Minus className="h-4 w-4" />
                                            </Button>
                                            <span className="w-12 text-center font-medium">{quantity}</span>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleQuantityChange(1)}
                                                disabled={true}
                                                title="Only one registration per user per event"
                                            >
                                                <Plus className="h-4 w-4" />
                                            </Button>
                                        </div>
                                        <div className="text-right min-w-[100px]">
                                            <div className="font-semibold">
                                                {event.price > 0 ? `RWF ${(event.price * quantity).toLocaleString()}` : 'Free'}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <p className="text-xs text-muted-foreground mt-2">
                                    {event.maxCapacity - event.currentRegistrations} tickets remaining
                                </p>
                                <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">
                                    Note: One registration per user. Each person needs their own account to register.
                                </p>
                            </CardContent>
                        </Card>

                        {/* Attendee Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Attendee Information</CardTitle>
                                <CardDescription>
                                    {user ? 'Your information is pre-filled. You can update if needed.' : 'Please enter your details'}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="firstName">First Name *</Label>
                                            <Input
                                                id="firstName"
                                                value={formData.firstName}
                                                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="lastName">Last Name *</Label>
                                            <Input
                                                id="lastName"
                                                value={formData.lastName}
                                                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email *</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="phoneNumber">Phone Number</Label>
                                        <Input
                                            id="phoneNumber"
                                            type="tel"
                                            value={formData.phoneNumber}
                                            onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                                        />
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Order Summary Sidebar */}
                    <div className="lg:col-span-1">
                        <Card className="sticky top-24">
                            <CardHeader>
                                <CardTitle>Order Summary</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-3">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">
                                            {quantity}x General Admission
                                        </span>
                                        <span>
                                            {event.price > 0 ? `RWF ${(event.price * quantity).toLocaleString()}` : 'Free'}
                                        </span>
                                    </div>
                                    {event.price > 0 && (
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Service Fee</span>
                                            <span>RWF {serviceFee.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                                        </div>
                                    )}
                                    <div className="border-t pt-3 flex justify-between font-semibold">
                                        <span>Total</span>
                                        <span className="text-lg">
                                            {event.price > 0 ? `RWF ${total.toLocaleString(undefined, { maximumFractionDigits: 0 })}` : 'Free'}
                                        </span>
                                    </div>
                                </div>

                                <Button
                                    className="w-full text-lg py-6"
                                    size="lg"
                                    onClick={handleSubmit}
                                    disabled={registrationMutation.isPending || !user || quantity === 0}
                                >
                                    {registrationMutation.isPending ? (
                                        'Processing...'
                                    ) : !user ? (
                                        'Sign in to Continue'
                                    ) : event.price > 0 ? (
                                        <>
                                            <CreditCard className="mr-2 h-5 w-5" />
                                            Complete Order
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle2 className="mr-2 h-5 w-5" />
                                            Complete Registration
                                        </>
                                    )}
                                </Button>

                                {!user && (
                                    <p className="text-xs text-center text-muted-foreground">
                                        <Link to={`/login?redirect=/checkout/${id}`} className="text-primary hover:underline">
                                            Sign in
                                        </Link>
                                        {' '}or{' '}
                                        <Link to={`/signup?redirect=/checkout/${id}`} className="text-primary hover:underline">
                                            create an account
                                        </Link>
                                        {' '}to continue
                                    </p>
                                )}

                                <div className="pt-4 border-t space-y-2 text-xs text-muted-foreground">
                                    <p>✓ Secure checkout</p>
                                    <p>✓ Instant confirmation</p>
                                    <p>✓ Mobile tickets</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;

