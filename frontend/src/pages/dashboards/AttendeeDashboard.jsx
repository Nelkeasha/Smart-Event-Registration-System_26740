import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Navigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import registrationService from '../../services/registrationService';
import { useAuth } from '../../hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Calendar, Ticket, MapPin, Clock } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/ui/badge';
import { Skeleton } from '../../components/ui/skeleton';

const AttendeeDashboard = () => {
    const { user } = useAuth();
    
    // All hooks must be called unconditionally at the top level
    // Fetch user's registrations
    const { data: registrations = [], isLoading } = useQuery({
        queryKey: ['my-registrations', user?.id],
        queryFn: () => registrationService.getRegistrationsByAttendee(user?.id),
        enabled: !!user?.id && user?.role === 'ATTENDEE'
    });

    const pendingCount = useMemo(() => {
        return registrations.filter(r => r.status === 'PENDING' || r.status === 'CONFIRMED').length;
    }, [registrations]);

    // Prepare chart data
    const statusData = useMemo(() => {
        if (!registrations || registrations.length === 0) return [];
        const statusCounts = registrations.reduce((acc, reg) => {
            acc[reg.status] = (acc[reg.status] || 0) + 1;
            return acc;
        }, {});
        return Object.entries(statusCounts).map(([name, value]) => ({ name, value }));
    }, [registrations]);

    const upcomingEvents = useMemo(() => {
        if (!registrations || registrations.length === 0) return [];
        return registrations
            .filter(reg => reg.event && new Date(reg.event.startDateTime) > new Date())
            .slice(0, 5)
            .map(reg => ({
                name: reg.event.title.length > 15 ? reg.event.title.substring(0, 15) + '...' : reg.event.title,
                daysUntil: Math.ceil((new Date(reg.event.startDateTime) - new Date()) / (1000 * 60 * 60 * 24))
            }));
    }, [registrations]);

    // Security check: Verify user has ATTENDEE role (after all hooks)
    if (!user || user.role !== 'ATTENDEE') {
        // Redirect to appropriate dashboard based on user role
        const getDashboardPath = (role) => {
            switch (role) {
                case 'EVENT_ORGANIZER': return '/dashboard/organizer';
                case 'ORG_ADMIN': return '/dashboard/org-admin';
                case 'SYSTEM_ADMIN': return '/dashboard/admin';
                case 'SCANNER_OPERATOR': return '/dashboard/scanner';
                default: return '/dashboard/organizer';
            }
        };
        return <Navigate to={getDashboardPath(user?.role) || '/dashboard/organizer'} replace />;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Attendee Dashboard</h1>
                <Button asChild>
                    <Link to="/events">Browse Events</Link>
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">My Tickets</CardTitle>
                        <Ticket className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{isLoading ? '...' : registrations.length}</div>
                        <p className="text-xs text-muted-foreground">Total registrations</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Upcoming Events</CardTitle>
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{isLoading ? '...' : pendingCount}</div>
                        <p className="text-xs text-muted-foreground">Confirmed & Pending</p>
                    </CardContent>
                </Card>
            </div>

            {/* Charts Section */}
            {registrations.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Registration Status</CardTitle>
                            <CardDescription>Your registrations by status</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {statusData.length > 0 ? (
                                <ResponsiveContainer width="100%" height={250}>
                                    <BarChart data={statusData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                                        <XAxis dataKey="name" fontSize={12} />
                                        <YAxis fontSize={12} />
                                        <Tooltip />
                                        <Bar dataKey="value" fill="#f05537" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                                    No data available
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Upcoming Events</CardTitle>
                            <CardDescription>Days until your next events</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {upcomingEvents.length > 0 ? (
                                <ResponsiveContainer width="100%" height={250}>
                                    <BarChart data={upcomingEvents}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                                        <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} fontSize={12} />
                                        <YAxis fontSize={12} />
                                        <Tooltip />
                                        <Bar dataKey="daysUntil" fill="#39364f" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                                    No upcoming events
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            )}

            <div className="mt-8">
                <h2 className="text-xl font-semibold mb-4">My Tickets</h2>
                {isLoading ? (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {[...Array(3)].map((_, i) => (
                            <Card key={i}>
                                <CardContent className="p-6">
                                    <Skeleton className="h-6 w-3/4 mb-4" />
                                    <Skeleton className="h-4 w-full mb-2" />
                                    <Skeleton className="h-4 w-2/3" />
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : registrations.length === 0 ? (
                    <Card>
                        <CardContent className="p-8 text-center">
                            <p className="text-muted-foreground mb-4">You haven't registered for any events yet.</p>
                            <Button asChild variant="outline">
                                <Link to="/events">Find an Event</Link>
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {registrations.map(reg => (
                            <Card key={reg.id} className="overflow-hidden border-l-4 border-l-primary">
                                <CardContent className="p-0">
                                    <div className="p-6 space-y-3">
                                        <div className="flex justify-between items-start">
                                            <Badge variant={reg.status === 'CONFIRMED' ? 'default' : 'secondary'}>{reg.status}</Badge>
                                            <span className="text-xs text-muted-foreground">{new Date(reg.registrationDate).toLocaleDateString()}</span>
                                        </div>
                                        <h3 className="font-bold text-lg">{reg.event?.title || "Event Name Loading..."}</h3>

                                        <div className="text-sm text-muted-foreground space-y-1">
                                            {reg.event && (
                                                <>
                                                    <div className="flex items-center">
                                                        <Clock className="w-4 h-4 mr-2" />
                                                        <span>{reg.event.startDateTime ? new Date(reg.event.startDateTime).toLocaleDateString() : 'Date TBD'}</span>
                                                    </div>
                                                    <div className="flex items-center">
                                                        <MapPin className="w-4 h-4 mr-2" />
                                                        <span>{reg.event.location || 'Location TBD'}</span>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                    <div className="bg-muted/50 p-4 border-t text-center">
                                        <Button variant="outline" size="sm" asChild className="w-full">
                                            <Link to={`/events/${reg.event?.id || '#'}`}>View Event Details</Link>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AttendeeDashboard;
