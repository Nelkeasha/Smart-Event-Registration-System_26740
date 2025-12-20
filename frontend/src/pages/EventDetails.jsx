import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import eventService from '../services/eventService';
import registrationService from '../services/registrationService';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card, CardContent } from '../components/ui/card';
import { Skeleton } from '../components/ui/skeleton';
import { Calendar, MapPin, Clock, ArrowLeft, Edit, CheckCircle2 } from 'lucide-react';
import ShareEvent from '../components/sharing/ShareEvent';

const EventDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const { data: event, isLoading, isError } = useQuery({
        queryKey: ['event', id],
        queryFn: () => eventService.getEventById(id)
    });

    // Check if user is already registered for this event
    const { data: isRegistered = false } = useQuery({
        queryKey: ['registration-check', id, user?.id],
        queryFn: () => registrationService.checkRegistration(parseInt(id), user.id),
        enabled: !!user && !!id && !!user.id
    });

    const handleRegister = () => {
        if (!user) {
            // Redirect to login with return path to come back to this event
            navigate(`/login?redirect=/events/${id}`);
            return;
        }
        // Redirect to checkout page for Eventbrite-style flow
        navigate(`/checkout/${id}`);
    };

    if (isLoading) {
        return (
            <div className="container mx-auto p-6 max-w-6xl">
                <div className="space-y-6">
                    <Skeleton className="h-10 w-64" />
                    <div className="grid md:grid-cols-3 gap-6">
                        <div className="md:col-span-2 space-y-4">
                            <Skeleton className="h-64 w-full" />
                            <Skeleton className="h-32 w-full" />
                        </div>
                        <div className="space-y-4">
                            <Skeleton className="h-48 w-full" />
                            <Skeleton className="h-32 w-full" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }
    
    if (isError || !event) {
        return (
            <div className="container mx-auto p-6 max-w-6xl">
                <div className="text-center py-12">
                    <p className="text-destructive text-lg">Event not found.</p>
                    <Button asChild className="mt-4">
                        <Link to="/events">Back to Events</Link>
                    </Button>
                </div>
            </div>
        );
    }

    const formattedDate = new Date(event.startDateTime).toLocaleDateString('en-US', {
        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
    });
    const formattedTime = new Date(event.startDateTime).toLocaleTimeString('en-US', {
        hour: '2-digit', minute: '2-digit'
    });

    return (
        <div className="min-h-screen bg-muted/10 pb-12">
            {/* Hero Section */}
            <div className="h-[300px] md:h-[400px] w-full relative bg-gray-900">
                <img
                    src={event.imageUrl || "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1770&q=80"}
                    alt={event.title}
                    className="w-full h-full object-cover opacity-60"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 to-transparent" />
                <div className="absolute bottom-0 left-0 p-6 md:p-12 w-full max-w-7xl mx-auto">
                    <div className="flex items-center justify-between mb-4">
                        <Button variant="ghost" className="text-white pl-0 hover:text-white/80" onClick={() => navigate('/events')}>
                            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Events
                        </Button>
                        {(user?.organizer?.id === event.organizer?.id || user?.role === 'SYSTEM_ADMIN' || user?.role === 'ORG_ADMIN') && (
                            <div className="flex gap-2">
                                <Button variant="secondary" size="sm" asChild>
                                    <Link to={`/events/${id}/edit`}>
                                        <Edit className="mr-2 h-4 w-4" />
                                        Edit
                                    </Link>
                                </Button>
                            </div>
                        )}
                    </div>
                    <Badge className="mb-4">{event.status}</Badge>
                    <h1 className="text-3xl md:text-5xl font-bold text-white mb-2">{event.title}</h1>
                    <div className="flex flex-wrap gap-4 text-gray-200 mt-4">
                        <div className="flex items-center"><Calendar className="mr-2 h-5 w-5" /> {formattedDate}</div>
                        <div className="flex items-center"><MapPin className="mr-2 h-5 w-5" /> {event.location}</div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 md:px-8 mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-8">
                    <section>
                        <h2 className="text-2xl font-bold mb-4">About this Event</h2>
                        <div className="prose max-w-none text-muted-foreground whitespace-pre-wrap">
                            {event.description}
                        </div>
                    </section>
                </div>

                {/* Sidebar / Registration Card */}
                <div className="lg:col-span-1">
                    <Card className="sticky top-24 shadow-lg border-2 border-primary/10">
                        <CardContent className="p-6 space-y-6">
                            <div className="text-center pb-4 border-b">
                                <span className="text-muted-foreground text-sm uppercase tracking-wider">Price</span>
                                <div className="text-4xl font-bold mt-1 text-primary">
                                    {event.price > 0 ? `RWF ${event.price.toLocaleString()}` : 'Free'}
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Date</span>
                                    <span className="font-medium">{formattedDate}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Time</span>
                                    <span className="font-medium">{formattedTime}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Capacity</span>
                                    <span className="font-medium">{event.currentRegistrations} / {event.maxCapacity} registered</span>
                                </div>
                            </div>

                            {isRegistered ? (
                                <div className="space-y-3">
                                    <div className="flex items-center justify-center gap-2 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                                        <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                                        <span className="text-green-700 dark:text-green-300 font-medium">
                                            You're already registered for this event
                                        </span>
                                    </div>
                                    <Button
                                        variant="outline"
                                        className="w-full"
                                        asChild
                                    >
                                        <Link to="/tickets">View My Tickets</Link>
                                    </Button>
                                </div>
                            ) : (
                                <Button
                                    className="w-full text-lg py-6"
                                    size="lg"
                                    onClick={handleRegister}
                                    disabled={event.status !== 'ACTIVE' || event.currentRegistrations >= event.maxCapacity}
                                >
                                    {event.currentRegistrations >= event.maxCapacity ? 'Event Full' : 'Get Tickets'}
                                </Button>
                            )}

                            <ShareEvent event={event} />
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default EventDetails;
