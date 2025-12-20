import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Navigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import eventService from '../../services/eventService';
import organizerService from '../../services/organizerService';
import { useAuth } from '../../hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Calendar, Users, TrendingUp, Ticket, Building2, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Skeleton } from '../../components/ui/skeleton';

const OrganizerDashboard = () => {
    const { user } = useAuth();
    const organizerId = user?.organizer?.id;

    // All hooks must be called unconditionally at the top level
    // Fetch organizer's events
    const { data: events = [], isLoading } = useQuery({
        queryKey: ['my-events', organizerId],
        queryFn: () => eventService.getMyEvents(organizerId),
        enabled: !!organizerId && !!user && ['EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN'].includes(user.role)
    });

    // Fetch organizer summary
    const { data: summary, isLoading: summaryLoading } = useQuery({
        queryKey: ['organizer-summary', organizerId],
        queryFn: () => organizerService.getOrganizerSummary(organizerId),
        enabled: !!organizerId && !!user && ['EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN'].includes(user.role)
    });

    // All hooks must be called unconditionally at the top level
    const activeEventsCount = useMemo(() => {
        if (!events || events.length === 0) return 0;
        return summary?.activeEvents || events.filter(e => e.status === 'ACTIVE').length;
    }, [events, summary]);

    const totalRegistrations = useMemo(() => {
        if (!events || events.length === 0) return 0;
        return summary?.totalRegistrations || events.reduce((acc, curr) => acc + (curr.currentRegistrations || 0), 0);
    }, [events, summary]);

    const totalRevenue = useMemo(() => {
        if (!events || events.length === 0) return 0;
        return events.reduce((acc, curr) => acc + ((curr.currentRegistrations || 0) * (curr.price || 0)), 0);
    }, [events]);

    // Prepare chart data
    const statusData = useMemo(() => {
        if (!events || events.length === 0) return [];
        const statusCounts = events.reduce((acc, event) => {
            acc[event.status] = (acc[event.status] || 0) + 1;
            return acc;
        }, {});
        return Object.entries(statusCounts).map(([name, value]) => ({ name, value }));
    }, [events]);

    const registrationData = useMemo(() => {
        if (!events || events.length === 0) return [];
        return events.slice(0, 10).map(event => ({
            name: event.title.length > 20 ? event.title.substring(0, 20) + '...' : event.title,
            registrations: event.currentRegistrations || 0,
            capacity: event.maxCapacity || 0
        }));
    }, [events]);

    // Security check: Verify user has required role (after all hooks)
    const allowedRoles = ['EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN'];
    if (!user || !allowedRoles.includes(user.role)) {
        // Redirect to appropriate dashboard based on user role
        const getDashboardPath = (role) => {
            switch (role) {
                case 'ATTENDEE': return '/dashboard/attendee';
                case 'ORG_ADMIN': return '/dashboard/org-admin';
                case 'SYSTEM_ADMIN': return '/dashboard/admin';
                case 'SCANNER_OPERATOR': return '/dashboard/scanner';
                default: return '/dashboard/attendee';
            }
        };
        return <Navigate to={getDashboardPath(user?.role) || '/dashboard/attendee'} replace />;
    }

    // Show message if organizer entity is missing (after all hooks)
    if (!organizerId && !isLoading && !summaryLoading) {
        return (
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold text-primary">Organizer Dashboard</h1>
                </div>
                <Card>
                    <CardContent className="py-8 text-center">
                        <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                        <h3 className="text-lg font-semibold mb-2">Organizer Profile Not Found</h3>
                        <p className="text-muted-foreground mb-4">
                            Your account doesn't have an associated organizer profile. Please contact support to set up your organizer account.
                        </p>
                        <Button asChild variant="outline">
                            <Link to="/events/create">Create Your First Event</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const COLORS = ['#f05537', '#39364f', '#00a651', '#ffcd00', '#06c'];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-primary">Organizer Dashboard</h1>
                <Button asChild>
                    <Link to="/events/create">Create Event</Link>
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">My Events</CardTitle>
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{isLoading ? '...' : events.length}</div>
                        <p className="text-xs text-muted-foreground">{activeEventsCount} Active now</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Registrations</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{isLoading ? '...' : totalRegistrations}</div>
                        <p className="text-xs text-muted-foreground">Across all events</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Estimated Revenue</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{isLoading ? '...' : `RWF ${totalRevenue.toLocaleString()}`}</div>
                        <p className="text-xs text-muted-foreground">Total ticket sales</p>
                    </CardContent>
                </Card>
            </div>

            {/* Charts Section */}
            {events.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Event Status Distribution</CardTitle>
                            <CardDescription>Breakdown of events by status</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {statusData.length > 0 ? (
                                <ResponsiveContainer width="100%" height={300}>
                                    <PieChart>
                                        <Pie
                                            data={statusData}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                            outerRadius={80}
                                            fill="#8884d8"
                                            dataKey="value"
                                        >
                                            {statusData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                                    No data available
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Registration Overview</CardTitle>
                            <CardDescription>Registrations vs Capacity for recent events</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {registrationData.length > 0 ? (
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={registrationData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                                        <XAxis 
                                            dataKey="name" 
                                            angle={-45}
                                            textAnchor="end"
                                            height={80}
                                            fontSize={12}
                                        />
                                        <YAxis fontSize={12} />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="registrations" fill="#f05537" name="Registrations" radius={[4, 4, 0, 0]} />
                                        <Bar dataKey="capacity" fill="#39364f" name="Capacity" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                                    No data available
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            )}

            <div className="mt-8">
                <h2 className="text-xl font-semibold mb-4">Recent Events</h2>
                <div className="space-y-4">
                    {isLoading ? (
                        <div className="space-y-4">
                            {[...Array(3)].map((_, i) => (
                                <Card key={i}>
                                    <CardContent className="p-4">
                                        <Skeleton className="h-6 w-3/4 mb-2" />
                                        <Skeleton className="h-4 w-1/2" />
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    ) : events.length === 0 ? (
                        <Card>
                            <CardContent className="p-8 text-center">
                                <p className="text-muted-foreground mb-4">You haven't created any events yet.</p>
                                <Button asChild variant="outline">
                                    <Link to="/events/create">Create Your First Event</Link>
                                </Button>
                            </CardContent>
                        </Card>
                    ) : (
                        events.slice(0, 5).map(event => (
                            <Card key={event.id} className="hover:bg-muted/5 transition-colors">
                                <CardContent className="p-4 flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                                            <Calendar className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold">{event.title}</h3>
                                            <p className="text-sm text-muted-foreground">{new Date(event.startDateTime).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <div className="text-right hidden md:block">
                                            <p className="text-sm font-medium">{event.currentRegistrations} / {event.maxCapacity}</p>
                                            <p className="text-xs text-muted-foreground">Registrations</p>
                                        </div>
                                        <Badge variant={event.status === 'ACTIVE' ? 'default' : 'secondary'}>
                                            {event.status}
                                        </Badge>
                                        <Button size="sm" variant="ghost" asChild>
                                            <Link to={`/events/${event.id}`}>View</Link>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default OrganizerDashboard;
